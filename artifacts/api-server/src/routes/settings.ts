import { Router, type IRouter } from "express";
import { db, siteSettingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdminAuth } from "../middleware/adminAuth";

const router: IRouter = Router();

const DEFAULT_SETTINGS = [
  { key: "site_name", value: "ارتكاز لإدارة المخاطر والأزمات", label: "اسم الموقع", group: "general" },
  { key: "org_name", value: "جمعية ارتكاز لإدارة المخاطر والأزمات", label: "الاسم الرسمي الكامل للجمعية", group: "general" },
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
  { key: "seo_title_template", value: "{title} | ارتكاز لإدارة المخاطر والأزمات", label: "قالب عنوان الصفحة", group: "seo" },
  { key: "seo_og_image", value: "/logo.png", label: "صورة المشاركة الافتراضية", group: "seo" },
  { key: "sitemap_enabled", value: "true", label: "تفعيل خريطة الموقع", group: "seo" },
  { key: "robots_txt", value: "User-agent: *\nAllow: /\nSitemap: /sitemap.xml", label: "ملف robots.txt", group: "seo" },
  { key: "header_scripts", value: "", label: "كودات في رأس الصفحة", group: "advanced" },
  { key: "footer_scripts", value: "", label: "كودات في ذيل الصفحة", group: "advanced" },
  { key: "maintenance_mode", value: "false", label: "وضع الصيانة", group: "advanced" },
  { key: "registration_number", value: "", label: "رقم تسجيل الجمعية", group: "general" },
  { key: "donation_license_number", value: "", label: "رقم ترخيص جمع التبرعات", group: "general" },
  { key: "donation_license_show", value: "true", label: "إظهار ترخيص جمع التبرعات في الفوتر", group: "general" },
  { key: "donation_license_verify_url", value: "https://ncnco.org.sa", label: "رابط استعراض الترخيص (المركز الوطني)", group: "general" },
  { key: "moyasar_publishable_key", value: "", label: "مفتاح ميسر العام (pk_live_...)", group: "moyasar" },
  { key: "moyasar_secret_key", value: "", label: "مفتاح ميسر السري (sk_live_...)", group: "moyasar" },
  { key: "moyasar_test_mode", value: "true", label: "وضع الاختبار (Test Mode)", group: "moyasar" },
  { key: "moyasar_apple_pay", value: "false", label: "تفعيل Apple Pay", group: "moyasar" },
  { key: "moyasar_stc_pay", value: "false", label: "تفعيل STC Pay", group: "moyasar" },
  { key: "moyasar_default_amount", value: "100", label: "المبلغ الافتراضي للتبرع (ريال)", group: "moyasar" },
  { key: "moyasar_currency", value: "SAR", label: "العملة", group: "moyasar" },

  // Social — TikTok & Snapchat
  { key: "social_tiktok", value: "", label: "رابط تيك توك", group: "social" },
  { key: "social_snapchat", value: "", label: "رابط سناب شات", group: "social" },

  // About page content
  { key: "about_vision", value: "أن نكون المرجع الوطني الأول في مجال إدارة المخاطر والأزمات، ونُسهم في بناء مجتمع سعودي أكثر أماناً ومرونة.", label: "الرؤية", group: "about" },
  { key: "about_mission", value: "تمكين القطاعات الحكومية والخاصة والمجتمعية من بناء قدرات وطنية متخصصة في إدارة المخاطر والأزمات من خلال البرامج التدريبية والبحث العلمي والشراكات الاستراتيجية.", label: "الرسالة", group: "about" },
  { key: "about_values", value: "المسؤولية المجتمعية|الشفافية والنزاهة|التميز والابتكار|الشراكة والتعاون|الاستدامة", label: "القيم (مفصولة بـ |)", group: "about" },
  { key: "about_goals", value: "تطوير الكوادر الوطنية في مجال إدارة المخاطر والأزمات|نشر ثقافة الوعي بالسلامة والجاهزية|إعداد الأبحاث والدراسات المتخصصة|تعزيز الشراكات مع الجهات ذات الصلة|المساهمة في تحقيق أهداف رؤية 2030", label: "الأهداف (مفصولة بـ |)", group: "about" },
  { key: "about_strategic_objectives", value: "بناء شبكة وطنية من الخبراء المعتمدين في إدارة المخاطر والأزمات|تطوير إطار وطني لتقييم المخاطر في القطاعات الحيوية|إطلاق منصة رقمية متكاملة لإدارة المخاطر المؤسسية|تأسيس مركز وطني للأبحاث في مجال الأمن المجتمعي|توسيع الشراكات الدولية مع المنظمات المتخصصة", label: "الأهداف الاستراتيجية (مفصولة بـ |)", group: "about" },
  { key: "about_work_areas", value: "تقييم المخاطر المؤسسية|إدارة الأزمات والطوارئ|التدريب وبناء القدرات|البحث والدراسات المتخصصة|الشراكات المجتمعية والحكومية|خطط استمرارية الأعمال", label: "مجالات العمل (مفصولة بـ |)", group: "about" },
  { key: "about_chairman_name", value: "د. محمد بن عبدالله الغامدي", label: "اسم رئيس مجلس الإدارة", group: "about" },
  { key: "about_chairman_title", value: "رئيس مجلس إدارة جمعية ارتكاز", label: "لقب رئيس مجلس الإدارة", group: "about" },
  { key: "about_chairman_message", value: "بسم الله الرحمن الرحيم، يسعدني أن أُرحّب بكم في منصة جمعية ارتكاز لإدارة المخاطر والأزمات، الجمعية التي أُسست لتكون صرحاً وطنياً راسخاً في مجال إدارة المخاطر والأزمات. إننا في ارتكاز نؤمن إيماناً راسخاً بأن بناء مجتمع آمن ومرن لا يتحقق إلا بتضافر الجهود وتكاتف الطاقات، ونسعى جاهدين إلى أن نكون شركاء حقيقيين في مسيرة التنمية الوطنية.", label: "كلمة رئيس مجلس الإدارة", group: "about" },
  { key: "about_chairman_image", value: "", label: "صورة رئيس مجلس الإدارة", group: "about" },
  { key: "about_board_members", value: "[]", label: "أعضاء مجلس الإدارة (JSON)", group: "about" },
  { key: "about_team_members", value: "[]", label: "فريق العمل التنفيذي (JSON)", group: "about" },

  // Volunteer system
  { key: "volunteer_enabled", value: "true", label: "تفعيل نظام التطوع", group: "volunteer" },
  { key: "volunteer_page_title", value: "تطوّع معنا", label: "عنوان صفحة التطوع", group: "volunteer" },
  { key: "volunteer_page_intro", value: "كن جزءاً من رحلتنا نحو مجتمع أكثر أماناً ومرونة. نرحّب بالمتطوعين من مختلف التخصصات.", label: "مقدمة صفحة التطوع", group: "volunteer" },
  { key: "volunteer_benefits", value: "شهادة تطوع معتمدة|تطوير المهارات المهنية|الانضمام لشبكة خبراء متخصصة|المشاركة في فعاليات وورش العمل", label: "مزايا التطوع (مفصولة بـ |)", group: "volunteer" },
  { key: "volunteer_areas", value: "التدريب والتعليم|البحث والدراسات|التوعية المجتمعية|الإدارة والتنظيم|التقنية والرقمنة|الإعلام والتواصل", label: "مجالات التطوع (مفصولة بـ |)", group: "volunteer" },

  // Legal pages
  { key: "privacy_policy_content", value: "", label: "محتوى سياسة الخصوصية (HTML)", group: "legal" },
  { key: "privacy_policy_updated", value: "", label: "تاريخ آخر تحديث — سياسة الخصوصية", group: "legal" },
  { key: "terms_of_use_content", value: "", label: "محتوى شروط الاستخدام (HTML)", group: "legal" },
  { key: "terms_of_use_updated", value: "", label: "تاريخ آخر تحديث — شروط الاستخدام", group: "legal" },

  // Font & appearance extras
  { key: "font_family", value: "Alexandria", label: "نوع الخط الرئيسي", group: "appearance" },
  { key: "show_footer_credit", value: "true", label: "إظهار جملة المطور في الفوتر", group: "appearance" },

  // Advertising pixels
  { key: "pixel_meta", value: "", label: "Meta (Facebook) Pixel ID", group: "pixels" },
  { key: "pixel_tiktok", value: "", label: "TikTok Pixel ID", group: "pixels" },
  { key: "pixel_snapchat", value: "", label: "Snapchat Pixel ID", group: "pixels" },
  { key: "pixel_google_ads", value: "", label: "Google Ads Conversion ID", group: "pixels" },

  // SMTP (for contact reply emails)
  { key: "smtp_host", value: "", label: "SMTP Host", group: "smtp" },
  { key: "smtp_port", value: "587", label: "SMTP Port", group: "smtp" },
  { key: "smtp_user", value: "", label: "SMTP Username / Email", group: "smtp" },
  { key: "smtp_pass", value: "", label: "SMTP Password", group: "smtp" },
  { key: "smtp_from", value: "", label: "From Email Address", group: "smtp" },

  // Home page editable content
  { key: "home_hero_stat1_number", value: "+١٢٠", label: "شارة الهيرو - الرقم الأول", group: "home" },
  { key: "home_hero_stat1_label", value: "دورة تدريبية", label: "شارة الهيرو - النص الأول", group: "home" },
  { key: "home_hero_stat2_number", value: "+٤٥", label: "شارة الهيرو - الرقم الثاني", group: "home" },
  { key: "home_hero_stat2_label", value: "مشروع وطني", label: "شارة الهيرو - النص الثاني", group: "home" },
  { key: "home_stat1_label", value: "مستفيد من البرامج التوعوية", label: "تسمية الإحصاء الأول", group: "home" },
  { key: "home_stat2_label", value: "مشروع وطني منفذ", label: "تسمية الإحصاء الثاني", group: "home" },
  { key: "home_stat3_label", value: "دورة تدريبية متخصصة", label: "تسمية الإحصاء الثالث", group: "home" },
  { key: "home_programs_title", value: "برامجنا ومجالات عملنا", label: "عنوان قسم البرامج", group: "home" },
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
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  res.setHeader("Pragma", "no-cache");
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
