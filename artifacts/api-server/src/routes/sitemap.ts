import { Router, type IRouter } from "express";
import { db, projectsTable, newsTable, governanceSectionsTable } from "@workspace/db";
import { desc } from "drizzle-orm";

const router: IRouter = Router();

const BASE_URL = process.env.SITE_URL || "https://ertikaz.org.sa";

router.get("/sitemap.xml", async (req, res): Promise<void> => {
  const [projects, articles, sections] = await Promise.all([
    db.select({ id: projectsTable.id, updatedAt: projectsTable.updatedAt }).from(projectsTable).orderBy(desc(projectsTable.updatedAt)),
    db.select({ id: newsTable.id, updatedAt: newsTable.updatedAt }).from(newsTable).orderBy(desc(newsTable.updatedAt)),
    db.select({ id: governanceSectionsTable.id, updatedAt: governanceSectionsTable.updatedAt }).from(governanceSectionsTable),
  ]);

  const staticPages = [
    { loc: "/", priority: "1.0", changefreq: "weekly" },
    { loc: "/projects", priority: "0.9", changefreq: "weekly" },
    { loc: "/news", priority: "0.9", changefreq: "daily" },
    { loc: "/governance", priority: "0.8", changefreq: "monthly" },
    { loc: "/contact", priority: "0.7", changefreq: "yearly" },
  ];

  const urls: string[] = [];

  for (const page of staticPages) {
    urls.push(`
  <url>
    <loc>${BASE_URL}${page.loc}</loc>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`);
  }

  for (const p of projects) {
    urls.push(`
  <url>
    <loc>${BASE_URL}/projects/${p.id}</loc>
    <lastmod>${p.updatedAt.toISOString().split("T")[0]}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`);
  }

  for (const a of articles) {
    urls.push(`
  <url>
    <loc>${BASE_URL}/news/${a.id}</loc>
    <lastmod>${a.updatedAt.toISOString().split("T")[0]}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.7</priority>
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml");
  res.send(xml);
});

router.get("/robots.txt", async (req, res): Promise<void> => {
  const content = `User-agent: *\nAllow: /\nSitemap: ${BASE_URL}/api/sitemap.xml`;
  res.setHeader("Content-Type", "text/plain");
  res.send(content);
});

export default router;
