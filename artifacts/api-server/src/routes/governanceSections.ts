import { Router, type IRouter } from "express";
import { db, governanceSectionsTable, governanceFilesTable } from "@workspace/db";
import { eq, desc, asc } from "drizzle-orm";
import { requireAdminAuth } from "../middleware/adminAuth";
import { z } from "zod";

const router: IRouter = Router();

const SectionSchema = z.object({
  year: z.number().int().min(2000).max(2100),
  name: z.string().min(1),
  description: z.string().optional(),
  sortOrder: z.number().int().default(0),
});

const FileSchema = z.object({
  title: z.string().min(1),
  fileUrl: z.string().min(1),
  fileType: z.string().default("pdf"),
  sortOrder: z.number().int().default(0),
});

const FilesSchema = z.object({
  files: z.array(FileSchema),
});

router.get("/governance/sections", async (req, res): Promise<void> => {
  const sections = await db.select().from(governanceSectionsTable).orderBy(desc(governanceSectionsTable.year), asc(governanceSectionsTable.sortOrder));
  const files = await db.select().from(governanceFilesTable).orderBy(asc(governanceFilesTable.sortOrder));
  
  const result = sections.map(s => ({
    ...s,
    files: files.filter(f => f.sectionId === s.id),
  }));
  
  res.json(result);
});

router.post("/governance/sections", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = SectionSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [section] = await db.insert(governanceSectionsTable).values(parsed.data).returning();
  res.status(201).json(section);
});

router.patch("/governance/sections/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const parsed = SectionSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [section] = await db.update(governanceSectionsTable).set(parsed.data).where(eq(governanceSectionsTable.id, id)).returning();
  if (!section) { res.status(404).json({ error: "Not found" }); return; }
  res.json(section);
});

router.delete("/governance/sections/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  await db.delete(governanceFilesTable).where(eq(governanceFilesTable.sectionId, id));
  await db.delete(governanceSectionsTable).where(eq(governanceSectionsTable.id, id));
  res.sendStatus(204);
});

router.get("/governance/sections/:id/files", async (req, res): Promise<void> => {
  const id = parseInt(req.params.id as string, 10);
  const files = await db.select().from(governanceFilesTable).where(eq(governanceFilesTable.sectionId, id)).orderBy(asc(governanceFilesTable.sortOrder));
  res.json(files);
});

router.post("/governance/sections/:id/files", requireAdminAuth, async (req, res): Promise<void> => {
  const sectionId = parseInt(req.params.id as string, 10);
  
  const parsed = FilesSchema.safeParse(req.body);
  if (!parsed.success) {
    const singleFile = FileSchema.safeParse(req.body);
    if (!singleFile.success) {
      res.status(400).json({ error: singleFile.error.message });
      return;
    }
    const [file] = await db.insert(governanceFilesTable).values({ ...singleFile.data, sectionId }).returning();
    res.status(201).json([file]);
    return;
  }
  
  const files = await db.insert(governanceFilesTable)
    .values(parsed.data.files.map(f => ({ ...f, sectionId })))
    .returning();
  res.status(201).json(files);
});

router.patch("/governance/sections/:sectionId/files/:fileId", requireAdminAuth, async (req, res): Promise<void> => {
  const fileId = parseInt(req.params.fileId as string, 10);
  const parsed = FileSchema.partial().safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const [file] = await db.update(governanceFilesTable).set(parsed.data).where(eq(governanceFilesTable.id, fileId)).returning();
  if (!file) { res.status(404).json({ error: "Not found" }); return; }
  res.json(file);
});

router.delete("/governance/sections/:sectionId/files/:fileId", requireAdminAuth, async (req, res): Promise<void> => {
  const fileId = parseInt(req.params.fileId as string, 10);
  await db.delete(governanceFilesTable).where(eq(governanceFilesTable.id, fileId));
  res.sendStatus(204);
});

export default router;
