import { Router, type IRouter } from "express";
import { eq, asc } from "drizzle-orm";
import { db, programAreasTable } from "@workspace/db";
import { requireAdminAuth } from "../middleware/adminAuth";
import { z } from "zod";

const router: IRouter = Router();

const CreateProgramAreaBody = z.object({
  title: z.string(),
  slug: z.string(),
  subtitle: z.string().nullish(),
  description: z.string(),
  content: z.string().nullish(),
  iconName: z.string().optional(),
  color: z.string().optional(),
  imageUrl: z.string().nullish(),
  objectives: z.string().nullish(),
  targetAudience: z.string().nullish(),
  outcomes: z.string().nullish(),
  sortOrder: z.number().optional(),
  active: z.boolean().optional(),
});

const UpdateProgramAreaBody = CreateProgramAreaBody.partial();
const IdParams = z.object({ id: z.coerce.number() });
const SlugParams = z.object({ slug: z.string() });

router.get("/program-areas", async (req, res): Promise<void> => {
  const activeOnly = req.query.active === "true";
  let query = db.select().from(programAreasTable).$dynamic();
  if (activeOnly) query = query.where(eq(programAreasTable.active, true));
  const items = await query.orderBy(asc(programAreasTable.sortOrder), asc(programAreasTable.createdAt));
  res.json(items);
});

router.get("/program-areas/by-slug/:slug", async (req, res): Promise<void> => {
  const parsed = SlugParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Invalid slug" }); return; }
  const [item] = await db.select().from(programAreasTable).where(eq(programAreasTable.slug, parsed.data.slug));
  if (!item) { res.status(404).json({ error: "Not found" }); return; }
  res.json(item);
});

router.get("/program-areas/:id", async (req, res): Promise<void> => {
  const parsed = IdParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [item] = await db.select().from(programAreasTable).where(eq(programAreasTable.id, parsed.data.id));
  if (!item) { res.status(404).json({ error: "Not found" }); return; }
  res.json(item);
});

router.post("/program-areas", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = CreateProgramAreaBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [item] = await db.insert(programAreasTable).values(parsed.data as any).returning();
  res.status(201).json(item);
});

router.patch("/program-areas/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const paramsParsed = IdParams.safeParse(req.params);
  if (!paramsParsed.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const bodyParsed = UpdateProgramAreaBody.safeParse(req.body);
  if (!bodyParsed.success) { res.status(400).json({ error: bodyParsed.error.message }); return; }
  const [updated] = await db.update(programAreasTable).set(bodyParsed.data as any).where(eq(programAreasTable.id, paramsParsed.data.id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/program-areas/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = IdParams.safeParse(req.params);
  if (!parsed.success) { res.status(400).json({ error: "Invalid id" }); return; }
  await db.delete(programAreasTable).where(eq(programAreasTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
