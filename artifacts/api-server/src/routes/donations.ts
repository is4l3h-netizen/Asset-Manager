import { Router, type IRouter } from "express";
import { db, siteSettingsTable, projectsTable, donationRecordsTable } from "@workspace/db";
import { eq, desc, sum, count, sql } from "drizzle-orm";
import { z } from "zod";
import { requireAdminAuth } from "../middleware/adminAuth";
import { donationLimiter } from "../middleware/rateLimiter";

const router: IRouter = Router();

const CreateDonationBody = z.object({
  projectId: z.number().int().positive(),
  amount: z.number().int().min(1),
  currency: z.string().default("SAR"),
  donorName: z.string().optional().default(""),
  donorEmail: z.string().optional().default(""),
  donorPhone: z.string().min(10),
  isAnonymous: z.boolean().optional().default(false),
  callbackUrl: z.string().url(),
});

async function getSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(siteSettingsTable);
  return Object.fromEntries(rows.map(r => [r.key, r.value]));
}

// Create Moyasar payment + save pending record
router.post("/donations/create", donationLimiter, async (req, res): Promise<void> => {
  const parsed = CreateDonationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { projectId, amount, currency, donorPhone, isAnonymous, callbackUrl } = parsed.data;
  const donorName = isAnonymous ? "فاعل خير" : (parsed.data.donorName || "");
  const donorEmail = parsed.data.donorEmail || "";

  const settings = await getSettings();
  const secretKey = settings["moyasar_secret_key"] || "";
  const testMode = settings["moyasar_test_mode"] === "true";

  if (!secretKey) {
    res.status(503).json({ error: "مفتاح API لميسر غير مُعدّ بعد. يرجى إضافته من لوحة التحكم." });
    return;
  }

  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, projectId));
  if (!project) {
    res.status(404).json({ error: "المشروع غير موجود" });
    return;
  }

  const description = `تبرع لمشروع: ${project.title}`;
  const amountInHalalat = amount * 100;

  const moyasarBody = {
    amount: amountInHalalat,
    currency,
    description,
    callback_url: callbackUrl,
    source: { type: "creditcard" },
    metadata: {
      project_id: String(projectId),
      donor_name: donorName,
      donor_email: donorEmail,
      test_mode: String(testMode),
    },
  };

  try {
    const apiBase = "https://api.moyasar.com/v1";
    const credentials = Buffer.from(`${secretKey}:`).toString("base64");

    const moyasarRes = await fetch(`${apiBase}/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${credentials}`,
      },
      body: JSON.stringify(moyasarBody),
    });

    const moyasarData = await moyasarRes.json() as any;

    if (!moyasarRes.ok) {
      res.status(moyasarRes.status).json({
        error: moyasarData?.message || moyasarData?.errors || "خطأ من منصة ميسر",
        moyasar_error: moyasarData,
      });
      return;
    }

    // Save pending donation record
    await db.insert(donationRecordsTable).values({
      projectId,
      projectTitle: project.title,
      donorName: isAnonymous ? "فاعل خير" : donorName,
      donorEmail: donorEmail || null,
      donorPhone,
      amountSar: amount,
      currency,
      status: "pending",
      moyasarPaymentId: moyasarData.id,
      isAnonymous: isAnonymous ?? false,
    });

    const paymentUrl =
      moyasarData?.source?.transaction_url ||
      moyasarData?.source?.url ||
      moyasarData?.transaction_url ||
      moyasarData?.url;

    res.json({
      paymentId: moyasarData.id,
      paymentUrl,
      status: moyasarData.status,
      amount: moyasarData.amount,
      currency: moyasarData.currency,
    });
  } catch (err) {
    console.error("Moyasar API error:", err);
    res.status(500).json({ error: "تعذّر الاتصال بمنصة ميسر" });
  }
});

// Moyasar webhook / callback — update donation status
router.post("/donations/callback", async (req, res): Promise<void> => {
  try {
    const { id, status, source } = req.body as any;
    if (id) {
      await db.update(donationRecordsTable)
        .set({
          status: status === "paid" ? "paid" : status === "failed" ? "failed" : status,
          paymentMethod: source?.type || null,
          moyasarTransactionId: source?.transaction_url || null,
        })
        .where(eq(donationRecordsTable.moyasarPaymentId, id));
    }
    res.json({ ok: true });
  } catch (err) {
    console.error("Callback error:", err);
    res.status(500).json({ error: "Callback processing failed" });
  }
});

// Admin: list donations with filters/pagination
router.get("/admin/donations", requireAdminAuth, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || "1")));
  const limit = Math.min(100, parseInt(String(req.query.limit || "20")));
  const offset = (page - 1) * limit;
  const status = req.query.status as string | undefined;

  const allRecords = await db.select().from(donationRecordsTable)
    .orderBy(desc(donationRecordsTable.createdAt));

  const filtered = status && status !== "all"
    ? allRecords.filter(r => r.status === status)
    : allRecords;

  const total = filtered.length;
  const items = filtered.slice(offset, offset + limit);

  // Summary stats
  const paid = allRecords.filter(r => r.status === "paid");
  const totalAmountSar = paid.reduce((acc, r) => acc + r.amountSar, 0);
  const byProject: Record<string, { title: string; count: number; amount: number }> = {};
  for (const r of paid) {
    const key = String(r.projectId || "general");
    if (!byProject[key]) byProject[key] = { title: r.projectTitle || "عام", count: 0, amount: 0 };
    byProject[key].count++;
    byProject[key].amount += r.amountSar;
  }

  res.json({
    items,
    total,
    page,
    limit,
    stats: {
      totalDonations: allRecords.length,
      paidDonations: paid.length,
      totalAmountSar,
      byProject: Object.values(byProject).sort((a, b) => b.amount - a.amount),
    },
  });
});

// Admin: update donation status
router.patch("/admin/donations/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string);
  const { status, notes } = req.body as { status?: string; notes?: string };
  await db.update(donationRecordsTable)
    .set({ ...(status ? { status } : {}), ...(notes !== undefined ? { notes } : {}) })
    .where(eq(donationRecordsTable.id, id));
  res.json({ success: true });
});

// Admin: export donations as CSV (XLSX-compatible)
router.get("/admin/donations/export", requireAdminAuth, async (req, res): Promise<void> => {
  const records = await db.select().from(donationRecordsTable)
    .orderBy(desc(donationRecordsTable.createdAt));

  // Build CSV with BOM for Excel Arabic support
  const headers = ["#", "اسم المتبرع", "رقم الجوال", "المبلغ (ريال)", "العملة", "المشروع", "حالة الدفع", "طريقة الدفع", "رقم العملية", "التاريخ"];
  const rows = records.map((r, i) => [
    i + 1,
    r.isAnonymous ? "فاعل خير" : r.donorName,
    r.donorPhone || "—",
    r.amountSar,
    r.currency,
    r.projectTitle || "—",
    r.status === "paid" ? "مدفوع" : r.status === "failed" ? "فشل" : r.status === "pending" ? "معلق" : r.status,
    r.paymentMethod || "—",
    r.moyasarPaymentId || "—",
    new Date(r.createdAt).toLocaleDateString("ar-SA"),
  ]);

  const csvContent = "\uFEFF" + [headers, ...rows].map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="donations_${new Date().toISOString().slice(0,10)}.csv"`);
  res.send(csvContent);
});

export default router;
