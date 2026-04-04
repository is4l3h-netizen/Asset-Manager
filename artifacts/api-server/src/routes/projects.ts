import { Router, type IRouter } from "express";
import { eq, desc, count, sql } from "drizzle-orm";
import { db, projectsTable } from "@workspace/db";
import {
  ListProjectsQueryParams,
  CreateProjectBody,
  GetProjectParams,
  UpdateProjectParams,
  UpdateProjectBody,
  DeleteProjectParams,
} from "@workspace/api-zod";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

router.get("/projects", async (req, res): Promise<void> => {
  const params = ListProjectsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const { status, category, page = 1, limit = 12 } = params.data;
  const offset = (page - 1) * limit;

  let query = db.select().from(projectsTable);
  const conditions: ReturnType<typeof eq>[] = [];

  if (status) {
    conditions.push(eq(projectsTable.status, status));
  }
  if (category) {
    conditions.push(eq(projectsTable.category, category));
  }

  const filtered = conditions.length > 0
    ? db.select().from(projectsTable).where(sql`${conditions.reduce((acc, c) => sql`${acc} AND ${c}`, sql`1=1`)}`)
    : db.select().from(projectsTable);

  const [totalResult, items] = await Promise.all([
    db.select({ count: count() }).from(projectsTable).where(
      conditions.length > 0
        ? sql`${conditions.reduce((acc, c) => sql`${acc} AND ${c}`, sql`1=1`)}`
        : undefined
    ),
    db.select().from(projectsTable)
      .where(
        conditions.length > 0
          ? sql`${conditions.reduce((acc, c) => sql`${acc} AND ${c}`, sql`1=1`)}`
          : undefined
      )
      .orderBy(desc(projectsTable.createdAt))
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

router.post("/projects", requireAdminAuth, async (req, res): Promise<void> => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [project] = await db.insert(projectsTable).values(parsed.data).returning();
  res.status(201).json(project);
});

router.get("/projects/:id", async (req, res): Promise<void> => {
  const params = GetProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, params.data.id));
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.json(project);
});

router.patch("/projects/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const params = UpdateProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateProjectBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [project] = await db
    .update(projectsTable)
    .set(body.data)
    .where(eq(projectsTable.id, params.data.id))
    .returning();

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.json(project);
});

router.delete("/projects/:id", requireAdminAuth, async (req, res): Promise<void> => {
  const params = DeleteProjectParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [project] = await db
    .delete(projectsTable)
    .where(eq(projectsTable.id, params.data.id))
    .returning();

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
