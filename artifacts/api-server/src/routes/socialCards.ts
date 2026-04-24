import { Router, type IRouter, type Request, type Response } from "express";
import { db, newsTable, projectsTable, programAreasTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getOrGenerateSocialCard, type SocialCardSpec } from "../lib/socialImage";

const router: IRouter = Router();

const FALLBACK_TAGLINE = "جمعية ارتكاز لإدارة المخاطر والأزمات";
const CARD_CACHE_HEADER = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000";

function stripHtml(s: string): string {
  return s.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function trimSubtitle(s: string, max = 140): string {
  const clean = stripHtml(s);
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trimEnd() + "…";
}

function sendCardBuffer(res: Response, buf: Buffer) {
  res.set({
    "Content-Type": "image/jpeg",
    "Cache-Control": CARD_CACHE_HEADER,
    "Content-Length": String(buf.length),
  });
  res.status(200).end(buf);
}

const FALLBACK_OG_PATH: Record<SocialCardSpec["recordType"], string> = {
  news: "/images/og-news.jpg",
  projects: "/images/og-projects.jpg",
  programs: "/images/og-programs.jpg",
};

function redirectToFallback(res: Response, recordType: SocialCardSpec["recordType"]) {
  // 302 + short cache so we retry generation on next request once the transient
  // failure clears (e.g. object-storage hiccup, slow hero image fetch).
  res.set("Cache-Control", "public, max-age=60");
  res.redirect(302, FALLBACK_OG_PATH[recordType]);
}

function parseIdParam(raw: string | string[] | undefined): number | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value) return null;
  const cleaned = value.replace(/\.jpe?g$/i, "");
  const n = Number(cleaned);
  if (!Number.isInteger(n) || n <= 0) return null;
  return n;
}

router.get("/social-cards/news/:id", async (req: Request, res: Response) => {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid news id" });
    return;
  }

  try {
    const [row] = await db
      .select({
        title: newsTable.title,
        summary: newsTable.summary,
        category: newsTable.category,
        imageUrl: newsTable.imageUrl,
      })
      .from(newsTable)
      .where(eq(newsTable.id, id))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    if (!row.imageUrl) {
      redirectToFallback(res, "news");
      return;
    }

    const spec: SocialCardSpec = {
      recordType: "news",
      recordId: String(id),
      imageUrl: row.imageUrl,
      title: row.title,
      subtitle: trimSubtitle(row.category ? `${row.category} • ${row.summary || ""}` : row.summary || ""),
      tagline: FALLBACK_TAGLINE,
    };

    let buf: Buffer | null = null;
    try {
      buf = await getOrGenerateSocialCard(spec);
    } catch (genErr) {
      req.log.warn({ err: genErr, id }, "News social card generation failed; serving fallback OG image");
    }
    if (!buf) {
      redirectToFallback(res, "news");
      return;
    }
    sendCardBuffer(res, buf);
  } catch (err) {
    req.log.error({ err, id }, "Failed to generate news social card");
    redirectToFallback(res, "news");
  }
});

router.get("/social-cards/projects/:id", async (req: Request, res: Response) => {
  const id = parseIdParam(req.params.id);
  if (id === null) {
    res.status(400).json({ error: "Invalid project id" });
    return;
  }

  try {
    const [row] = await db
      .select({
        title: projectsTable.title,
        description: projectsTable.description,
        category: projectsTable.category,
        imageUrl: projectsTable.imageUrl,
      })
      .from(projectsTable)
      .where(eq(projectsTable.id, id))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    if (!row.imageUrl) {
      redirectToFallback(res, "projects");
      return;
    }

    const spec: SocialCardSpec = {
      recordType: "projects",
      recordId: String(id),
      imageUrl: row.imageUrl,
      title: row.title,
      subtitle: trimSubtitle(
        row.category ? `${row.category} • ${row.description || ""}` : row.description || "",
      ),
      tagline: FALLBACK_TAGLINE,
    };

    let buf: Buffer | null = null;
    try {
      buf = await getOrGenerateSocialCard(spec);
    } catch (genErr) {
      req.log.warn({ err: genErr, id }, "Project social card generation failed; serving fallback OG image");
    }
    if (!buf) {
      redirectToFallback(res, "projects");
      return;
    }
    sendCardBuffer(res, buf);
  } catch (err) {
    req.log.error({ err, id }, "Failed to generate project social card");
    redirectToFallback(res, "projects");
  }
});

router.get("/social-cards/programs/:slug", async (req: Request, res: Response) => {
  const rawParam = req.params.slug;
  const rawValue = Array.isArray(rawParam) ? rawParam[0] : rawParam;
  let raw = "";
  try {
    raw = decodeURIComponent(rawValue || "");
  } catch {
    // Malformed percent-encoding (e.g. "%E0%A4") — treat as a bad request.
    res.status(400).json({ error: "Invalid program slug" });
    return;
  }
  const slug = raw.replace(/\.jpe?g$/i, "");
  if (!slug) {
    res.status(400).json({ error: "Invalid program slug" });
    return;
  }

  try {
    const [row] = await db
      .select({
        title: programAreasTable.title,
        subtitle: programAreasTable.subtitle,
        description: programAreasTable.description,
        imageUrl: programAreasTable.imageUrl,
      })
      .from(programAreasTable)
      .where(eq(programAreasTable.slug, slug))
      .limit(1);

    if (!row) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    if (!row.imageUrl) {
      redirectToFallback(res, "programs");
      return;
    }

    const spec: SocialCardSpec = {
      recordType: "programs",
      recordId: slug,
      imageUrl: row.imageUrl,
      title: row.title,
      subtitle: trimSubtitle(row.subtitle || row.description || ""),
      tagline: FALLBACK_TAGLINE,
    };

    let buf: Buffer | null = null;
    try {
      buf = await getOrGenerateSocialCard(spec);
    } catch (genErr) {
      req.log.warn({ err: genErr, slug }, "Program social card generation failed; serving fallback OG image");
    }
    if (!buf) {
      redirectToFallback(res, "programs");
      return;
    }
    sendCardBuffer(res, buf);
  } catch (err) {
    req.log.error({ err, slug }, "Failed to generate program social card");
    redirectToFallback(res, "programs");
  }
});

export default router;
