// Generates dedicated 1200x630 Open Graph share images for the main static
// pages (home, about, news, projects, programs, governance, contact,
// volunteer, privacy, terms). Composes the page hero photo with a dark
// gradient overlay, the Ertikaz logo (top-right), an Arabic title and
// subtitle, and a brand strip footer.
//
// Run from the repo root (or anywhere) with:
//   node artifacts/ertikaz/scripts/generate-og-images.mjs
//
// Requirements:
//   - `sharp` available on the resolution path (e.g. installed in /tmp).
//   - Tajawal (or another Arabic-shaping) font installed via fontconfig
//     (the SVG falls back to "Noto Sans Arabic" / sans-serif if absent).
import sharp from "sharp";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");
const OUT_DIR = path.join(PUBLIC_DIR, "images");
const LOGO_PATH = path.join(PUBLIC_DIR, "logo-nobg.png");

const W = 1200;
const H = 630;

const variants = [
  {
    out: "og-home.jpg",
    src: path.join(OUT_DIR, "hero-main.jpg"),
    title: "جمعية ارتكاز",
    subtitle: "لإدارة المخاطر والأزمات",
    tagline: "مرجع وطني سعودي • رؤية 2030",
  },
  {
    out: "og-about.jpg",
    src: path.join(OUT_DIR, "about-hero.jpg"),
    title: "عن الجمعية",
    subtitle: "رؤيتنا، رسالتنا، مجلس الإدارة",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
  {
    out: "og-news.jpg",
    src: path.join(OUT_DIR, "news-conference.jpg"),
    title: "المركز الإعلامي",
    subtitle: "آخر الأخبار والإصدارات والمقالات",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
  {
    out: "og-projects.jpg",
    src: path.join(OUT_DIR, "project-training.jpg"),
    title: "البرامج والمبادرات",
    subtitle: "مشاريعنا الوطنية في المخاطر والجاهزية",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
  {
    out: "og-programs.jpg",
    src: path.join(OUT_DIR, "project-assessment.jpg"),
    title: "مجالات العمل والبرامج",
    subtitle: "تقييم المخاطر، التدريب، الجاهزية، والشراكات",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
  {
    out: "og-governance.jpg",
    src: path.join(OUT_DIR, "about-hero.jpg"),
    title: "الحوكمة والشفافية",
    subtitle: "اللوائح والسياسات والتقارير السنوية",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
  {
    out: "og-contact.jpg",
    src: path.join(OUT_DIR, "hero-main.jpg"),
    title: "تواصل معنا",
    subtitle: "للاستفسارات والشراكات والتعاون",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
  {
    out: "og-volunteer.jpg",
    src: path.join(OUT_DIR, "project-training.jpg"),
    title: "تطوّع معنا",
    subtitle: "كن جزءاً من رحلتنا نحو مجتمع آمن ومستدام",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
  {
    out: "og-privacy.jpg",
    src: path.join(OUT_DIR, "hero-main.jpg"),
    title: "سياسة الخصوصية",
    subtitle: "حماية البيانات الشخصية لزوار الموقع",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
  {
    out: "og-terms.jpg",
    src: path.join(OUT_DIR, "hero-main.jpg"),
    title: "شروط الاستخدام",
    subtitle: "الأحكام والشروط الخاصة باستخدام الموقع",
    tagline: "جمعية ارتكاز لإدارة المخاطر والأزمات",
  },
];

const escapeXml = (s) =>
  s.replace(/[<>&'"]/g, (c) =>
    ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]),
  );

function buildOverlaySvg({ title, subtitle, tagline }) {
  // RTL Arabic text. We position right-aligned with text-anchor="end".
  // Logo will be composited separately.
  const navy = "#1d2c5e"; // approximate HSL(228 57% 22%)
  const gold = "#c98b2c"; // approximate HSL(37 66% 47%)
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
  <!-- Gold accent bar (right side, under logo column) -->
  <rect x="${W - 80}" y="60" width="6" height="${H - 120}" fill="${gold}"/>
  <!-- Title (Arabic, RTL, right-aligned via direction=rtl + text-anchor=start) -->
  <text x="${W - 110}" y="320" text-anchor="start" font-family="Tajawal, 'Noto Sans Arabic', sans-serif" font-weight="700" font-size="78" fill="#ffffff" direction="rtl">${escapeXml(title)}</text>
  <!-- Subtitle -->
  <text x="${W - 110}" y="400" text-anchor="start" font-family="Tajawal, 'Noto Sans Arabic', sans-serif" font-weight="500" font-size="42" fill="#ffe8c4" direction="rtl">${escapeXml(subtitle)}</text>
  <!-- Tagline (small, gold) -->
  <text x="${W - 110}" y="475" text-anchor="start" font-family="Tajawal, 'Noto Sans Arabic', sans-serif" font-weight="400" font-size="28" fill="${gold}" direction="rtl">${escapeXml(tagline)}</text>
  <!-- Bottom strip with site URL -->
  <rect x="0" y="${H - 60}" width="${W}" height="60" fill="${navy}" fill-opacity="0.9"/>
  <text x="${W - 30}" y="${H - 22}" text-anchor="end" font-family="Tajawal, 'Noto Sans Arabic', sans-serif" font-weight="500" font-size="22" fill="#ffffff">ertikaz.org.sa</text>
  <text x="30" y="${H - 22}" text-anchor="start" font-family="Tajawal, 'Noto Sans Arabic', sans-serif" font-weight="400" font-size="20" fill="${gold}">ERTIKAZ</text>
</svg>`;
}

async function buildVariant(v) {
  // Step 1: cover-fit hero into 1200x630
  const heroBuf = await sharp(v.src)
    .resize(W, H, { fit: "cover", position: "centre" })
    .toBuffer();

  // Step 2: prepare logo (white-background variant works on dark overlay)
  const LOGO_SIZE = 220;
  const logoBuf = await sharp(LOGO_PATH)
    .resize(LOGO_SIZE, LOGO_SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  // Step 3: overlay SVG with Arabic text
  const svg = Buffer.from(buildOverlaySvg(v));

  // Logo position: top-right, with comfortable margin (safe zone)
  const logoLeft = W - LOGO_SIZE - 70;
  const logoTop = 70;

  const final = await sharp(heroBuf)
    .composite([
      { input: svg, top: 0, left: 0 },
      { input: logoBuf, top: logoTop, left: logoLeft },
    ])
    .jpeg({ quality: 88, progressive: true, mozjpeg: true })
    .toBuffer();

  const outPath = path.join(OUT_DIR, v.out);
  fs.writeFileSync(outPath, final);
  const meta = await sharp(outPath).metadata();
  console.log(`Wrote ${outPath} ${meta.width}x${meta.height} ${final.length} bytes`);
}

for (const v of variants) {
  await buildVariant(v);
}
