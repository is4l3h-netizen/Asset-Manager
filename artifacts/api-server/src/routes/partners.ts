import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, partnersTable } from "@workspace/db";
import {
  ListPartnersQueryParams,
  CreatePartnerBody,
  UpdatePartnerParams,
  UpdatePartnerBody,
  DeletePartnerParams,
} from "@workspace/api-zod";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

router.get("/partners", async (req, res): Promise<void> => {
  const params = ListPartnersQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { category, active } = params.data;
  let query = db.select().from(partnersTable).$dynamic();

  if (active !== undefined) {
    query = query.where(eq(partnersTable.active, active));
  } else if (category) {
    query = query.where(eq(partnersTable.category, category));
  }

  const items = await query.orderBy(asc(partnersTable.sortOrder), asc(partnersTable.createdAt));
  res.json(items);
});

router.post("/partners", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = CreatePartnerBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [partner] = await db.insert(partnersTable).values(parsed.data).returning();
  res.status(201).json(partner);
});

router.patch("/partners/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const paramsParsed = UpdatePartnerParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: paramsParsed.error.message });
    return;
  }
  const bodyParsed = UpdatePartnerBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: bodyParsed.error.message });
    return;
  }
  const [updated] = await db
    .update(partnersTable)
    .set(bodyParsed.data)
    .where(eq(partnersTable.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Partner not found" });
    return;
  }
  res.json(updated);
});

router.delete("/partners/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = DeletePartnerParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  await db.delete(partnersTable).where(eq(partnersTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
