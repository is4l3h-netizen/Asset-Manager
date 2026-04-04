import { Router, type IRouter } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, governanceTable } from "@workspace/db";
import {
  ListGovernanceDocumentsQueryParams,
  CreateGovernanceDocumentBody,
  UpdateGovernanceDocumentParams,
  UpdateGovernanceDocumentBody,
  DeleteGovernanceDocumentParams,
} from "@workspace/api-zod";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

router.get("/governance", async (req, res): Promise<void> => {
  const params = ListGovernanceDocumentsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { type, year } = params.data;
  const conditions: ReturnType<typeof sql>[] = [];

  if (type) {
    conditions.push(sql`${governanceTable.type} = ${type}`);
  }
  if (year) {
    conditions.push(sql`${governanceTable.year} = ${year}`);
  }

  const whereClause = conditions.length > 0
    ? sql`${conditions.reduce((acc, c) => sql`${acc} AND ${c}`, sql`1=1`)}`
    : undefined;

  const docs = await db.select().from(governanceTable).where(whereClause).orderBy(desc(governanceTable.year));
  res.json(docs);
});

router.post("/governance", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = CreateGovernanceDocumentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [doc] = await db.insert(governanceTable).values(parsed.data).returning();
  res.status(201).json(doc);
});

router.patch("/governance/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const params = UpdateGovernanceDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateGovernanceDocumentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [doc] = await db
    .update(governanceTable)
    .set(body.data)
    .where(eq(governanceTable.id, params.data.id))
    .returning();

  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  res.json(doc);
});

router.delete("/governance/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const params = DeleteGovernanceDocumentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [doc] = await db
    .delete(governanceTable)
    .where(eq(governanceTable.id, params.data.id))
    .returning();

  if (!doc) {
    res.status(404).json({ error: "Document not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
