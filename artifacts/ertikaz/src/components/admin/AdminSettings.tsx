import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SETTINGS_QUERY_KEY } from "@/hooks/useSiteSettings";
import { useToast } from "@/hooks/use-toast";
import {
  Globe, Palette, Mail, MessageCircle,
  Search, BarChart3, Code, CreditCard,
  Globe2, Phone, MapPin, Clock,
  Twitter, Linkedin, Facebook, Youtube,
  Upload, CheckCircle2, AlertTriangle
} from "lucide-react";
import {
  AdminPageHeader, AdminCard, StitchTabs, StitchField, stitchInputCls
} from "./AdminLayout";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

type SettingsMap = Record<string, string>;

async function fetchSettings(): Promise<SettingsMap> {
  const r = await fetch(`${API_BASE}/settings`);
  const d = await r.json();
  return d.settings as SettingsMap;
}

async function saveSettings(updates: SettingsMap): Promise<void> {
  await fetch(`${API_BASE}/settings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
    body: JSON.stringify(updates),
  });
}

/* ─── Field component ────────────────────────────────────────────── */
function SF({ label, keyName, settings, onChange, type = "text", multiline = false, placeholder, dir }: {
  label: string; keyName: string; settings: SettingsMap;
  onChange: (k: string, v: string) => void;
  type?: string; multiline?: boolean; placeholder?: string; dir?: string;
}) {
  const autoDir = dir ?? (
    keyName.startsWith("color_") || keyName.includes("url") || keyName.includes("_id") ||
    keyName.includes("phone") || keyName.includes("number") || keyName.includes("key") ||
    keyName.includes("script") || keyName.includes("robots") ? "ltr" : "rtl"
  );
  return (
    <StitchField label={label}>
      {multiline ? (
        <textarea
          value={settings[keyName] || ""}
          onChange={e => onChange(keyName, e.target.value)}
          dir={autoDir}
          placeholder={placeholder}
          rows={4}
          className={stitchInputCls + " resize-none font-mono text-xs"}
        />
      ) : (
        <input
          type={type}
          value={settings[keyName] || ""}
          onChange={e => onChange(keyName, e.target.value)}
          dir={autoDir}
          placeholder={placeholder}
          className={stitchInputCls}
        />
      )}
    </StitchField>
  );
}

/* ─── Toggle row ─────────────────────────────────────────────────── */
function ToggleRow({ label, keyName, settings, onChange, description }: {
  label: string; keyName: string; settings: SettingsMap;
  onChange: (k: string, v: string) => void; description?: string;
}) {
  const checked = settings[keyName] === "true";
  return (
    <label className="flex items-start gap-3 cursor-pointer group">
      <div className="relative mt-0.5">
        <input
          type="checkbox"
          checked={checked}
          onChange={e => onChange(keyName, e.target.checked ? "true" : "false")}
          className="sr-only"
        />
        <div className={`w-11 h-6 rounded-full transition-colors ${checked ? "bg-[#C8973B]" : "bg-slate-200"}`}>
          <div className={`w-5 h-5 rounded-full bg-white shadow-sm m-0.5 transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
        </div>
      </div>
      <div>
        <p className="text-sm font-bold text-[#1B2B6B]">{label}</p>
        {description && <p className="text-xs text-slate-400 mt-0.5">{description}</p>}
      </div>
    </label>
  );
}

/* ─── Color field ────────────────────────────────────────────────── */
function ColorField({ label, keyName, settings, onChange, placeholder }: {
  label: string; keyName: string; settings: SettingsMap;
  onChange: (k: string, v: string) => void; placeholder?: string;
}) {
  return (
    <StitchField label={label}>
      <div className="flex gap-3 items-center">
        <input
          value={settings[keyName] || ""}
          onChange={e => onChange(keyName, e.target.value)}
          dir="ltr"
          placeholder={placeholder}
          className={stitchInputCls + " flex-1"}
        />
        <div
          className="w-11 h-11 rounded-xl border-2 border-white shadow-sm shrink-0"
          style={{ background: `hsl(${settings[keyName] || placeholder})` }}
        />
      </div>
    </StitchField>
  );
}

/* ─── Info banner ────────────────────────────────────────────────── */
function InfoBanner({ children, type = "info" }: { children: React.ReactNode; type?: "info" | "warning" | "success" }) {
  const styles = {
    info: "bg-blue-50 text-blue-800",
    warning: "bg-amber-50 text-amber-800",
    success: "bg-emerald-50 text-emerald-800",
  };
  const icons = {
    info: <Globe2 className="w-4 h-4 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />,
    success: <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />,
  };
  return (
    <div className={`flex gap-2.5 p-4 rounded-xl text-sm ${styles[type]}`}>
      {icons[type]}
      <span>{children}</span>
    </div>
  );
}

const TABS = [
  { value: "general", label: "الإعدادات العامة" },
  { value: "contact", label: "معلومات التواصل" },
  { value: "seo", label: "محركات البحث" },
  { value: "appearance", label: "المظهر" },
  { value: "whatsapp", label: "واتساب" },
  { value: "analytics", label: "التحليلات" },
  { value: "moyasar", label: "ميسر للدفع" },
  { value: "advanced", label: "متقدم" },
];

export default function AdminSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState<SettingsMap>({});
  const [activeTab, setActiveTab] = useState("general");

  useEffect(() => {
    fetchSettings().then(s => { setSettings(s); setLoading(false); });
  }, []);

  const update = (key: string, val: string) => {
    setSettings(prev => ({ ...prev, [key]: val }));
    setDirty(prev => ({ ...prev, [key]: val }));
  };

  const save = async () => {
    if (Object.keys(dirty).length === 0) return;
    setSaving(true);
    try {
      await saveSettings(dirty);
      setDirty({});
      await queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
      toast({ title: "✓  تم حفظ الإعدادات بنجاح" });
    } catch {
      toast({ title: "فشل الحفظ", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-2 border-[#C8973B] border-t-transparent animate-spin" />
      </div>
    );
  }

  const dirtyCount = Object.keys(dirty).length;

  return (
    <div>
      <div className="flex items-start justify-between mb-8">
        <AdminPageHeader
          title="إعدادات النظام"
          subtitle="تخصيص الهوية البصرية، محركات البحث، ومعلومات التواصل"
        />
        <button
          onClick={save}
          disabled={saving || dirtyCount === 0}
          className="flex items-center gap-2 px-6 py-3 bg-[#C8973B] hover:bg-[#b8872b] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-[#C8973B]/25 mt-1"
        >
          {saving ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <CheckCircle2 className="w-4 h-4" />
          )}
          {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
          {dirtyCount > 0 && !saving && (
            <span className="bg-white/20 text-xs rounded-full px-1.5 py-0.5">{dirtyCount}</span>
          )}
        </button>
      </div>

      <StitchTabs tabs={TABS} active={activeTab} onChange={setActiveTab} />

      {/* General */}
      {activeTab === "general" && (
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <AdminCard icon={<Globe className="w-5 h-5" />} title="المعلومات العامة">
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <SF label="اسم الموقع" keyName="site_name" settings={settings} onChange={update} />
                  <SF label="الشعار الفرعي" keyName="site_tagline" settings={settings} onChange={update} />
                </div>
                <SF label="وصف الموقع" keyName="site_description" settings={settings} onChange={update} multiline />
                <SF label="رقم التسجيل" keyName="registration_number" settings={settings} onChange={update} />
              </div>
            </AdminCard>

            <AdminCard icon={<Upload className="w-5 h-5" />} title="الشعار والهوية">
              <div className="space-y-5">
                <div className="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center py-10 bg-[#F2F3F6]/50 gap-3">
                  <div className="w-14 h-14 bg-slate-200 rounded-xl flex items-center justify-center">
                    <Upload className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-sm font-bold text-[#1B2B6B]">تحميل شعار الموقع</p>
                  <p className="text-xs text-slate-400">PNG, SVG — حتى 2MB</p>
                  <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-[#1B2B6B] hover:bg-slate-50 transition-colors shadow-sm">
                    اختيار ملف
                  </button>
                </div>
                <SF label="رابط الشعار البديل" keyName="logo_url" settings={settings} onChange={update} placeholder="https://..." />
                <SF label="رابط الأيقونة (Favicon)" keyName="favicon_url" settings={settings} onChange={update} placeholder="https://..." />
              </div>
            </AdminCard>
          </div>

          <div className="col-span-12 lg:col-span-4 space-y-6">
            <AdminCard title="معاينة الشعار الحالي">
              <div className="flex flex-col items-center gap-4 py-4">
                <img src="/logo.png" alt="الشعار" className="h-20 object-contain" />
                <p className="text-xs text-slate-400">logo.png</p>
              </div>
            </AdminCard>
            <AdminCard title="حالة الإعدادات">
              <div className="space-y-3">
                {[
                  { key: "site_name", label: "اسم الموقع" },
                  { key: "contact_email", label: "البريد الإلكتروني" },
                  { key: "moyasar_publishable_key", label: "مفتاح ميسر" },
                  { key: "google_analytics_id", label: "Google Analytics" },
                ].map(item => (
                  <div key={item.key} className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">{item.label}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${settings[item.key] ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
                      {settings[item.key] ? "مُعدَّل" : "غير مُعدَّل"}
                    </span>
                  </div>
                ))}
              </div>
            </AdminCard>
          </div>
        </div>
      )}

      {/* Contact */}
      {activeTab === "contact" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<Phone className="w-5 h-5" />} title="بيانات التواصل">
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SF label="رقم الهاتف" keyName="contact_phone" settings={settings} onChange={update} placeholder="+966 11 000 0000" />
                <SF label="البريد الإلكتروني" keyName="contact_email" settings={settings} onChange={update} placeholder="info@ertikaz.org.sa" />
              </div>
              <SF label="العنوان" keyName="contact_address" settings={settings} onChange={update} placeholder="الرياض، المملكة العربية السعودية" />
              <SF label="ساعات العمل" keyName="working_hours" settings={settings} onChange={update} placeholder="الأحد – الخميس: ٨ص – ٥م" />
            </div>
          </AdminCard>

          <AdminCard icon={<Globe2 className="w-5 h-5" />} title="وسائل التواصل الاجتماعي">
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <SF label="تويتر / X" keyName="social_twitter" settings={settings} onChange={update} placeholder="https://x.com/ertikaz" />
                <SF label="لينكدإن" keyName="social_linkedin" settings={settings} onChange={update} placeholder="https://linkedin.com/..." />
                <SF label="فيسبوك" keyName="social_facebook" settings={settings} onChange={update} placeholder="https://facebook.com/..." />
                <SF label="يوتيوب" keyName="social_youtube" settings={settings} onChange={update} placeholder="https://youtube.com/..." />
                <SF label="تيك توك" keyName="social_tiktok" settings={settings} onChange={update} placeholder="https://tiktok.com/@..." />
                <SF label="سناب شات" keyName="social_snapchat" settings={settings} onChange={update} placeholder="https://snapchat.com/..." />
              </div>
            </div>
          </AdminCard>
        </div>
      )}

      {/* SEO */}
      {activeTab === "seo" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<Search className="w-5 h-5" />} title="تحسين محركات البحث">
            <div className="space-y-5">
              <SF label="قالب عنوان الصفحة" keyName="seo_title_template" settings={settings} onChange={update} placeholder="%s | ارتكاز للمخاطر والأزمات" />
              <SF label="صورة المشاركة الافتراضية (OG Image)" keyName="seo_og_image" settings={settings} onChange={update} placeholder="https://..." />
              <ToggleRow
                label="تفعيل خريطة الموقع (sitemap.xml)"
                keyName="sitemap_enabled"
                settings={settings}
                onChange={update}
                description="يتم إنشاء sitemap.xml تلقائياً لمحركات البحث"
              />
              <StitchField label="ملف robots.txt">
                <textarea
                  value={settings["robots_txt"] || ""}
                  onChange={e => update("robots_txt", e.target.value)}
                  dir="ltr"
                  rows={5}
                  className={stitchInputCls + " resize-none font-mono text-xs"}
                  placeholder={"User-agent: *\nAllow: /\nSitemap: https://ertikaz.org.sa/sitemap.xml"}
                />
              </StitchField>
            </div>
          </AdminCard>
        </div>
      )}

      {/* Appearance */}
      {activeTab === "appearance" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<Palette className="w-5 h-5" />} title="لوحة الألوان">
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <ColorField label="اللون الرئيسي (HSL)" keyName="color_primary" settings={settings} onChange={update} placeholder="228 57% 22%" />
                <ColorField label="اللون الذهبي / الثانوي (HSL)" keyName="color_accent" settings={settings} onChange={update} placeholder="37 66% 47%" />
              </div>
            </div>
          </AdminCard>

          <AdminCard icon={<Code className="w-5 h-5" />} title="CSS مخصص">
            <StitchField label="كود CSS مخصص">
              <textarea
                value={settings["custom_css"] || ""}
                onChange={e => update("custom_css", e.target.value)}
                dir="ltr"
                rows={10}
                className={stitchInputCls + " resize-none font-mono text-xs"}
                placeholder={"/* أضف أنماط CSS مخصصة هنا */\n.hero { background: linear-gradient(...); }"}
              />
            </StitchField>
          </AdminCard>
        </div>
      )}

      {/* WhatsApp */}
      {activeTab === "whatsapp" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<MessageCircle className="w-5 h-5" />} title="زر واتساب العائم">
            <div className="space-y-5">
              <ToggleRow
                label="تفعيل زر واتساب العائم"
                keyName="whatsapp_enabled"
                settings={settings}
                onChange={update}
                description="يظهر زر واتساب في أسفل يسار الصفحة لجميع الزوار"
              />
              <SF label="رقم واتساب (بدون + أو صفر)" keyName="whatsapp_number" settings={settings} onChange={update} placeholder="966500000000" />
              <SF label="الرسالة الافتراضية" keyName="whatsapp_message" settings={settings} onChange={update} placeholder="مرحباً، أريد الاستفسار عن..." />
              {settings["whatsapp_number"] && (
                <InfoBanner type="success">
                  <span>
                    رابط واتساب:{" "}
                    <span className="font-mono text-xs" dir="ltr">
                      https://wa.me/{settings["whatsapp_number"]}
                    </span>
                  </span>
                </InfoBanner>
              )}
            </div>
          </AdminCard>
        </div>
      )}

      {/* Analytics */}
      {activeTab === "analytics" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<BarChart3 className="w-5 h-5" />} title="التحليلات والتكاملات">
            <div className="space-y-5">
              <InfoBanner type="info">
                أضف معرفاتك من Google لتفعيل التتبع والتحليلات تلقائياً على الموقع.
              </InfoBanner>
              <SF label="Google Analytics 4 ID" keyName="google_analytics_id" settings={settings} onChange={update} placeholder="G-XXXXXXXXXX" />
              <SF label="Google Tag Manager ID" keyName="google_tag_manager_id" settings={settings} onChange={update} placeholder="GTM-XXXXXXX" />
              <SF label="Google Site Verification" keyName="google_site_verification" settings={settings} onChange={update} placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" />
              <SF label="Google Search Console URL" keyName="google_search_console" settings={settings} onChange={update} placeholder="https://search.google.com/..." />
            </div>
          </AdminCard>
        </div>
      )}

      {/* Moyasar */}
      {activeTab === "moyasar" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<CreditCard className="w-5 h-5" />} title="بوابة ميسر للدفع الإلكتروني">
            <div className="space-y-5">
              <InfoBanner type="warning">
                أضف مفاتيح API من لوحة تحكم{" "}
                <a href="https://dashboard.moyasar.com" target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                  moyasar.com
                </a>{" "}
                لتفعيل نظام التبرع. استخدم مفاتيح الاختبار أولاً.
              </InfoBanner>

              <ToggleRow
                label="وضع الاختبار (Test Mode)"
                keyName="moyasar_test_mode"
                settings={settings}
                onChange={update}
                description="استخدم pk_test / sk_test — لا تتم تحويلات حقيقية"
              />

              <div className="grid grid-cols-1 gap-5">
                <SF label="المفتاح العام (Publishable Key)" keyName="moyasar_publishable_key" settings={settings} onChange={update} placeholder="pk_test_xxxxxxxxxxxxxxxx" />
                <SF label="المفتاح السري (Secret Key)" keyName="moyasar_secret_key" settings={settings} onChange={update} type="password" placeholder="sk_test_xxxxxxxxxxxxxxxx" />
              </div>

              <div className="grid grid-cols-2 gap-5">
                <SF label="المبلغ الافتراضي (ريال)" keyName="moyasar_default_amount" settings={settings} onChange={update} type="number" placeholder="100" />
                <SF label="العملة" keyName="moyasar_currency" settings={settings} onChange={update} placeholder="SAR" />
              </div>

              <AdminCard title="طرق الدفع الإضافية" className="!shadow-none !bg-[#F2F3F6] !p-5">
                <div className="space-y-4">
                  <ToggleRow label="Apple Pay" keyName="moyasar_apple_pay" settings={settings} onChange={update} description="يتطلب تحقق نطاق HTTPS" />
                  <ToggleRow label="STC Pay" keyName="moyasar_stc_pay" settings={settings} onChange={update} />
                </div>
              </AdminCard>

              {settings["moyasar_publishable_key"] && (
                <InfoBanner type="success">✓ مفتاح API مُعدَّل — بوابة الدفع جاهزة للاستخدام</InfoBanner>
              )}
            </div>
          </AdminCard>
        </div>
      )}

      {/* Advanced */}
      {activeTab === "advanced" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<Code className="w-5 h-5" />} title="إعدادات متقدمة">
            <div className="space-y-5">
              <StitchField label="كودات رأس الصفحة (head scripts)">
                <textarea
                  value={settings["header_scripts"] || ""}
                  onChange={e => update("header_scripts", e.target.value)}
                  dir="ltr"
                  rows={5}
                  className={stitchInputCls + " resize-none font-mono text-xs"}
                  placeholder={"<!-- Google Tag Manager -->\n<script>...</script>"}
                />
              </StitchField>
              <StitchField label="كودات ذيل الصفحة (footer scripts)">
                <textarea
                  value={settings["footer_scripts"] || ""}
                  onChange={e => update("footer_scripts", e.target.value)}
                  dir="ltr"
                  rows={5}
                  className={stitchInputCls + " resize-none font-mono text-xs"}
                  placeholder={"<!-- footer scripts -->"}
                />
              </StitchField>

              <div className="p-4 bg-amber-50 rounded-xl">
                <ToggleRow
                  label="وضع الصيانة"
                  keyName="maintenance_mode"
                  settings={settings}
                  onChange={update}
                  description="سيظهر للزوار رسالة صيانة بدلاً من الموقع"
                />
              </div>
            </div>
          </AdminCard>
        </div>
      )}
    </div>
  );
}
