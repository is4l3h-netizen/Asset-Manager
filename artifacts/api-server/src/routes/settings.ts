import { Router, type IRouter } from "express";
import { db, siteSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

const DEFAULT_SETTINGS = [
  { key: "site_name", value: "ارتكاز للمخاطر والأزمات", label: "اسم الموقع", group: "general" },
  { key: "site_tagline", value: "جمعية سعودية غير ربحية", label: "الشعار الفرعي", group: "general" },
  { key: "site_description", value: "جمعية سعودية غير ربحية رائدة في مجال إدارة المخاطر والأزمات", label: "وصف الموقع", group: "general" },
  { key: "contact_phone", value: "+966 11 234 5678", label: "رقم الهاتف", group: "contact" },
  { key: "contact_email", value: "info@ertikaz.org.sa", label: "البريد الإلكتروني", group: "contact" },
  { key: "contact_address", value: "الرياض، المملكة العربية السعودية", label: "العنوان", group: "contact" },
  { key: "social_twitter", value: "#", label: "رابط تويتر", group: "social" },
  { key: "social_linkedin", value: "#", label: "رابط لينكدإن", group: "social" },
  { key: "social_facebook", value: "#", label: "رابط فيسبوك", group: "social" },
  { key: "social_youtube", value: "#", label: "رابط يوتيوب", group: "social" },
  { key: "whatsapp_enabled", value: "true", label: "تفعيل زر واتساب", group: "whatsapp" },
  { key: "whatsapp_number", value: "966501234567", label: "رقم واتساب", group: "whatsapp" },
  { key: "whatsapp_message", value: "مرحباً، أود الاستفسار عن خدمات الجمعية", label: "رسالة واتساب الافتراضية", group: "whatsapp" },
  { key: "color_primary", value: "228 57% 22%", label: "اللون الرئيسي (HSL)", group: "appearance" },
  { key: "color_accent", value: "37 66% 47%", label: "اللون الثانوي/الذهبي (HSL)", group: "appearance" },
  { key: "custom_css", value: "", label: "CSS مخصص", group: "appearance" },
  { key: "logo_url", value: "/logo-nobg.png", label: "رابط الشعار", group: "appearance" },
  { key: "favicon_url", value: "/favicon.svg", label: "رابط الأيقونة", group: "appearance" },
  { key: "google_analytics_id", value: "", label: "Google Analytics ID", group: "integrations" },
  { key: "google_tag_manager_id", value: "", label: "Google Tag Manager ID", group: "integrations" },
  { key: "google_site_verification", value: "", label: "Google Site Verification", group: "integrations" },
  { key: "google_search_console", value: "", label: "Google Search Console", group: "integrations" },
  { key: "seo_title_template", value: "{title} | ارتكاز للمخاطر والأزمات", label: "قالب عنوان الصفحة", group: "seo" },
  { key: "seo_og_image", value: "/logo.png", label: "صورة المشاركة الافتراضية", group: "seo" },
  { key: "sitemap_enabled", value: "true", label: "تفعيل خريطة الموقع", group: "seo" },
  { key: "robots_txt", value: "User-agent: *\nAllow: /\nSitemap: /sitemap.xml", label: "ملف robots.txt", group: "seo" },
  { key: "header_scripts", value: "", label: "كودات في رأس الصفحة", group: "advanced" },
  { key: "footer_scripts", value: "", label: "كودات في ذيل الصفحة", group: "advanced" },
  { key: "maintenance_mode", value: "false", label: "وضع الصيانة", group: "advanced" },
  { key: "registration_number", value: "", label: "رقم التسجيل", group: "general" },
  { key: "moyasar_publishable_key", value: "", label: "مفتاح ميسر العام (pk_live_...)", group: "moyasar" },
  { key: "moyasar_secret_key", value: "", label: "مفتاح ميسر السري (sk_live_...)", group: "moyasar" },
  { key: "moyasar_test_mode", value: "true", label: "وضع الاختبار (Test Mode)", group: "moyasar" },
  { key: "moyasar_apple_pay", value: "false", label: "تفعيل Apple Pay", group: "moyasar" },
  { key: "moyasar_stc_pay", value: "false", label: "تفعيل STC Pay", group: "moyasar" },
  { key: "moyasar_default_amount", value: "100", label: "المبلغ الافتراضي للتبرع (ريال)", group: "moyasar" },
  { key: "moyasar_currency", value: "SAR", label: "العملة", group: "moyasar" },
];

async function ensureDefaults() {
  for (const setting of DEFAULT_SETTINGS) {
    const existing = await db.select().from(siteSettingsTable).where(eq(siteSettingsTable.key, setting.key)).limit(1);
    if (existing.length === 0) {
      await db.insert(siteSettingsTable).values(setting);
    }
  }
}

let defaultsEnsured = false;

router.get("/settings", async (req, res): Promise<void> => {
  if (!defaultsEnsured) {
    await ensureDefaults();
    defaultsEnsured = true;
  }
  const settings = await db.select().from(siteSettingsTable).orderBy(siteSettingsTable.key);
  const map: Record<string, string> = {};
  const full: typeof settings = [];
  for (const s of settings) {
    map[s.key] = s.value;
    full.push(s);
  }
  res.json({ settings: map, full });
});

router.patch("/settings", requireAdminAuth, async (req, res): Promise<void> => {
  const updates: Record<string, string> = req.body;
  if (!updates || typeof updates !== "object") {
    res.status(400).json({ error: "Invalid body" });
    return;
  }

  for (const [key, value] of Object.entries(updates)) {
    if (typeof value !== "string") continue;
    await db.insert(siteSettingsTable)
      .values({ key, value, label: key, group: "general" })
      .onConflictDoUpdate({ target: siteSettingsTable.key, set: { value } });
  }
  
  res.json({ success: true });
});

export default router;
