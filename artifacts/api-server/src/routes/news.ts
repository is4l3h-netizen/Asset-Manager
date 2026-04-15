import { Router, type IRouter } from "express";
import { eq, desc, count, sql, ilike } from "drizzle-orm";
import { db, newsTable } from "@workspace/db";
import {
  ListNewsQueryParams,
  CreateNewsBody,
  GetNewsArticleParams,
  UpdateNewsParams,
  UpdateNewsBody,
  DeleteNewsParams,
  GetRecentActivityQueryParams,
} from "@workspace/api-zod";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

router.get("/news/categories", async (_req, res): Promise<void> => {
  const rows = await db
    .selectDistinct({ category: newsTable.category })
    .from(newsTable)
    .orderBy(newsTable.category);

  res.json(rows.map((r) => r.category));
});

router.get("/news", async (req, res): Promise<void> => {
  const params = ListNewsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { category, year, search, page = 1, limit = 10 } = params.data;
  const offset = (page - 1) * limit;

  const conditions: ReturnType<typeof sql>[] = [];

  if (category) {
    conditions.push(sql`${newsTable.category} = ${category}`);
  }
  if (year) {
    conditions.push(sql`${newsTable.publishedAt} >= ${`${year}-01-01`} AND ${newsTable.publishedAt} < ${`${year + 1}-01-01`}`);
  }
  if (search) {
    conditions.push(sql`(${newsTable.title} ILIKE ${'%' + search + '%'} OR ${newsTable.summary} ILIKE ${'%' + search + '%'})`);
  }

  const whereClause = conditions.length > 0
    ? sql`${conditions.reduce((acc, c) => sql`${acc} AND ${c}`, sql`1=1`)}`
    : undefined;

  const [totalResult, items] = await Promise.all([
    db.select({ count: count() }).from(newsTable).where(whereClause),
    db.select().from(newsTable)
      .where(whereClause)
      .orderBy(desc(newsTable.publishedAt))
      .limit(limit)
      .offset(offset),
  ]);

  res.json({
    items,
    total: totalResult[0]?.count ?? 0,
    page,
    limit,
  });
});

router.post("/news", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = CreateNewsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [article] = await db.insert(newsTable).values(parsed.data).returning();
  res.status(201).json(article);
});

router.get("/news/:id", async (req, res): Promise<void> => {
  const params = GetNewsArticleParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [article] = await db.select().from(newsTable).where(eq(newsTable.id, params.data.id));
  if (!article) {
    res.status(404).json({ error: "News article not found" });
    return;
  }

  res.json(article);
});

router.patch("/news/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const params = UpdateNewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateNewsBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [article] = await db
    .update(newsTable)
    .set(body.data)
    .where(eq(newsTable.id, params.data.id))
    .returning();

  if (!article) {
    res.status(404).json({ error: "News article not found" });
    return;
  }

  res.json(article);
});

router.delete("/news/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const params = DeleteNewsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [article] = await db
    .delete(newsTable)
    .where(eq(newsTable.id, params.data.id))
    .returning();

  if (!article) {
    res.status(404).json({ error: "News article not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
