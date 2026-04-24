import type { Request } from "express";
import { db, newsTable, projectsTable, programAreasTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const SITE_NAME = "جمعية ارتكاز";
const FALLBACK_TITLE = "جمعية ارتكاز لإدارة المخاطر والأزمات";
const FALLBACK_DESCRIPTION =
  "جمعية ارتكاز لإدارة المخاطر والأزمات — مرجع وطني سعودي لتطوير الكوادر، تقييم المخاطر المؤسسية، وبناء جاهزية المجتمع للأزمات والطوارئ، انسجاماً مع رؤية المملكة 2030.";
const FALLBACK_IMAGE = "/images/hero-main.jpg";

export interface RouteMeta {
  title: string;
  description: string;
  image: string;
  type: "website" | "article";
}

function originFromRequest(req: Request): string {
  const envUrl = process.env.SITE_URL?.replace(/\/$/, "");
  if (envUrl) return envUrl;

  const xfProto = (req.headers["x-forwarded-proto"] as string | undefined)
    ?.split(",")[0]
    ?.trim();
  const xfHost = (req.headers["x-forwarded-host"] as string | undefined)
    ?.split(",")[0]
    ?.trim();
  const proto = xfProto || (req.secure ? "https" : "http");
  const host = xfHost || req.headers.host || "ertikaz.org.sa";
  return `${proto}://${host}`;
}

function absolutize(origin: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${origin}${path}`;
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function truncate(text: string, max = 280): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, max - 1).trimEnd() + "…";
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, " ");
}

const STATIC_ROUTES: Record<string, RouteMeta> = {
  "/": {
    title: "الرئيسية",
    description: FALLBACK_DESCRIPTION,
    image: "/images/og-home.jpg",
    type: "website",
  },
  "/about": {
    title: "عن الجمعية",
    description:
      "تعرف على جمعية ارتكاز: رؤيتنا، رسالتنا، أهدافنا الاستراتيجية، ومجلس الإدارة. نحن مرجع وطني سعودي لإدارة المخاطر والأزمات وتطوير الكوادر الوطنية المتخصصة.",
    image: "/images/og-about.jpg",
    type: "website",
  },
  "/news": {
    title: "المركز الإعلامي",
    description:
      "آخر الأخبار والإصدارات والمقالات من جمعية ارتكاز حول إدارة المخاطر والأزمات، الفعاليات الوطنية، والشراكات الاستراتيجية.",
    image: "/images/og-news.jpg",
    type: "website",
  },
  "/projects": {
    title: "البرامج والمبادرات المجتمعية",
    description:
      "تعرف على مشاريع جمعية ارتكاز ومبادراتها الوطنية في تقييم المخاطر، التدريب التخصصي، الجاهزية المجتمعية، ودعم القطاعات الحكومية والخاصة.",
    image: "/images/og-projects.jpg",
    type: "website",
  },
  "/programs": {
    title: "مجالات العمل والبرامج",
    description:
      "مجالات عمل جمعية ارتكاز: تقييم المخاطر، إدارة الأزمات والطوارئ، التدريب وبناء القدرات، البحث والدراسات، والشراكات الاستراتيجية.",
    image: "/images/og-programs.jpg",
    type: "website",
  },
  "/governance": {
    title: "الحوكمة والشفافية",
    description:
      "وثائق الحوكمة، التقارير السنوية، اللوائح والسياسات في جمعية ارتكاز — التزام كامل بالشفافية والمساءلة المؤسسية.",
    image: "/images/og-governance.jpg",
    type: "website",
  },
  "/contact": {
    title: "تواصل معنا",
    description:
      "تواصل مع جمعية ارتكاز لإدارة المخاطر والأزمات للاستفسارات، الشراكات، والتعاون. نسعد بخدمتكم.",
    image: "/images/og-contact.jpg",
    type: "website",
  },
  "/volunteer": {
    title: "تطوّع معنا",
    description:
      "كن جزءاً من رحلتنا نحو مجتمع آمن واعٍ ومستدام — انضم لفريق متطوعي جمعية ارتكاز.",
    image: "/images/og-volunteer.jpg",
    type: "website",
  },
  "/privacy": {
    title: "سياسة الخصوصية",
    description: `سياسة الخصوصية وحماية البيانات الشخصية في ${FALLBACK_TITLE}.`,
    image: "/images/og-privacy.jpg",
    type: "website",
  },
  "/terms": {
    title: "شروط الاستخدام",
    description: `شروط استخدام موقع ${FALLBACK_TITLE}.`,
    image: "/images/og-terms.jpg",
    type: "website",
  },
};

export async function resolveRouteMeta(pathname: string): Promise<RouteMeta> {
  const path = pathname.split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";

  if (STATIC_ROUTES[path]) return STATIC_ROUTES[path];

  const newsMatch = path.match(/^\/news\/(\d+)$/);
  if (newsMatch) {
    const id = Number(newsMatch[1]);
    try {
      const [row] = await db
        .select({
          title: newsTable.title,
          summary: newsTable.summary,
          imageUrl: newsTable.imageUrl,
        })
        .from(newsTable)
        .where(eq(newsTable.id, id))
        .limit(1);
      if (row) {
        const image = row.imageUrl
          ? `/api/social-cards/news/${id}.jpg`
          : "/images/og-news.jpg";
        return {
          title: row.title,
          description: truncate(row.summary || FALLBACK_DESCRIPTION),
          image,
          type: "article",
        };
      }
    } catch {
      // fall through to default
    }
    return STATIC_ROUTES["/news"];
  }

  const projectMatch = path.match(/^\/projects\/(\d+)$/);
  if (projectMatch) {
    const id = Number(projectMatch[1]);
    try {
      const [row] = await db
        .select({
          title: projectsTable.title,
          description: projectsTable.description,
          imageUrl: projectsTable.imageUrl,
        })
        .from(projectsTable)
        .where(eq(projectsTable.id, id))
        .limit(1);
      if (row) {
        const image = row.imageUrl
          ? `/api/social-cards/projects/${id}.jpg`
          : "/images/og-projects.jpg";
        return {
          title: row.title,
          description: truncate(stripHtml(row.description || "") || FALLBACK_DESCRIPTION),
          image,
          type: "article",
        };
      }
    } catch {
      // fall through to default
    }
    return STATIC_ROUTES["/projects"];
  }

  const programMatch = path.match(/^\/programs\/([^/]+)$/);
  if (programMatch) {
    const slug = decodeURIComponent(programMatch[1]);
    try {
      const [row] = await db
        .select({
          title: programAreasTable.title,
          description: programAreasTable.description,
          imageUrl: programAreasTable.imageUrl,
        })
        .from(programAreasTable)
        .where(eq(programAreasTable.slug, slug))
        .limit(1);
      if (row) {
        const image = row.imageUrl
          ? `/api/social-cards/programs/${encodeURIComponent(slug)}.jpg`
          : "/images/og-programs.jpg";
        return {
          title: row.title,
          description: truncate(stripHtml(row.description || "") || FALLBACK_DESCRIPTION),
          image,
          type: "website",
        };
      }
    } catch {
      // fall through to default
    }
    return STATIC_ROUTES["/programs"];
  }

  return STATIC_ROUTES["/"];
}

function buildMetaBlock(req: Request, meta: RouteMeta): {
  block: string;
  fullTitle: string;
} {
  const origin = originFromRequest(req);
  const url = absolutize(origin, req.originalUrl.split("?")[0] || "/");
  const image = absolutize(origin, meta.image || FALLBACK_IMAGE);
  const fullTitle = meta.title
    ? `${meta.title} | ${SITE_NAME}`
    : FALLBACK_TITLE;
  const desc = meta.description || FALLBACK_DESCRIPTION;

  const tags: string[] = [
    `<meta name="description" content="${escapeAttr(desc)}" />`,
    `<link rel="canonical" href="${escapeAttr(url)}" />`,
    `<meta property="og:type" content="${escapeAttr(meta.type)}" />`,
    `<meta property="og:site_name" content="${escapeAttr(SITE_NAME)}" />`,
    `<meta property="og:locale" content="ar_SA" />`,
    `<meta property="og:url" content="${escapeAttr(url)}" />`,
    `<meta property="og:title" content="${escapeAttr(fullTitle)}" />`,
    `<meta property="og:description" content="${escapeAttr(desc)}" />`,
    `<meta property="og:image" content="${escapeAttr(image)}" />`,
    `<meta property="og:image:secure_url" content="${escapeAttr(image)}" />`,
    `<meta property="og:image:alt" content="${escapeAttr(meta.title || SITE_NAME)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeAttr(fullTitle)}" />`,
    `<meta name="twitter:description" content="${escapeAttr(desc)}" />`,
    `<meta name="twitter:image" content="${escapeAttr(image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeAttr(meta.title || SITE_NAME)}" />`,
    `<meta name="theme-color" content="#1B2A56" />`,
  ];

  return { block: tags.join("\n    "), fullTitle };
}

const META_TAG_PATTERN =
  /<meta\s+(?:name|property)="(?:description|og:[^"]+|twitter:[^"]+|theme-color)"[^>]*\/?>/gi;
const CANONICAL_PATTERN = /<link\s+rel="canonical"[^>]*\/?>/gi;
const TITLE_PATTERN = /<title>[\s\S]*?<\/title>/i;

export async function renderIndexHtml(
  req: Request,
  rawHtml: string,
): Promise<string> {
  const meta = await resolveRouteMeta(req.path);
  const { block, fullTitle } = buildMetaBlock(req, meta);

  let html = rawHtml
    .replace(META_TAG_PATTERN, "")
    .replace(CANONICAL_PATTERN, "");

  // Collapse the empty whitespace lines we just left behind, but only inside <head>.
  html = html.replace(/(\n[ \t]*){2,}(?=\s*<\/head>)/g, "\n");

  html = html.replace(
    TITLE_PATTERN,
    `<title>${escapeAttr(fullTitle)}</title>\n    ${block}`,
  );

  return html;
}
