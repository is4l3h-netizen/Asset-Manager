import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, boardMembersTable, insertBoardMemberSchema } from "@workspace/db";
import { z } from "zod/v4";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

const IdParams = z.object({ id: z.coerce.number().int().positive() });

router.get("/board-members", async (req, res): Promise<void> => {
  const { category, active } = req.query as Record<string, string>;
  let query = db.select().from(boardMembersTable).$dynamic();

  if (active === "true") {
    query = query.where(eq(boardMembersTable.active, true));
  } else if (active === "false") {
    query = query.where(eq(boardMembersTable.active, false));
  }

  if (category) {
    query = query.where(eq(boardMembersTable.category, category));
  }

  const items = await query.orderBy(asc(boardMembersTable.sortOrder), asc(boardMembersTable.createdAt));
  res.json(items);
});

router.post("/board-members", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = insertBoardMemberSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [member] = await db.insert(boardMembersTable).values(parsed.data).returning();
  res.status(201).json(member);
});

router.patch("/board-members/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const paramsParsed = IdParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "معرّف غير صالح" });
    return;
  }
  const bodyParsed = insertBoardMemberSchema.partial().safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }
  const [updated] = await db
    .update(boardMembersTable)
    .set(bodyParsed.data)
    .where(eq(boardMembersTable.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "العضو غير موجود" });
    return;
  }
  res.json(updated);
});

router.delete("/board-members/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = IdParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "معرّف غير صالح" });
    return;
  }
  await db.delete(boardMembersTable).where(eq(boardMembersTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
