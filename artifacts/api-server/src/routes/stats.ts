import { Router, type IRouter } from "express";
import { count, sum, sql, desc } from "drizzle-orm";
import { db, projectsTable, newsTable, governanceTable } from "@workspace/db";
import { GetRecentActivityQueryParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats/impact", async (_req, res): Promise<void> => {
  const [projectStats] = await db
    .select({
      totalProjects: count(),
      activeProjects: sum(sql<number>`CASE WHEN ${projectsTable.status} = 'active' THEN 1 ELSE 0 END`),
      completedProjects: sum(sql<number>`CASE WHEN ${projectsTable.status} = 'completed' THEN 1 ELSE 0 END`),
      totalBeneficiaries: sum(projectsTable.beneficiariesCount),
      totalTrainingSessions: sum(projectsTable.trainingSessionsCount),
    })
    .from(projectsTable);

  const [newsStats] = await db
    .select({ totalNewsArticles: count() })
    .from(newsTable);

  res.json({
    totalBeneficiaries: Number(projectStats?.totalBeneficiaries ?? 0),
    totalProjects: Number(projectStats?.totalProjects ?? 0),
    totalTrainingSessions: Number(projectStats?.totalTrainingSessions ?? 0),
    activeProjects: Number(projectStats?.activeProjects ?? 0),
    completedProjects: Number(projectStats?.completedProjects ?? 0),
    totalNewsArticles: Number(newsStats?.totalNewsArticles ?? 0),
  });
});

router.get("/stats/projects-by-status", async (_req, res): Promise<void> => {
  const rows = await db
    .select({
      status: projectsTable.status,
      cnt: count(),
    })
    .from(projectsTable)
    .groupBy(projectsTable.status);

  const result = { active: 0, completed: 0, upcoming: 0 };
  for (const row of rows) {
    if (row.status === "active") result.active = Number(row.cnt);
    else if (row.status === "completed") result.completed = Number(row.cnt);
    else if (row.status === "upcoming") result.upcoming = Number(row.cnt);
  }

  res.json(result);
});

router.get("/stats/recent-activity", async (req, res): Promise<void> => {
  const params = GetRecentActivityQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const limit = params.data.limit ?? 5;

  const [recentProjects, recentNews, recentGovDocs] = await Promise.all([
    db.select({
      id: projectsTable.id,
      title: projectsTable.title,
      status: projectsTable.status,
      createdAt: projectsTable.createdAt,
    }).from(projectsTable).orderBy(desc(projectsTable.createdAt)).limit(Math.ceil(limit / 3)),
    db.select({
      id: newsTable.id,
      title: newsTable.title,
      summary: newsTable.summary,
      createdAt: newsTable.createdAt,
    }).from(newsTable).orderBy(desc(newsTable.createdAt)).limit(Math.ceil(limit / 3)),
    db.select({
      id: governanceTable.id,
      title: governanceTable.title,
      type: governanceTable.type,
      createdAt: governanceTable.createdAt,
    }).from(governanceTable).orderBy(desc(governanceTable.createdAt)).limit(Math.ceil(limit / 3)),
  ]);

  const activities = [
    ...recentProjects.map((p) => ({
      id: `project-${p.id}`,
      type: "project" as const,
      title: p.title,
      description: `مشروع جديد: ${p.status === "active" ? "جارٍ التنفيذ" : p.status === "completed" ? "مكتمل" : "قادم"}`,
      createdAt: p.createdAt.toISOString(),
    })),
    ...recentNews.map((n) => ({
      id: `news-${n.id}`,
      type: "news" as const,
      title: n.title,
      description: n.summary.substring(0, 100),
      createdAt: n.createdAt.toISOString(),
    })),
    ...recentGovDocs.map((g) => ({
      id: `governance-${g.id}`,
      type: "governance" as const,
      title: g.title,
      description: `وثيقة حوكمة جديدة`,
      createdAt: g.createdAt.toISOString(),
    })),
  ]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);

  res.json(activities);
});

export default router;
