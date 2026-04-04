import { Router, type IRouter } from "express";
import { db, siteSettingsTable, projectsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { z } from "zod";

const router: IRouter = Router();

const CreateDonationBody = z.object({
  projectId: z.number().int().positive(),
  amount: z.number().int().min(1),
  currency: z.string().default("SAR"),
  donorName: z.string().min(1),
  donorEmail: z.string().email(),
  callbackUrl: z.string().url(),
});

async function getSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(siteSettingsTable);
  return Object.fromEntries(rows.map(r => [r.key, r.value]));
}

router.post("/donations/create", async (req, res): Promise<void> => {
  const parsed = CreateDonationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { projectId, amount, currency, donorName, donorEmail, callbackUrl } = parsed.data;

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

export default router;
