import { Router, type IRouter } from "express";
import { db, volunteerApplicationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

const CreateVolunteerBody = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(9),
  city: z.string().optional(),
  qualification: z.string().optional(),
  specialization: z.string().optional(),
  experienceYears: z.string().optional(),
  availableDays: z.string().optional(),
  hoursPerWeek: z.string().optional(),
  motivation: z.string().optional(),
  skills: z.string().optional(),
  previousVolunteer: z.boolean().optional().default(false),
});

// Public: submit volunteer application
router.post("/volunteer", async (req, res): Promise<void> => {
  const parsed = CreateVolunteerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات غير صحيحة", details: parsed.error.issues });
    return;
  }

  try {
    const [record] = await db.insert(volunteerApplicationsTable)
      .values({ ...parsed.data, status: "pending" })
      .returning();
    res.status(201).json({ success: true, id: record.id });
  } catch (err) {
    console.error("Volunteer submission error:", err);
    res.status(500).json({ error: "حدث خطأ أثناء تسجيل طلبك، يرجى المحاولة مرة أخرى" });
  }
});

// Admin: list all volunteers
router.get("/admin/volunteers", requireAdminAuth, async (req, res): Promise<void> => {
  const page = Math.max(1, parseInt(String(req.query.page || "1")));
  const limit = Math.min(100, parseInt(String(req.query.limit || "25")));
  const offset = (page - 1) * limit;
  const status = req.query.status as string | undefined;

  const all = await db.select().from(volunteerApplicationsTable)
    .orderBy(desc(volunteerApplicationsTable.createdAt));

  const filtered = status && status !== "all"
    ? all.filter(r => r.status === status)
    : all;

  const stats = {
    total: all.length,
    pending: all.filter(r => r.status === "pending").length,
    approved: all.filter(r => r.status === "approved").length,
    rejected: all.filter(r => r.status === "rejected").length,
  };

  res.json({
    items: filtered.slice(offset, offset + limit),
    total: filtered.length,
    page,
    limit,
    stats,
  });
});

// Admin: update volunteer status / notes
router.patch("/admin/volunteers/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string);
  const { status, notes } = req.body as { status?: string; notes?: string };
  await db.update(volunteerApplicationsTable)
    .set({ ...(status ? { status } : {}), ...(notes !== undefined ? { notes } : {}) })
    .where(eq(volunteerApplicationsTable.id, id));
  res.json({ success: true });
});

// Admin: export volunteers as CSV
router.get("/admin/volunteers/export", requireAdminAuth, async (req, res): Promise<void> => {
  const records = await db.select().from(volunteerApplicationsTable)
    .orderBy(desc(volunteerApplicationsTable.createdAt));

  const headers = ["#", "الاسم الكامل", "البريد الإلكتروني", "الهاتف", "المدينة", "المؤهل", "التخصص", "سنوات الخبرة", "أيام التفرغ", "ساعات أسبوعياً", "سبق التطوع", "الحالة", "تاريخ التقديم"];
  const rows = records.map((r, i) => [
    i + 1, r.fullName, r.email, r.phone, r.city || "—",
    r.qualification || "—", r.specialization || "—",
    r.experienceYears || "—", r.availableDays || "—", r.hoursPerWeek || "—",
    r.previousVolunteer ? "نعم" : "لا",
    r.status === "pending" ? "قيد المراجعة" : r.status === "approved" ? "مقبول" : r.status === "rejected" ? "مرفوض" : r.status,
    new Date(r.createdAt).toLocaleDateString("ar-SA"),
  ]);

  const csv = "\uFEFF" + [headers, ...rows].map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="volunteers_${new Date().toISOString().slice(0,10)}.csv"`);
  res.send(csv);
});

export default router;
