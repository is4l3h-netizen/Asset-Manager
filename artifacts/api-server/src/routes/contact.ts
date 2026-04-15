import { Router, type IRouter } from "express";
import { db, contactMessagesTable, siteSettingsTable } from "@workspace/db";
import { eq, desc, inArray } from "drizzle-orm";
import { requireAdminAuth } from "../middleware/adminAuth";
import { contactLimiter } from "../middleware/rateLimiter";
import { z } from "zod";
import nodemailer from "nodemailer";

const router: IRouter = Router();

const SubmitContactSchema = z.object({
  name: z.string().min(1).max(200),
  email: z.string().email().max(200),
  phone: z.string().max(30).optional(),
  subject: z.string().min(1).max(300),
  message: z.string().min(1).max(5000),
});

router.post("/contact/submit", contactLimiter, async (req, res): Promise<void> => {
  const parsed = SubmitContactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "بيانات غير صحيحة" });
    return;
  }
  
  const [msg] = await db.insert(contactMessagesTable).values({
    ...parsed.data,
    status: "unread",
  }).returning();
  
  res.status(201).json({ success: true, id: msg.id });
});

router.get("/contact/messages", requireAdminAuth, async (req, res): Promise<void> => {
  const messages = await db.select().from(contactMessagesTable).orderBy(desc(contactMessagesTable.createdAt));
  res.json({ messages, total: messages.length });
});

router.patch("/contact/messages/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { status } = req.body;
  if (!status || !["unread", "read", "replied"].includes(status)) {
    res.status(400).json({ error: "Invalid status" });
    return;
  }
  const [msg] = await db.update(contactMessagesTable).set({ status }).where(eq(contactMessagesTable.id, id)).returning();
  if (!msg) { res.status(404).json({ error: "Not found" }); return; }
  res.json(msg);
});

router.delete("/contact/messages/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(contactMessagesTable).where(eq(contactMessagesTable.id, id));
  res.sendStatus(204);
});

router.post("/contact/messages/:id/reply", requireAdminAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const { subject, body } = req.body;

  if (!subject || !body) {
    res.status(400).json({ error: "subject and body are required" });
    return;
  }

  const [msg] = await db.select().from(contactMessagesTable).where(eq(contactMessagesTable.id, id));
  if (!msg) {
    res.status(404).json({ error: "Message not found" });
    return;
  }

  const smtpKeys = ["smtp_host", "smtp_port", "smtp_user", "smtp_pass", "smtp_from", "site_name", "contact_email"];
  const settingsRows = await db.select().from(siteSettingsTable).where(inArray(siteSettingsTable.key, smtpKeys));
  const cfg: Record<string, string> = {};
  for (const row of settingsRows) cfg[row.key] = row.value;

  if (!cfg.smtp_host || !cfg.smtp_user) {
    res.status(400).json({ error: "SMTP_NOT_CONFIGURED" });
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.smtp_host,
      port: parseInt(cfg.smtp_port || "587", 10),
      secure: parseInt(cfg.smtp_port || "587", 10) === 465,
      auth: { user: cfg.smtp_user, pass: cfg.smtp_pass || "" },
      tls: { rejectUnauthorized: false },
    });

    const fromName = cfg.site_name || "ارتكاز لإدارة المخاطر والأزمات";
    const fromEmail = cfg.smtp_from || cfg.smtp_user;

    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: msg.email,
      subject,
      html: `<div dir="rtl" style="font-family:Arial,sans-serif;max-width:640px">${body}</div>`,
      replyTo: cfg.contact_email || fromEmail,
    });

    await db.update(contactMessagesTable).set({ status: "replied" }).where(eq(contactMessagesTable.id, id));
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: "SMTP_ERROR", detail: err.message });
  }
});

export default router;
