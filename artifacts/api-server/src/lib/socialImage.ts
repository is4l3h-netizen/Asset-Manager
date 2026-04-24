import crypto from "crypto";
import fs from "fs";
import path from "path";
import { setupFonts } from "./fonts";
import { objectStorageClient, ObjectStorageService } from "./objectStorage";
import { logger } from "./logger";

setupFonts();

import sharp from "sharp";

const W = 1200;
const H = 630;
const NAVY = "#1d2c5e";
const GOLD = "#c98b2c";
const FALLBACK_TAGLINE = "جمعية ارتكاز لإدارة المخاطر والأزمات";
const LOGO_SIZE = 150;
const LOGO_TOP = 50;
const LOGO_RIGHT_MARGIN = 60;
const STRIP_HEIGHT = 60;
const TITLE_SAFE_TOP = 250;
const CONTENT_SAFE_BOTTOM = H - STRIP_HEIGHT - 16;
const SOCIAL_CARDS_SUBDIR = "social-cards";

const objectStorageService = new ObjectStorageService();

const ERTIKAZ_PUBLIC_DIR_CANDIDATES = [
  path.resolve(process.cwd(), "artifacts", "ertikaz", "public"),
  path.resolve(process.cwd(), "..", "..", "artifacts", "ertikaz", "public"),
  path.resolve(process.cwd(), "..", "ertikaz", "public"),
  path.resolve(process.cwd(), "artifacts", "ertikaz", "dist", "public"),
  path.resolve(process.cwd(), "..", "..", "artifacts", "ertikaz", "dist", "public"),
];

const LOGO_FILE_CANDIDATES = ERTIKAZ_PUBLIC_DIR_CANDIDATES.map((d) =>
  path.join(d, "logo-nobg.png"),
);

let cachedLogoBuf: Buffer | null = null;

async function loadLogoBuffer(): Promise<Buffer | null> {
  if (cachedLogoBuf) return cachedLogoBuf;
  for (const candidate of LOGO_FILE_CANDIDATES) {
    if (fs.existsSync(candidate)) {
      try {
        cachedLogoBuf = await sharp(candidate)
          .resize(LOGO_SIZE, LOGO_SIZE, {
            fit: "contain",
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          })
          .png()
          .toBuffer();
        return cachedLogoBuf;
      } catch (err) {
        logger.warn({ err, candidate }, "Failed to load Ertikaz logo for social card");
      }
    }
  }
  return null;
}

function escapeXml(s: string): string {
  return s.replace(
    /[<>&'"]/g,
    (c) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        "'": "&apos;",
        '"': "&quot;",
      }[c] as string),
  );
}

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  const lines: string[] = [];
  let current = "";
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length === maxLines - 1) {
        // last line: take the rest from this index forward, ellipsize if too long.
        // Use the loop index (not words.indexOf) so repeated words don't truncate
        // the wrong slice.
        const remaining = words.slice(i).join(" ");
        if (remaining.length <= maxChars) {
          lines.push(remaining);
        } else {
          lines.push(remaining.slice(0, Math.max(0, maxChars - 1)).trimEnd() + "…");
        }
        return lines;
      }
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildOverlaySvg(spec: {
  title: string;
  subtitle: string;
  tagline: string;
}): string {
  const titleLines = wrapText(spec.title, 26, 3);
  const subtitleLines = wrapText(spec.subtitle, 50, 2);

  const titleFontSize = titleLines.length >= 3 ? 50 : titleLines.length === 2 ? 60 : 70;
  const titleLineHeight = Math.round(titleFontSize * 1.2);
  const subtitleFontSize = 30;
  const subtitleLineHeight = 40;
  const subtitleGap = 26;
  const taglineFontSize = 24;
  const taglineGap = 28;

  const titleHeight = titleLines.length * titleLineHeight;
  const subtitleHeight = subtitleLines.length * subtitleLineHeight;
  const taglineHeight = taglineFontSize + 6;

  const blockHeight =
    titleHeight +
    (subtitleLines.length ? subtitleGap + subtitleHeight : 0) +
    taglineGap +
    taglineHeight;

  const blockTop = Math.max(
    TITLE_SAFE_TOP,
    Math.min(TITLE_SAFE_TOP + 30, CONTENT_SAFE_BOTTOM - blockHeight),
  );

  const titleStartY = blockTop + titleFontSize;
  const titleSvg = titleLines
    .map(
      (line, i) =>
        `<text x="${W - 110}" y="${titleStartY + i * titleLineHeight}" text-anchor="start" font-family="Tajawal, 'Noto Sans Arabic', 'Noto Naskh Arabic', sans-serif" font-weight="700" font-size="${titleFontSize}" fill="#ffffff" direction="rtl">${escapeXml(line)}</text>`,
    )
    .join("\n  ");

  const subtitleStartY = blockTop + titleHeight + subtitleGap + subtitleFontSize;
  const subtitleSvg = subtitleLines
    .map(
      (line, i) =>
        `<text x="${W - 110}" y="${subtitleStartY + i * subtitleLineHeight}" text-anchor="start" font-family="Tajawal, 'Noto Sans Arabic', 'Noto Naskh Arabic', sans-serif" font-weight="500" font-size="${subtitleFontSize}" fill="#ffe8c4" direction="rtl">${escapeXml(line)}</text>`,
    )
    .join("\n  ");

  const afterSubtitle =
    blockTop + titleHeight + (subtitleLines.length ? subtitleGap + subtitleHeight : 0);
  const taglineY = Math.min(afterSubtitle + taglineGap + taglineFontSize, CONTENT_SAFE_BOTTOM);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="overlay" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a1230" stop-opacity="0.35"/>
      <stop offset="0.55" stop-color="#0a1230" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#0a1230" stop-opacity="0.92"/>
    </linearGradient>
    <linearGradient id="rightFade" x1="1" y1="0" x2="0" y2="0">
      <stop offset="0" stop-color="#0a1230" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#0a1230" stop-opacity="0.0"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="${W}" height="${H}" fill="url(#overlay)"/>
  <rect x="${W * 0.45}" y="0" width="${W * 0.55}" height="${H}" fill="url(#rightFade)"/>
  <rect x="${W - 80}" y="60" width="6" height="${H - 120 - STRIP_HEIGHT}" fill="${GOLD}"/>
  ${titleSvg}
  ${subtitleSvg}
  <text x="${W - 110}" y="${taglineY}" text-anchor="start" font-family="Tajawal, 'Noto Sans Arabic', 'Noto Naskh Arabic', sans-serif" font-weight="400" font-size="${taglineFontSize}" fill="${GOLD}" direction="rtl">${escapeXml(spec.tagline)}</text>
  <rect x="0" y="${H - STRIP_HEIGHT}" width="${W}" height="${STRIP_HEIGHT}" fill="${NAVY}" fill-opacity="0.95"/>
  <text x="${W - 30}" y="${H - 22}" text-anchor="end" font-family="Tajawal, 'Noto Sans Arabic', 'Noto Naskh Arabic', sans-serif" font-weight="500" font-size="22" fill="#ffffff">ertikaz.org.sa</text>
  <text x="30" y="${H - 22}" text-anchor="start" font-family="Tajawal, 'Noto Sans Arabic', 'Noto Naskh Arabic', sans-serif" font-weight="700" font-size="22" fill="${GOLD}" letter-spacing="3">ERTIKAZ</text>
</svg>`;
}

async function streamToBuffer(stream: NodeJS.ReadableStream): Promise<Buffer> {
  const chunks: Buffer[] = [];
  return new Promise((resolve, reject) => {
    stream.on("data", (c: Buffer) => chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c)));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", reject);
  });
}

function readErtikazPublicFile(relPath: string): Buffer | null {
  const cleaned = relPath.replace(/^\/+/, "").split("?")[0].split("#")[0];
  if (!cleaned || cleaned.includes("..")) return null;
  for (const dir of ERTIKAZ_PUBLIC_DIR_CANDIDATES) {
    const fp = path.join(dir, cleaned);
    if (fs.existsSync(fp)) {
      try {
        return fs.readFileSync(fp);
      } catch {
        // continue
      }
    }
  }
  return null;
}

function extractObjectsPath(rawUrl: string): string | null {
  // Looks for ".../objects/<entityId>" within the URL and returns "/objects/<entityId>"
  // Handles both root-relative ("/api/storage/objects/uploads/<id>") and absolute URLs.
  const m = rawUrl.match(/\/objects\/([^?#\s]+)/);
  if (!m) return null;
  return `/objects/${m[1]}`;
}

function extractPublicObjectsPath(rawUrl: string): string | null {
  const m = rawUrl.match(/\/public-objects\/([^?#\s]+)/);
  if (!m) return null;
  return m[1];
}

function getAllowedHeroHosts(): Set<string> {
  const hosts = new Set<string>();
  const add = (raw: string | undefined) => {
    if (!raw) return;
    try {
      const u = raw.includes("://") ? new URL(raw) : new URL(`https://${raw}`);
      hosts.add(u.hostname.toLowerCase());
    } catch {
      const t = raw.trim().toLowerCase();
      if (t) hosts.add(t);
    }
  };
  add(process.env.SITE_URL);
  add(process.env.REPLIT_DEV_DOMAIN);
  const extra = process.env.SOCIAL_CARD_ALLOWED_HERO_HOSTS;
  if (extra) {
    for (const h of extra.split(",")) add(h);
  }
  return hosts;
}

function isPrivateOrLocalIp(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (
    ip === "0.0.0.0" ||
    ip === "::" ||
    ip === "::1" ||
    lower === "[::1]"
  ) {
    return true;
  }
  if (
    ip.startsWith("127.") ||
    ip.startsWith("10.") ||
    ip.startsWith("169.254.") ||
    ip.startsWith("192.168.") ||
    ip.startsWith("100.64.")
  ) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
  if (
    lower.startsWith("fe80:") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd") ||
    lower.startsWith("::ffff:")
  ) {
    // ::ffff:<ipv4-mapped> — re-check the embedded v4 portion
    if (lower.startsWith("::ffff:")) {
      const v4 = lower.slice("::ffff:".length);
      return isPrivateOrLocalIp(v4);
    }
    return true;
  }
  return false;
}

async function safeFetchExternalHero(rawUrl: string): Promise<Buffer | null> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }
  const host = parsed.hostname.toLowerCase();
  const allowed = getAllowedHeroHosts();
  if (!allowed.has(host)) {
    logger.warn(
      { host, imageUrl: rawUrl },
      "Rejecting hero image fetch: hostname not in allowlist",
    );
    return null;
  }
  try {
    const dns = await import("node:dns/promises");
    const addrs = await dns.lookup(host, { all: true });
    if (addrs.length === 0) return null;
    if (addrs.some((a) => isPrivateOrLocalIp(a.address))) {
      logger.warn(
        { host, addrs, imageUrl: rawUrl },
        "Rejecting hero image fetch: hostname resolves to private/loopback IP",
      );
      return null;
    }
  } catch (err) {
    logger.warn({ err, host, imageUrl: rawUrl }, "DNS lookup failed for hero image fetch");
    return null;
  }
  try {
    const resp = await fetch(parsed.href, {
      signal: AbortSignal.timeout(15_000),
      redirect: "error",
    });
    if (!resp.ok) {
      logger.warn({ status: resp.status, imageUrl: rawUrl }, "Hero image fetch returned non-OK");
      return null;
    }
    const ctype = (resp.headers.get("content-type") ?? "").toLowerCase();
    if (ctype && !ctype.startsWith("image/")) {
      logger.warn({ ctype, imageUrl: rawUrl }, "Rejecting hero image fetch: not an image content-type");
      return null;
    }
    const cl = Number(resp.headers.get("content-length") ?? 0);
    const MAX = 15 * 1024 * 1024;
    if (cl && cl > MAX) {
      logger.warn({ cl, imageUrl: rawUrl }, "Rejecting hero image fetch: too large");
      return null;
    }
    const buf = Buffer.from(await resp.arrayBuffer());
    if (buf.byteLength > MAX) return null;
    return buf;
  } catch (err) {
    logger.warn({ err, imageUrl: rawUrl }, "Failed to fetch hero image over HTTP");
    return null;
  }
}

async function fetchHeroBuffer(imageUrl: string): Promise<Buffer | null> {
  if (!imageUrl) return null;

  // 1) Try object-storage entity if the URL contains "/objects/<id>"
  const objectPath = extractObjectsPath(imageUrl);
  if (objectPath) {
    try {
      const file = await objectStorageService.getObjectEntityFile(objectPath);
      const stream = file.createReadStream();
      return await streamToBuffer(stream);
    } catch (err) {
      logger.warn({ err, imageUrl }, "Failed to load image from private object storage");
    }
  }

  // 2) Try public-objects bucket
  const publicPath = extractPublicObjectsPath(imageUrl);
  if (publicPath) {
    try {
      const file = await objectStorageService.searchPublicObject(publicPath);
      if (file) {
        const stream = file.createReadStream();
        return await streamToBuffer(stream);
      }
    } catch (err) {
      logger.warn({ err, imageUrl }, "Failed to load image from public object storage");
    }
  }

  // 3) Treat as a path under ertikaz/public (relative paths like "/images/foo.jpg" or absolute
  //    URLs whose pathname matches a bundled asset). Try this BEFORE any external fetch so that
  //    locally-bundled images never trigger an outbound request.
  const local = readErtikazPublicFile(imageUrl);
  if (local) return local;
  if (/^https?:\/\//i.test(imageUrl)) {
    try {
      const pathOnly = new URL(imageUrl).pathname;
      const localFromAbs = readErtikazPublicFile(pathOnly);
      if (localFromAbs) return localFromAbs;
    } catch {
      // ignore — fall through to allowlisted external fetch
    }
  }

  // 4) Absolute URL → fetch only when the host is in our explicit allowlist (SITE_URL,
  //    REPLIT_DEV_DOMAIN, or SOCIAL_CARD_ALLOWED_HERO_HOSTS) and DNS does not resolve to
  //    a private/loopback/link-local address. Prevents SSRF via attacker-controlled imageUrl.
  if (/^https?:\/\//i.test(imageUrl)) {
    return await safeFetchExternalHero(imageUrl);
  }

  return null;
}

export interface SocialCardSpec {
  recordType: "news" | "projects" | "programs";
  recordId: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  tagline?: string;
}

function cacheKeyFor(spec: SocialCardSpec): string {
  const hash = crypto
    .createHash("sha256")
    .update(
      [
        spec.imageUrl,
        spec.title,
        spec.subtitle,
        spec.tagline ?? FALLBACK_TAGLINE,
        "v3",
      ].join("|"),
    )
    .digest("hex")
    .slice(0, 16);
  return `${spec.recordType}-${spec.recordId}-${hash}.jpg`;
}

function parseStoragePath(fullPath: string): {
  bucketName: string;
  objectName: string;
} {
  const normalized = fullPath.startsWith("/") ? fullPath : `/${fullPath}`;
  const parts = normalized.split("/").filter(Boolean);
  if (parts.length < 2) {
    throw new Error("Invalid storage path: must contain at least a bucket name");
  }
  return { bucketName: parts[0], objectName: parts.slice(1).join("/") };
}

function getCacheStorageRef(key: string) {
  const dir = (process.env.PRIVATE_OBJECT_DIR || "").replace(/\/+$/, "");
  if (!dir) {
    throw new Error("PRIVATE_OBJECT_DIR not set; cannot cache social cards.");
  }
  const fullPath = `${dir}/${SOCIAL_CARDS_SUBDIR}/${key}`;
  return parseStoragePath(fullPath);
}

async function readCachedCard(spec: SocialCardSpec): Promise<Buffer | null> {
  try {
    const key = cacheKeyFor(spec);
    const { bucketName, objectName } = getCacheStorageRef(key);
    const file = objectStorageClient.bucket(bucketName).file(objectName);
    const [exists] = await file.exists();
    if (!exists) return null;
    return await streamToBuffer(file.createReadStream());
  } catch (err) {
    logger.warn({ err, recordType: spec.recordType, recordId: spec.recordId }, "Cache read failed for social card");
    return null;
  }
}

async function writeCachedCard(spec: SocialCardSpec, buffer: Buffer): Promise<void> {
  try {
    const key = cacheKeyFor(spec);
    const { bucketName, objectName } = getCacheStorageRef(key);
    const file = objectStorageClient.bucket(bucketName).file(objectName);
    await file.save(buffer, {
      contentType: "image/jpeg",
      resumable: false,
      metadata: {
        cacheControl: "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    logger.warn({ err, recordType: spec.recordType, recordId: spec.recordId }, "Cache write failed for social card");
  }
}

async function renderCardBuffer(spec: SocialCardSpec): Promise<Buffer | null> {
  const heroSrc = await fetchHeroBuffer(spec.imageUrl);
  if (!heroSrc) return null;

  let heroBuf: Buffer;
  try {
    heroBuf = await sharp(heroSrc)
      .resize(W, H, { fit: "cover", position: "centre" })
      .toBuffer();
  } catch (err) {
    logger.warn({ err, imageUrl: spec.imageUrl }, "Could not normalize hero image; aborting card render");
    return null;
  }

  const svgBuf = Buffer.from(
    buildOverlaySvg({
      title: spec.title,
      subtitle: spec.subtitle,
      tagline: spec.tagline ?? FALLBACK_TAGLINE,
    }),
  );

  const composites: sharp.OverlayOptions[] = [{ input: svgBuf, top: 0, left: 0 }];

  const logoBuf = await loadLogoBuffer();
  if (logoBuf) {
    composites.push({
      input: logoBuf,
      top: LOGO_TOP,
      left: W - LOGO_SIZE - LOGO_RIGHT_MARGIN,
    });
  }

  return await sharp(heroBuf)
    .composite(composites)
    .jpeg({ quality: 88, progressive: true, mozjpeg: true })
    .toBuffer();
}

const inflight = new Map<string, Promise<Buffer | null>>();

export async function getOrGenerateSocialCard(
  spec: SocialCardSpec,
): Promise<Buffer | null> {
  const key = cacheKeyFor(spec);

  const cached = await readCachedCard(spec);
  if (cached) return cached;

  const existing = inflight.get(key);
  if (existing) return existing;

  const work = (async () => {
    try {
      const buf = await renderCardBuffer(spec);
      if (buf) {
        await writeCachedCard(spec, buf);
      }
      return buf;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, work);
  return work;
}

export function buildSocialCardUrl(
  recordType: SocialCardSpec["recordType"],
  recordId: string,
): string {
  return `/api/social-cards/${recordType}/${encodeURIComponent(recordId)}.jpg`;
}

export const __test = { wrapText, buildOverlaySvg, cacheKeyFor };
