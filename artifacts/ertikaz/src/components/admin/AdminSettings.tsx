import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SETTINGS_QUERY_KEY } from "@/hooks/useSiteSettings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Settings, Palette, Globe, Mail, BarChart3, Search, Code, MessageCircle, CreditCard } from "lucide-react";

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

function SettingField({ label, keyName, settings, onChange, type = "text", multiline = false, placeholder }: {
  label: string;
  keyName: string;
  settings: SettingsMap;
  onChange: (key: string, val: string) => void;
  type?: string;
  multiline?: boolean;
  placeholder?: string;
}) {
  const isLtr = keyName.startsWith("color_") || keyName.includes("url") || keyName.includes("id") || keyName.includes("phone") || keyName.includes("number");
  return (
    <div className="space-y-1">
      <Label className="text-sm font-medium">{label}</Label>
      {multiline ? (
        <Textarea
          value={settings[keyName] || ""}
          onChange={e => onChange(keyName, e.target.value)}
          className="font-mono text-xs"
          rows={4}
          dir="ltr"
          placeholder={placeholder}
        />
      ) : (
        <Input
          type={type}
          value={settings[keyName] || ""}
          onChange={e => onChange(keyName, e.target.value)}
          dir={isLtr ? "ltr" : "rtl"}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

export default function AdminSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<SettingsMap>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState<SettingsMap>({});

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
      toast({ title: "تم الحفظ بنجاح ✓" });
    } catch {
      toast({ title: "فشل الحفظ", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">جاري التحميل...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Settings size={20} /> إعدادات الموقع
        </h2>
        <Button onClick={save} disabled={saving || Object.keys(dirty).length === 0}>
          {saving ? "جاري الحفظ..." : "حفظ التغييرات"}
          {Object.keys(dirty).length > 0 && !saving && (
            <span className="mr-2 bg-white/20 text-xs rounded-full px-1.5">{Object.keys(dirty).length}</span>
          )}
        </Button>
      </div>

      <Tabs defaultValue="general" dir="rtl">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="general"><Globe size={14} className="ml-1" /> عام</TabsTrigger>
          <TabsTrigger value="appearance"><Palette size={14} className="ml-1" /> المظهر</TabsTrigger>
          <TabsTrigger value="contact"><Mail size={14} className="ml-1" /> التواصل</TabsTrigger>
          <TabsTrigger value="whatsapp"><MessageCircle size={14} className="ml-1" /> واتساب</TabsTrigger>
          <TabsTrigger value="seo"><Search size={14} className="ml-1" /> SEO</TabsTrigger>
          <TabsTrigger value="analytics"><BarChart3 size={14} className="ml-1" /> تحليلات</TabsTrigger>
          <TabsTrigger value="moyasar"><CreditCard size={14} className="ml-1" /> ميسر</TabsTrigger>
          <TabsTrigger value="advanced"><Code size={14} className="ml-1" /> متقدم</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader><CardTitle>المعلومات العامة</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <SettingField label="اسم الموقع" keyName="site_name" settings={settings} onChange={update} />
              <SettingField label="الشعار الفرعي" keyName="site_tagline" settings={settings} onChange={update} />
              <SettingField label="وصف الموقع" keyName="site_description" settings={settings} onChange={update} multiline />
              <SettingField label="رقم التسجيل" keyName="registration_number" settings={settings} onChange={update} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card>
            <CardHeader><CardTitle>المظهر والألوان</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>اللون الرئيسي (HSL)</Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      value={settings["color_primary"] || ""}
                      onChange={e => update("color_primary", e.target.value)}
                      dir="ltr"
                      placeholder="228 57% 22%"
                    />
                    <div
                      className="w-8 h-8 rounded border flex-shrink-0"
                      style={{ background: `hsl(${settings["color_primary"] || "228 57% 22%"})` }}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label>اللون الثانوي / الذهبي (HSL)</Label>
                  <div className="flex gap-2 items-center">
                    <Input
                      value={settings["color_accent"] || ""}
                      onChange={e => update("color_accent", e.target.value)}
                      dir="ltr"
                      placeholder="37 66% 47%"
                    />
                    <div
                      className="w-8 h-8 rounded border flex-shrink-0"
                      style={{ background: `hsl(${settings["color_accent"] || "37 66% 47%"})` }}
                    />
                  </div>
                </div>
              </div>
              <SettingField label="رابط الشعار" keyName="logo_url" settings={settings} onChange={update} />
              <SettingField label="رابط الأيقونة (Favicon)" keyName="favicon_url" settings={settings} onChange={update} />
              <div className="space-y-1">
                <Label>CSS مخصص</Label>
                <Textarea
                  value={settings["custom_css"] || ""}
                  onChange={e => update("custom_css", e.target.value)}
                  className="font-mono text-xs"
                  rows={8}
                  dir="ltr"
                  placeholder="/* أضف CSS مخصص هنا */"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact">
          <Card>
            <CardHeader><CardTitle>معلومات التواصل</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <SettingField label="رقم الهاتف" keyName="contact_phone" settings={settings} onChange={update} />
              <SettingField label="البريد الإلكتروني" keyName="contact_email" settings={settings} onChange={update} />
              <SettingField label="العنوان" keyName="contact_address" settings={settings} onChange={update} />
              <SettingField label="ساعات العمل" keyName="working_hours" settings={settings} onChange={update} placeholder="الأحد – الخميس: ٨ص – ٥م" />
              <div className="pt-4 border-t">
                <h3 className="font-semibold mb-3">وسائل التواصل الاجتماعي</h3>
                <div className="space-y-3">
                  <SettingField label="تويتر / X" keyName="social_twitter" settings={settings} onChange={update} />
                  <SettingField label="لينكدإن" keyName="social_linkedin" settings={settings} onChange={update} />
                  <SettingField label="فيسبوك" keyName="social_facebook" settings={settings} onChange={update} />
                  <SettingField label="يوتيوب" keyName="social_youtube" settings={settings} onChange={update} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="whatsapp">
          <Card>
            <CardHeader><CardTitle>زر واتساب</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="whatsapp-enabled"
                  checked={settings["whatsapp_enabled"] === "true"}
                  onChange={e => update("whatsapp_enabled", e.target.checked ? "true" : "false")}
                  className="w-4 h-4"
                />
                <Label htmlFor="whatsapp-enabled">تفعيل زر واتساب العائم</Label>
              </div>
              <SettingField label="رقم واتساب (بدون +)" keyName="whatsapp_number" settings={settings} onChange={update} />
              <SettingField label="الرسالة الافتراضية" keyName="whatsapp_message" settings={settings} onChange={update} />
              {settings["whatsapp_number"] && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                  <p className="font-medium text-green-800">رابط واتساب:</p>
                  <p className="text-green-700 font-mono text-xs mt-1 break-all" dir="ltr">
                    https://wa.me/{settings["whatsapp_number"]}?text={encodeURIComponent(settings["whatsapp_message"] || "")}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="seo">
          <Card>
            <CardHeader><CardTitle>تحسين محركات البحث (SEO)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <SettingField label="قالب عنوان الصفحة" keyName="seo_title_template" settings={settings} onChange={update} />
              <SettingField label="صورة المشاركة الافتراضية (OG Image)" keyName="seo_og_image" settings={settings} onChange={update} />
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="sitemap-enabled"
                  checked={settings["sitemap_enabled"] !== "false"}
                  onChange={e => update("sitemap_enabled", e.target.checked ? "true" : "false")}
                  className="w-4 h-4"
                />
                <Label htmlFor="sitemap-enabled">تفعيل خريطة الموقع (sitemap.xml)</Label>
              </div>
              <div className="space-y-1">
                <Label>ملف robots.txt</Label>
                <Textarea
                  value={settings["robots_txt"] || ""}
                  onChange={e => update("robots_txt", e.target.value)}
                  className="font-mono text-xs"
                  rows={5}
                  dir="ltr"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader><CardTitle>التكاملات والتحليلات</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                أضف معرفاتك من Google لتفعيل التتبع والتحليلات تلقائياً على الموقع.
              </div>
              <SettingField label="Google Analytics 4 ID (مثل: G-XXXXXXXXXX)" keyName="google_analytics_id" settings={settings} onChange={update} />
              <SettingField label="Google Tag Manager ID (مثل: GTM-XXXXXXX)" keyName="google_tag_manager_id" settings={settings} onChange={update} />
              <SettingField label="Google Site Verification (رمز التحقق)" keyName="google_site_verification" settings={settings} onChange={update} />
              <SettingField label="Google Search Console URL" keyName="google_search_console" settings={settings} onChange={update} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="moyasar">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard size={16} />
                إعدادات بوابة ميسر للدفع الإلكتروني
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800">
                أضف مفاتيح API الخاصة بك من لوحة تحكم{" "}
                <a href="https://dashboard.moyasar.com" target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                  moyasar.com
                </a>{" "}
                لتفعيل نظام التبرع. استخدم مفاتيح الاختبار أولاً للتجربة.
              </div>

              {/* Test Mode */}
              <div className="flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <input
                  type="checkbox"
                  id="moyasar-test"
                  checked={settings["moyasar_test_mode"] === "true"}
                  onChange={e => update("moyasar_test_mode", e.target.checked ? "true" : "false")}
                  className="w-4 h-4"
                />
                <Label htmlFor="moyasar-test" className="text-blue-800 font-medium">
                  وضع الاختبار (Test Mode) — استخدم pk_test / sk_test
                </Label>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1">
                  <Label>المفتاح العام (Publishable Key)</Label>
                  <Input
                    value={settings["moyasar_publishable_key"] || ""}
                    onChange={e => update("moyasar_publishable_key", e.target.value)}
                    dir="ltr"
                    placeholder="pk_test_xxxxxxxxxxxxxxxx"
                    className="font-mono text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label>المفتاح السري (Secret Key)</Label>
                  <Input
                    type="password"
                    value={settings["moyasar_secret_key"] || ""}
                    onChange={e => update("moyasar_secret_key", e.target.value)}
                    dir="ltr"
                    placeholder="sk_test_xxxxxxxxxxxxxxxx"
                    className="font-mono text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>المبلغ الافتراضي للتبرع (ريال)</Label>
                  <Input
                    type="number"
                    min={1}
                    value={settings["moyasar_default_amount"] || "100"}
                    onChange={e => update("moyasar_default_amount", e.target.value)}
                    dir="ltr"
                  />
                </div>
                <div className="space-y-1">
                  <Label>العملة</Label>
                  <Input
                    value={settings["moyasar_currency"] || "SAR"}
                    onChange={e => update("moyasar_currency", e.target.value)}
                    dir="ltr"
                    placeholder="SAR"
                  />
                </div>
              </div>

              {/* Payment Methods */}
              <div className="border rounded-lg p-4 space-y-3">
                <h4 className="font-semibold text-sm">طرق الدفع الإضافية</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="apple-pay"
                      checked={settings["moyasar_apple_pay"] === "true"}
                      onChange={e => update("moyasar_apple_pay", e.target.checked ? "true" : "false")}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="apple-pay"> Apple Pay (يتطلب تحقق نطاق HTTPS)</Label>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="stc-pay"
                      checked={settings["moyasar_stc_pay"] === "true"}
                      onChange={e => update("moyasar_stc_pay", e.target.checked ? "true" : "false")}
                      className="w-4 h-4"
                    />
                    <Label htmlFor="stc-pay">STC Pay</Label>
                  </div>
                </div>
              </div>

              {settings["moyasar_publishable_key"] && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">
                  ✓ مفتاح API مُعدَّل — بوابة الدفع جاهزة للاستخدام
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced">
          <Card>
            <CardHeader><CardTitle>إعدادات متقدمة</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <Label>كودات رأس الصفحة (head scripts)</Label>
                <Textarea
                  value={settings["header_scripts"] || ""}
                  onChange={e => update("header_scripts", e.target.value)}
                  className="font-mono text-xs"
                  rows={5}
                  dir="ltr"
                  placeholder="<!-- أضف كودات HTML/JS هنا -->"
                />
              </div>
              <div className="space-y-1">
                <Label>كودات ذيل الصفحة (footer scripts)</Label>
                <Textarea
                  value={settings["footer_scripts"] || ""}
                  onChange={e => update("footer_scripts", e.target.value)}
                  className="font-mono text-xs"
                  rows={5}
                  dir="ltr"
                  placeholder="<!-- أضف كودات HTML/JS هنا -->"
                />
              </div>
              <div className="flex items-center gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <input
                  type="checkbox"
                  id="maintenance"
                  checked={settings["maintenance_mode"] === "true"}
                  onChange={e => update("maintenance_mode", e.target.checked ? "true" : "false")}
                  className="w-4 h-4"
                />
                <Label htmlFor="maintenance" className="text-yellow-800">
                  وضع الصيانة (سيظهر للزوار رسالة صيانة)
                </Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
