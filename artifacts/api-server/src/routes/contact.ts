import { Router, type IRouter } from "express";
import { db, contactMessagesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdminAuth } from "../middleware/adminAuth";
import { z } from "zod";

const router: IRouter = Router();

const SubmitContactSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(1),
  message: z.string().min(1),
});

router.post("/contact/submit", async (req, res): Promise<void> => {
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
  const id = parseInt(req.params.id, 10);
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
  const id = parseInt(req.params.id, 10);
  await db.delete(contactMessagesTable).where(eq(contactMessagesTable.id, id));
  res.sendStatus(204);
});

export default router;
