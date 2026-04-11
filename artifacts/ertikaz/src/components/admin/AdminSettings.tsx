import { useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SETTINGS_QUERY_KEY } from "@/hooks/useSiteSettings";
import { useToast } from "@/hooks/use-toast";
import {
  Globe, Palette, Mail, MessageCircle,
  Search, BarChart3, Code, CreditCard,
  Globe2, Phone, Clock,
  Twitter, Linkedin, Facebook, Youtube,
  Upload, CheckCircle2, AlertTriangle, Shield, FileText, ExternalLink,
  Type, Megaphone, Home, Server, Users, Plus, Pencil, Trash2, X, Sparkles
} from "lucide-react";
import RichEditor from "./RichEditor";
import ImageUpload from "./ImageUpload";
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

/* ─── Working Hours Editor ───────────────────────────────────────── */
const DAYS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const DEFAULT_SCHEDULE = DAYS_AR.map((day, i) => ({
  day,
  open: i < 5,
  from: i < 5 ? "08:00" : "",
  to: i < 5 ? "17:00" : "",
}));

type DaySchedule = { day: string; open: boolean; from: string; to: string };

function WorkingHoursEditor({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const schedule: DaySchedule[] = (() => {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed) && parsed.length === 7) return parsed;
    } catch {}
    return DEFAULT_SCHEDULE;
  })();

  const updateDay = (idx: number, field: keyof DaySchedule, val: string | boolean) => {
    const updated = schedule.map((d, i) =>
      i === idx
        ? { ...d, [field]: val, ...(field === "open" && !val ? { from: "", to: "" } : {}) }
        : d
    );
    onChange(JSON.stringify(updated));
  };

  const timeCls = "border border-gray-200 rounded-lg px-2 py-1.5 text-sm w-28 focus:outline-none focus:ring-2 focus:ring-[#1B2B6B]/20 disabled:opacity-35 disabled:cursor-not-allowed bg-white";

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[420px]">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-right pb-3 font-semibold text-gray-500 text-xs uppercase tracking-wide w-28">اليوم</th>
            <th className="text-center pb-3 font-semibold text-gray-500 text-xs uppercase tracking-wide w-24">الحالة</th>
            <th className="text-center pb-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">من</th>
            <th className="text-center pb-3 font-semibold text-gray-500 text-xs uppercase tracking-wide">إلى</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {schedule.map((d, i) => (
            <tr key={d.day} className={`transition-opacity ${d.open ? "" : "opacity-50"}`}>
              <td className="py-3 font-medium text-[#1B2B6B] text-sm">{d.day}</td>
              <td className="py-3 text-center">
                <button
                  type="button"
                  onClick={() => updateDay(i, "open", !d.open)}
                  className={`inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-full font-semibold transition-all ${
                    d.open
                      ? "bg-green-100 text-green-700 hover:bg-green-200"
                      : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                  }`}
                >
                  {d.open ? "مفتوح" : "مغلق"}
                </button>
              </td>
              <td className="py-3 px-2">
                <input
                  type="time"
                  value={d.from}
                  disabled={!d.open}
                  onChange={e => updateDay(i, "from", e.target.value)}
                  className={timeCls}
                  dir="ltr"
                />
              </td>
              <td className="py-3 px-2">
                <input
                  type="time"
                  value={d.to}
                  disabled={!d.open}
                  onChange={e => updateDay(i, "to", e.target.value)}
                  className={timeCls}
                  dir="ltr"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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

/* ─── HSL / Hex conversion helpers ──────────────────────────────── */
function hslToHex(hsl: string): string {
  const parts = hsl.match(/(\d+\.?\d*)\s+(\d+\.?\d*)%\s+(\d+\.?\d*)%/);
  if (!parts) return "#1B2B6B";
  let h = parseFloat(parts[1]) / 360;
  const s = parseFloat(parts[2]) / 100;
  const l = parseFloat(parts[3]) / 100;
  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1; if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  const toHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToHsl(hex: string): string {
  if (hex.length < 7) return hex;
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let hue = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: hue = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: hue = ((b - r) / d + 2) / 6; break;
      case b: hue = ((r - g) / d + 4) / 6; break;
    }
  }
  return `${Math.round(hue * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/* ─── Color field with picker ────────────────────────────────────── */
function ColorField({ label, keyName, settings, onChange, placeholder }: {
  label: string; keyName: string; settings: SettingsMap;
  onChange: (k: string, v: string) => void; placeholder?: string;
}) {
  const hsl = settings[keyName] || placeholder || "228 57% 22%";
  const hexVal = hslToHex(hsl);
  return (
    <StitchField label={label}>
      <div className="flex gap-3 items-center">
        <input
          value={settings[keyName] || ""}
          onChange={e => onChange(keyName, e.target.value)}
          dir="ltr"
          placeholder={placeholder}
          className={stitchInputCls + " flex-1 font-mono text-sm"}
        />
        <label className="relative cursor-pointer shrink-0" title="اختر لوناً">
          <div
            className="w-11 h-11 rounded-xl border-2 border-white shadow-md hover:scale-105 transition-transform ring-1 ring-black/10"
            style={{ background: `hsl(${hsl})` }}
          />
          <input
            type="color"
            value={hexVal}
            onChange={e => onChange(keyName, hexToHsl(e.target.value))}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          />
        </label>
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

/* ─── Board Members Editor ────────────────────────────────────────── */
interface BoardMember {
  id?: string;
  name: string;
  title: string;
  image?: string;
}

function BoardMembersEditor({ keyName, settings, onChange }: {
  keyName: string; settings: SettingsMap; onChange: (k: string, v: string) => void;
}) {
  const [members, setMembers] = useState<BoardMember[]>(() => {
    try { return JSON.parse(settings[keyName] || "[]"); } catch { return []; }
  });
  const [form, setForm] = useState<BoardMember | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [uploading, setUploading] = useState(false);

  const commit = (list: BoardMember[]) => {
    setMembers(list);
    onChange(keyName, JSON.stringify(list));
  };

  const handleAdd = () => { setForm({ name: "", title: "", image: "" }); setIsNew(true); };
  const handleEdit = (m: BoardMember) => { setForm({ ...m }); setIsNew(false); };
  const handleDelete = (id: string) => commit(members.filter(m => m.id !== id));

  const handleSave = () => {
    if (!form || !form.name.trim()) return;
    if (isNew) commit([...members, { ...form, id: Date.now().toString() }]);
    else commit(members.map(m => m.id === form.id ? form : m));
    setForm(null);
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const r = await fetch(`${API_BASE}/storage/uploads/direct`, {
        method: "POST",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
          "X-File-Name": file.name,
          "Authorization": `Bearer ${ADMIN_TOKEN}`,
        },
        body: arrayBuffer,
      });
      if (!r.ok) throw new Error("Upload failed");
      const { objectPath } = await r.json();
      const servedUrl = `${API_BASE}/storage${objectPath}`;
      setForm(prev => prev ? { ...prev, image: servedUrl } : null);
    } catch {
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      {members.length === 0 && (
        <div className="text-center py-8 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-xl">
          لم يتم إضافة أعضاء بعد — اضغط على "إضافة عضو"
        </div>
      )}
      {members.map(member => (
        <div key={member.id} className="flex items-center gap-3 p-3 bg-[#F2F3F6] rounded-xl border border-white">
          <div className="w-12 h-12 rounded-full bg-[#1B2B6B]/10 flex items-center justify-center overflow-hidden shrink-0 border-2 border-white shadow">
            {member.image ? (
              <img src={member.image} alt={member.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-[#1B2B6B] text-lg font-black">{member.name[0]}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-black text-sm text-[#1B2B6B] truncate">{member.name}</p>
            <p className="text-xs text-slate-500 truncate">{member.title}</p>
          </div>
          <button onClick={() => handleEdit(member)} className="p-1.5 text-[#C8973B] hover:bg-[#C8973B]/10 rounded-lg transition-colors">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => member.id && handleDelete(member.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}

      <button
        onClick={handleAdd}
        className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-[#C8973B]/40 text-[#C8973B] rounded-xl text-sm font-bold hover:border-[#C8973B] hover:bg-[#C8973B]/5 transition-all w-full"
      >
        <Plus className="w-4 h-4" /> إضافة عضو
      </button>

      {form && (
        <div className="p-5 bg-[#EEF1FB] rounded-2xl border border-[#1B2B6B]/10 space-y-4">
          <div className="flex items-center justify-between">
            <p className="font-black text-sm text-[#1B2B6B]">{isNew ? "إضافة عضو جديد" : "تعديل بيانات العضو"}</p>
            <button onClick={() => setForm(null)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-white border-2 border-[#C8973B]/30 flex items-center justify-center shrink-0 shadow">
              {form.image ? (
                <img src={form.image} alt="preview" className="w-full h-full object-cover" />
              ) : (
                <Users className="w-7 h-7 text-slate-300" />
              )}
            </div>
            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <span className="px-3 py-1.5 bg-white border border-[#1B2B6B]/20 rounded-lg text-xs font-bold text-[#1B2B6B] hover:bg-slate-50 transition-colors shadow-sm">
                  <Upload className="w-3.5 h-3.5 inline ml-1" />
                  {uploading ? "جاري الرفع..." : "رفع صورة"}
                </span>
                <input type="file" accept="image/*" className="sr-only" disabled={uploading}
                  onChange={e => e.target.files?.[0] && handleImageUpload(e.target.files[0])} />
              </label>
              <p className="text-[11px] text-slate-400 mt-1">أو</p>
              <input
                value={form.image || ""}
                onChange={e => setForm({ ...form, image: e.target.value })}
                placeholder="رابط الصورة https://..."
                dir="ltr"
                className={stitchInputCls + " text-xs mt-1"}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="الاسم الكامل *" dir="rtl" className={stitchInputCls} />
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="المنصب / الدور" dir="rtl" className={stitchInputCls} />
          </div>

          <div className="flex gap-2">
            <button onClick={handleSave}
              className="flex-1 py-2.5 bg-[#C8973B] text-white text-sm font-bold rounded-xl hover:bg-[#b8832a] transition-colors">
              حفظ العضو
            </button>
            <button onClick={() => setForm(null)}
              className="px-5 py-2.5 bg-white text-slate-500 text-sm font-bold rounded-xl hover:bg-slate-50 transition-colors border border-slate-200">
              إلغاء
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const GOOGLE_FONTS_ARABIC = [
  "Alexandria",
  "Almarai",
  "Cairo",
  "Tajawal",
  "IBM Plex Sans Arabic",
  "Noto Kufi Arabic",
  "Changa",
  "El Messiri",
  "Reem Kufi",
  "Lateef",
];

const TABS = [
  { value: "general", label: "الإعدادات العامة" },
  { value: "about", label: "عن الجمعية" },
  { value: "home", label: "الصفحة الرئيسية" },
  { value: "contact", label: "معلومات التواصل" },
  { value: "appearance", label: "المظهر والخطوط" },
  { value: "whatsapp", label: "واتساب" },
  { value: "analytics", label: "التحليلات" },
  { value: "pixels", label: "بكسلات الإعلانات" },
  { value: "smtp", label: "إعدادات البريد" },
  { value: "seo", label: "محركات البحث" },
  { value: "moyasar", label: "ميسر للدفع" },
  { value: "ai", label: "الذكاء الاصطناعي" },
  { value: "legal", label: "الصفحات القانونية" },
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
                <SF label="الاسم الرسمي الكامل للجمعية" keyName="org_name" settings={settings} onChange={update} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <SF label="اسم الموقع المختصر" keyName="site_name" settings={settings} onChange={update} />
                  <SF label="الشعار الفرعي" keyName="site_tagline" settings={settings} onChange={update} />
                </div>
                <SF label="وصف الموقع" keyName="site_description" settings={settings} onChange={update} multiline />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <SF label="رقم تسجيل الجمعية" keyName="registration_number" settings={settings} onChange={update} />
                </div>

                {/* Donation license */}
                <div className="pt-4 border-t border-slate-100">
                  <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">ترخيص جمع التبرعات</p>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          className="sr-only peer"
                          checked={settings["donation_license_show"] !== "false"}
                          onChange={e => update("donation_license_show", e.target.checked ? "true" : "false")}
                        />
                        <div className="w-10 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:right-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1B2B6B]" />
                      </label>
                      <span className="text-sm font-semibold text-slate-700">إظهار ترخيص جمع التبرعات في الفوتر</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <SF label="رقم الترخيص" keyName="donation_license_number" settings={settings} onChange={update}
                        placeholder="مثال: 1234567" />
                      <SF label="رابط استعراض الترخيص بالمركز الوطني" keyName="donation_license_verify_url" settings={settings} onChange={update}
                        placeholder="https://ncnco.org.sa/..." />
                    </div>
                    {settings["donation_license_number"] && (
                      <div className="flex items-start gap-4 p-4 bg-[#faf9fe] border border-slate-200 rounded-lg">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(settings["donation_license_verify_url"] || "https://ncnco.org.sa")}&margin=4`}
                          alt="QR ترخيص جمع التبرعات"
                          className="w-20 h-20 shrink-0"
                          style={{ borderRadius: "0.25rem", border: "1px solid #e2e1e9" }}
                        />
                        <div className="flex-1 text-sm space-y-1">
                          <p className="font-bold text-[#1B2B6B]">معاينة شارة الترخيص</p>
                          <p className="text-slate-500 text-xs">رقم الترخيص: <span className="font-bold text-[#C8973B]" dir="ltr">{settings["donation_license_number"]}</span></p>
                          <p className="text-slate-400 text-xs">يظهر هذا الباركود في الفوتر — عند المسح يفتح رابط الاستعراض، وعند الضغط عليه يحوّل إلى موقع المركز الوطني</p>
                          <a
                            href={settings["donation_license_verify_url"] || "https://ncnco.org.sa"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#C8973B] text-xs font-semibold hover:underline flex items-center gap-1"
                          >
                            فتح رابط الاستعراض ←
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </AdminCard>

            <AdminCard icon={<Upload className="w-5 h-5" />} title="الشعار والهوية">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-slate-500 mb-2">الشعار الرئيسي (خلفية فاتحة)</p>
                  <ImageUpload
                    value={settings["logo_url"] || ""}
                    onChange={url => update("logo_url", url)}
                    label="رفع الشعار الرئيسي"
                    accept="image/png,image/svg+xml,image/jpeg,image/webp"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-500 mb-2">شعار بلا خلفية (للشريط العلوي والتذييل الداكن)</p>
                  <ImageUpload
                    value={settings["logo_nobg_url"] || ""}
                    onChange={url => update("logo_nobg_url", url)}
                    label="رفع شعار بلا خلفية"
                    accept="image/png,image/svg+xml,image/webp"
                  />
                </div>
                <SF label="رابط الأيقونة (Favicon)" keyName="favicon_url" settings={settings} onChange={update} placeholder="https://..." />
              </div>
            </AdminCard>
          </div>

          <div className="col-span-12 lg:col-span-4 space-y-6">
            <AdminCard title="معاينة الشعار الحالي">
              <div className="space-y-4 py-2">
                <div className="flex flex-col items-center gap-2 p-4 bg-white border border-slate-100 rounded-xl">
                  <img
                    src={settings["logo_url"] || "/logo.png"}
                    alt="الشعار الرئيسي"
                    className="h-20 object-contain"
                    onError={e => { (e.target as HTMLImageElement).src = "/logo.png"; }}
                  />
                  <p className="text-[10px] text-slate-400">الشعار الرئيسي</p>
                </div>
                <div className="flex flex-col items-center gap-2 p-4 bg-[#1B2B6B] rounded-xl border border-[#1B2B6B]/20">
                  <img
                    src={settings["logo_nobg_url"] || "/logo-nobg.png"}
                    alt="شعار بلا خلفية"
                    className="h-16 object-contain"
                    style={{ filter: "brightness(0) invert(1) opacity(0.9)" }}
                    onError={e => { (e.target as HTMLImageElement).src = "/logo-nobg.png"; }}
                  />
                  <p className="text-[10px] text-white/40">شعار بلا خلفية (على داكن)</p>
                </div>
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
            </div>
          </AdminCard>

          <AdminCard icon={<Clock className="w-5 h-5" />} title="ساعات العمل">
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">حدد أوقات العمل لكل يوم — تظهر للزوار في صفحة التواصل.</p>
              <WorkingHoursEditor
                value={settings["working_hours_schedule"] || ""}
                onChange={v => update("working_hours_schedule", v)}
              />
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
              <SF label="قالب عنوان الصفحة" keyName="seo_title_template" settings={settings} onChange={update} placeholder="%s | ارتكاز لإدارة المخاطر والأزمات" />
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
              <InfoBanner type="info">
                انقر على مربع اللون لفتح منتقي الألوان أو اكتب قيمة HSL مباشرةً.
              </InfoBanner>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <ColorField label="اللون الرئيسي (HSL)" keyName="color_primary" settings={settings} onChange={update} placeholder="228 57% 22%" />
                <ColorField label="اللون الذهبي / الثانوي (HSL)" keyName="color_accent" settings={settings} onChange={update} placeholder="37 66% 47%" />
              </div>
            </div>
          </AdminCard>

          <AdminCard icon={<Type className="w-5 h-5" />} title="الخطوط">
            <div className="space-y-5">
              <StitchField label="الخط الرئيسي للموقع">
                <select
                  value={settings["font_family"] || "Alexandria"}
                  onChange={e => update("font_family", e.target.value)}
                  className={stitchInputCls}
                  dir="rtl"
                >
                  {GOOGLE_FONTS_ARABIC.map(font => (
                    <option key={font} value={font}>{font}</option>
                  ))}
                </select>
              </StitchField>
              {settings["font_family"] && (
                <InfoBanner type="success">
                  الخط الحالي: <strong>{settings["font_family"]}</strong> — سيتم تطبيقه تلقائياً على الموقع من Google Fonts
                </InfoBanner>
              )}
              <ToggleRow
                label="إظهار جملة 'صنع بـ ❤️ من خبراء منافذ النمو' في الفوتر"
                keyName="show_footer_credit"
                settings={settings}
                onChange={update}
                description="ستظهر في أسفل كل صفحة مع رابط goc.sa"
              />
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

      {/* AI */}
      {activeTab === "ai" && (
        <div className="space-y-6">
          <AdminCard icon={<Sparkles className="w-5 h-5" />} title="مفاتيح الذكاء الاصطناعي">
            <div className="space-y-5">
              <InfoBanner type="info">
                أدخل مفتاح Gemini API لتفعيل التوليد التلقائي لوثائق الحوكمة. يمكنك الحصول على مفتاح مجاني من{" "}
                <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                  Google AI Studio
                </a>.
              </InfoBanner>

              <StitchField label="مفتاح Gemini API">
                <input
                  value={settings["gemini_api_key"] || ""}
                  onChange={e => update("gemini_api_key", e.target.value)}
                  dir="ltr"
                  type="password"
                  placeholder="AIzaSy••••••••••••••••••••••••••••••••••"
                  className={stitchInputCls + " font-mono tracking-widest"}
                  autoComplete="new-password"
                />
              </StitchField>

              <StitchField label="النموذج المستخدم">
                <input
                  value={settings["gemini_model"] || ""}
                  onChange={e => update("gemini_model", e.target.value)}
                  dir="ltr"
                  placeholder="gemini-2.5-flash"
                  className={stitchInputCls + " font-mono"}
                />
                <p className="text-xs text-slate-400 mt-1">اتركه فارغاً للاستخدام الافتراضي (gemini-2.5-flash)</p>
              </StitchField>

              {settings["gemini_api_key"] && (
                <InfoBanner type="success">✓ مفتاح Gemini API مُعدَّل — نظام الذكاء الاصطناعي جاهز للاستخدام</InfoBanner>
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

      {/* ── Legal Pages ─────────────────────────────────────────────── */}
      {activeTab === "legal" && (
        <div className="space-y-8">
          {/* Info banner */}
          <div className="flex items-start gap-4 p-5 bg-[#EEF1FB] rounded-2xl border border-[#1B2B6B]/10">
            <Shield className="w-5 h-5 text-[#1B2B6B] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-black text-[#1B2B6B] mb-1">الصفحات القانونية للموقع</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                المحتوى الذي تكتبه هنا سيظهر على صفحتي{" "}
                <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-[#C8973B] font-bold hover:underline inline-flex items-center gap-0.5">
                  سياسة الخصوصية <ExternalLink className="w-3 h-3" />
                </a>{" "}
                و{" "}
                <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-[#C8973B] font-bold hover:underline inline-flex items-center gap-0.5">
                  شروط الاستخدام <ExternalLink className="w-3 h-3" />
                </a>{" "}
                المرتبطتين في ذيل الموقع. استخدم محرر النصوص الغني لكتابة المحتوى وتنسيقه.
              </p>
            </div>
          </div>

          {/* Privacy Policy */}
          <AdminCard icon={<Shield className="w-5 h-5" />} title="سياسة الخصوصية">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">اكتب محتوى سياسة الخصوصية الكاملة. يدعم المحرر العناوين والقوائم والروابط والمزيد.</p>
                <a
                  href="/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-[#C8973B] hover:underline font-bold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  معاينة الصفحة
                </a>
              </div>

              <StitchField label="تاريخ آخر تحديث (يظهر أسفل العنوان)">
                <input
                  type="text"
                  value={settings["privacy_policy_updated"] || ""}
                  onChange={e => update("privacy_policy_updated", e.target.value)}
                  placeholder="مثال: ١ يناير ٢٠٢٥"
                  className={stitchInputCls}
                  dir="rtl"
                />
              </StitchField>

              <StitchField label="محتوى سياسة الخصوصية">
                <RichEditor
                  value={settings["privacy_policy_content"] || ""}
                  onChange={v => update("privacy_policy_content", v)}
                  placeholder="اكتب سياسة الخصوصية هنا... يمكنك استخدام العناوين والفقرات والقوائم والجداول."
                />
              </StitchField>

              {/* Quick template button */}
              {!settings["privacy_policy_content"] && (
                <button
                  type="button"
                  onClick={() => update("privacy_policy_content", `<h2>سياسة الخصوصية</h2>
<p>نحن في جمعية ارتكاز لإدارة المخاطر والأزمات نلتزم بحماية خصوصيتك وأمان بياناتك الشخصية.</p>
<h3>البيانات التي نجمعها</h3>
<p>قد نجمع المعلومات التالية عند تفاعلك مع موقعنا:</p>
<ul>
  <li>الاسم وعنوان البريد الإلكتروني ورقم الجوال عند تقديم نماذج التواصل أو التطوع.</li>
  <li>بيانات الاستخدام مثل عنوان IP، ونوع المتصفح، والصفحات المزارة بهدف تحسين تجربة الزيارة.</li>
</ul>
<h3>كيف نستخدم البيانات</h3>
<p>نستخدم البيانات المجموعة للأغراض التالية:</p>
<ul>
  <li>التواصل معك للرد على استفساراتك.</li>
  <li>إدارة طلبات التطوع والعضوية.</li>
  <li>تحسين محتوى الموقع وخدماتنا.</li>
</ul>
<h3>مشاركة البيانات</h3>
<p>لا نبيع بياناتك الشخصية لأطراف ثالثة ولا نشاركها إلا في الحالات التالية:</p>
<ul>
  <li>إذا كان ذلك مطلوباً بموجب القانون أو قرار قضائي.</li>
  <li>لحماية حقوق الجمعية ومصالحها القانونية.</li>
</ul>
<h3>أمان البيانات</h3>
<p>نتخذ التدابير التقنية والتنظيمية المناسبة لحماية بياناتك من الوصول غير المصرح به أو الفقدان.</p>
<h3>حقوقك</h3>
<p>يحق لك في أي وقت: الاطلاع على بياناتك، تصحيحها، حذفها، أو الاعتراض على معالجتها. للتواصل معنا بشأن أي من هذه الحقوق، يرجى زيارة صفحة التواصل.</p>
<h3>تواصل معنا</h3>
<p>إذا كان لديك أي استفسار حول سياسة الخصوصية، يمكنك التواصل معنا عبر البريد الإلكتروني أو صفحة التواصل.</p>`)}
                  className="text-xs text-[#1B2B6B] border border-[#1B2B6B]/20 px-4 py-2 rounded-xl hover:bg-[#EEF1FB] transition-colors font-bold"
                >
                  ✦ إدراج نموذج جاهز لسياسة الخصوصية
                </button>
              )}
            </div>
          </AdminCard>

          {/* Terms of Use */}
          <AdminCard icon={<FileText className="w-5 h-5" />} title="شروط الاستخدام">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">اكتب شروط الاستخدام الكاملة للموقع. يُنصح بمراجعة مستشار قانوني قبل النشر.</p>
                <a
                  href="/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs text-[#C8973B] hover:underline font-bold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  معاينة الصفحة
                </a>
              </div>

              <StitchField label="تاريخ آخر تحديث (يظهر أسفل العنوان)">
                <input
                  type="text"
                  value={settings["terms_of_use_updated"] || ""}
                  onChange={e => update("terms_of_use_updated", e.target.value)}
                  placeholder="مثال: ١ يناير ٢٠٢٥"
                  className={stitchInputCls}
                  dir="rtl"
                />
              </StitchField>

              <StitchField label="محتوى شروط الاستخدام">
                <RichEditor
                  value={settings["terms_of_use_content"] || ""}
                  onChange={v => update("terms_of_use_content", v)}
                  placeholder="اكتب شروط الاستخدام هنا... يمكنك استخدام العناوين والفقرات والقوائم والجداول."
                />
              </StitchField>

              {/* Quick template button */}
              {!settings["terms_of_use_content"] && (
                <button
                  type="button"
                  onClick={() => update("terms_of_use_content", `<h2>شروط الاستخدام</h2>
<p>مرحباً بك في موقع جمعية ارتكاز لإدارة المخاطر والأزمات. باستخدامك لهذا الموقع، فإنك توافق على الشروط والأحكام التالية:</p>
<h3>١. القبول بالشروط</h3>
<p>باستخدامك لهذا الموقع، فإنك تقر بقراءة هذه الشروط وفهمها والموافقة عليها. إذا كنت لا توافق على هذه الشروط، يُرجى عدم استخدام الموقع.</p>
<h3>٢. استخدام الموقع</h3>
<p>يُتاح لك استخدام هذا الموقع للأغراض المشروعة فقط. يُحظر عليك:</p>
<ul>
  <li>استخدام الموقع بأي طريقة تنتهك القوانين أو الأنظمة المعمول بها في المملكة العربية السعودية.</li>
  <li>نشر أي محتوى مسيء أو مضلل أو ينتهك حقوق الآخرين.</li>
  <li>محاولة الوصول غير المصرح به إلى أنظمة الموقع.</li>
</ul>
<h3>٣. الملكية الفكرية</h3>
<p>جميع المحتويات المنشورة على هذا الموقع — بما فيها النصوص والصور والشعارات — هي ملك لجمعية ارتكاز لإدارة المخاطر والأزمات ومحمية بموجب قوانين حقوق النشر والملكية الفكرية. لا يجوز نسخها أو توزيعها دون إذن مسبق.</p>
<h3>٤. إخلاء المسؤولية</h3>
<p>تُقدَّم المعلومات على هذا الموقع لأغراض تثقيفية وتوعوية فقط. لا تتحمل الجمعية مسؤولية أي قرارات تُتخذ بناءً على هذه المعلومات.</p>
<h3>٥. تعديل الشروط</h3>
<p>تحتفظ الجمعية بحق تعديل هذه الشروط في أي وقت. سيُخطر المستخدمون بأي تغييرات جوهرية عبر نشرها على هذه الصفحة.</p>
<h3>٦. القانون المطبق</h3>
<p>تخضع هذه الشروط لقوانين ولوائح المملكة العربية السعودية، وتختص المحاكم السعودية بالفصل في أي نزاعات تتعلق بها.</p>
<h3>٧. التواصل</h3>
<p>لأي استفسار حول هذه الشروط، يُرجى التواصل معنا عبر صفحة التواصل.</p>`)}
                  className="text-xs text-[#1B2B6B] border border-[#1B2B6B]/20 px-4 py-2 rounded-xl hover:bg-[#EEF1FB] transition-colors font-bold"
                >
                  ✦ إدراج نموذج جاهز لشروط الاستخدام
                </button>
              )}
            </div>
          </AdminCard>
        </div>
      )}

      {/* ── About the Association ──────────────────────────────────── */}
      {activeTab === "about" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<Users className="w-5 h-5" />} title="رئيس مجلس الإدارة وكلمته">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <StitchField label="الاسم">
                  <input
                    value={settings["about_chairman_name"] || ""}
                    onChange={e => update("about_chairman_name", e.target.value)}
                    placeholder="اسم الرئيس"
                    dir="rtl"
                    className={stitchInputCls}
                  />
                </StitchField>
                <StitchField label="المنصب / الوصف">
                  <input
                    value={settings["about_chairman_title"] || ""}
                    onChange={e => update("about_chairman_title", e.target.value)}
                    placeholder="رئيس مجلس الإدارة"
                    dir="rtl"
                    className={stitchInputCls}
                  />
                </StitchField>
              </div>
              <StitchField label="صورة الرئيس">
                <ImageUpload
                  value={settings["about_chairman_image"] || ""}
                  onChange={url => update("about_chairman_image", url)}
                  label="رفع صورة رئيس مجلس الإدارة"
                />
              </StitchField>
              <StitchField label="كلمة رئيس مجلس الإدارة">
                <textarea
                  value={settings["about_chairman_message"] || ""}
                  onChange={e => update("about_chairman_message", e.target.value)}
                  rows={8}
                  dir="rtl"
                  className={stitchInputCls + " resize-none"}
                  placeholder="بسم الله الرحمن الرحيم..."
                />
              </StitchField>
            </div>
          </AdminCard>

          <AdminCard icon={<Users className="w-5 h-5" />} title="مجلس الإدارة والفريق التنفيذي">
            <div className="space-y-4">
              <InfoBanner type="info">
                أضف أعضاء مجلس الإدارة مع صورة كل عضو ومنصبه. تظهر هذه البيانات في صفحة "عن الجمعية".
              </InfoBanner>
              <StitchField label="أعضاء مجلس الإدارة">
                <BoardMembersEditor keyName="about_board_members" settings={settings} onChange={update} />
              </StitchField>
              <StitchField label="الفريق التنفيذي">
                <BoardMembersEditor keyName="about_team_members" settings={settings} onChange={update} />
              </StitchField>
            </div>
          </AdminCard>

          <AdminCard icon={<Globe className="w-5 h-5" />} title="إحصائيات عن الجمعية">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { num: "about_stat1_number", label_k: "about_stat1_label", numPh: "١٥٬٠٠٠+", labelPh: "مستفيد" },
                  { num: "about_stat2_number", label_k: "about_stat2_label", numPh: "٤٥+", labelPh: "مشروع وطني" },
                  { num: "about_stat3_number", label_k: "about_stat3_label", numPh: "١٢٠+", labelPh: "دورة تدريبية" },
                  { num: "about_stat4_number", label_k: "about_stat4_label", numPh: "٢٠+", labelPh: "شريك استراتيجي" },
                ].map(s => (
                  <div key={s.num} className="bg-[#F2F3F6] rounded-xl p-4 space-y-2">
                    <input value={settings[s.num] || ""} onChange={e => update(s.num, e.target.value)}
                      placeholder={s.numPh} dir="rtl" className={stitchInputCls + " text-center font-black text-lg"} />
                    <input value={settings[s.label_k] || ""} onChange={e => update(s.label_k, e.target.value)}
                      placeholder={s.labelPh} dir="rtl" className={stitchInputCls + " text-center text-sm"} />
                  </div>
                ))}
              </div>
            </div>
          </AdminCard>

          <AdminCard icon={<FileText className="w-5 h-5" />} title="محتوى صفحة عن الجمعية">
            <StitchField label="فقرة التعريف بالجمعية">
              <textarea
                value={settings["about_intro"] || ""}
                onChange={e => update("about_intro", e.target.value)}
                rows={5}
                dir="rtl"
                className={stitchInputCls + " resize-none"}
                placeholder="جمعية ارتكاز لإدارة المخاطر والأزمات جمعية أهلية سعودية غير ربحية..."
              />
            </StitchField>
            <StitchField label="الرؤية">
              <input value={settings["about_vision"] || ""} onChange={e => update("about_vision", e.target.value)}
                placeholder="مجتمع واعٍ قادر على إدارة المخاطر والأزمات..." dir="rtl" className={stitchInputCls} />
            </StitchField>
            <StitchField label="الرسالة">
              <input value={settings["about_mission"] || ""} onChange={e => update("about_mission", e.target.value)}
                placeholder="تعزيز ثقافة إدارة المخاطر والأزمات..." dir="rtl" className={stitchInputCls} />
            </StitchField>
            <StitchField label="القيم (مفصولة بـ |)">
              <textarea
                value={settings["about_values"] || ""}
                onChange={e => update("about_values", e.target.value)}
                rows={3}
                dir="rtl"
                className={stitchInputCls + " resize-none"}
                placeholder="المسؤولية المجتمعية|الشفافية والنزاهة|التميز والابتكار|الشراكة والتعاون|الاستدامة"
              />
            </StitchField>
            <StitchField label="الأهداف (مفصولة بـ |)">
              <textarea
                value={settings["about_goals"] || ""}
                onChange={e => update("about_goals", e.target.value)}
                rows={4}
                dir="rtl"
                className={stitchInputCls + " resize-none"}
                placeholder="تطوير الكوادر الوطنية|نشر ثقافة الوعي|إعداد الأبحاث والدراسات|تعزيز الشراكات"
              />
            </StitchField>
            <StitchField label="الأهداف الاستراتيجية (مفصولة بـ |)">
              <textarea
                value={settings["about_strategic_objectives"] || ""}
                onChange={e => update("about_strategic_objectives", e.target.value)}
                rows={3}
                dir="rtl"
                className={stitchInputCls + " resize-none"}
                placeholder="بناء شبكة وطنية من الخبراء|تطوير إطار وطني لتقييم المخاطر|إطلاق منصة رقمية متكاملة"
              />
            </StitchField>
            <StitchField label="مجالات العمل (مفصولة بـ |)">
              <textarea
                value={settings["about_work_areas"] || ""}
                onChange={e => update("about_work_areas", e.target.value)}
                rows={3}
                dir="rtl"
                className={stitchInputCls + " resize-none"}
                placeholder="تقييم المخاطر|إدارة الأزمات|التدريب والتأهيل|البحث والدراسات"
              />
            </StitchField>
          </AdminCard>
        </div>
      )}

      {/* ── Home Page Settings ──────────────────────────────────────── */}
      {activeTab === "home" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<Home className="w-5 h-5" />} title="بطاقات الهيرو">
            <div className="space-y-4">
              <InfoBanner type="info">
                هذه البطاقات تظهر فوق صورة الهيرو في الصفحة الرئيسية.
              </InfoBanner>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-[#F2F3F6] rounded-xl p-4 space-y-3">
                  <p className="text-xs font-black text-[#1B2B6B] mb-2">البطاقة الأولى</p>
                  <input value={settings["home_hero_stat1_number"] || ""} onChange={e => update("home_hero_stat1_number", e.target.value)}
                    placeholder="+١٢٠" dir="rtl" className={stitchInputCls + " text-center font-black text-lg"} />
                  <input value={settings["home_hero_stat1_label"] || ""} onChange={e => update("home_hero_stat1_label", e.target.value)}
                    placeholder="دورة تدريبية" dir="rtl" className={stitchInputCls + " text-center text-sm"} />
                </div>
                <div className="bg-[#F2F3F6] rounded-xl p-4 space-y-3">
                  <p className="text-xs font-black text-[#1B2B6B] mb-2">البطاقة الثانية</p>
                  <input value={settings["home_hero_stat2_number"] || ""} onChange={e => update("home_hero_stat2_number", e.target.value)}
                    placeholder="+٤٥" dir="rtl" className={stitchInputCls + " text-center font-black text-lg"} />
                  <input value={settings["home_hero_stat2_label"] || ""} onChange={e => update("home_hero_stat2_label", e.target.value)}
                    placeholder="مشروع وطني" dir="rtl" className={stitchInputCls + " text-center text-sm"} />
                </div>
              </div>
            </div>
          </AdminCard>

          <AdminCard icon={<BarChart3 className="w-5 h-5" />} title="إحصائيات التأثير">
            <div className="space-y-4">
              <InfoBanner type="info">
                هذه الأرقام تظهر في قسم "أرقام التأثير" في الصفحة الرئيسية.
              </InfoBanner>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { k: "home_stat1_label", ph: "مستفيد من البرامج التوعوية" },
                  { k: "home_stat2_label", ph: "مشروع وطني منفذ" },
                  { k: "home_stat3_label", ph: "دورة تدريبية متخصصة" },
                ].map(s => (
                  <div key={s.k} className="bg-[#F2F3F6] rounded-xl p-3">
                    <input value={settings[s.k] || ""} onChange={e => update(s.k, e.target.value)}
                      placeholder={s.ph} dir="rtl" className={stitchInputCls + " text-sm"} />
                  </div>
                ))}
              </div>
            </div>
          </AdminCard>

          <AdminCard icon={<Globe className="w-5 h-5" />} title="عناوين الأقسام">
            <div className="space-y-4">
              <StitchField label="عنوان قسم البرامج">
                <input value={settings["home_programs_title"] || ""} onChange={e => update("home_programs_title", e.target.value)}
                  placeholder="برامجنا ومجالات عملنا" dir="rtl" className={stitchInputCls} />
              </StitchField>
              <StitchField label="عنوان قسم المشاريع">
                <input value={settings["home_projects_title"] || ""} onChange={e => update("home_projects_title", e.target.value)}
                  placeholder="مبادراتنا وبرامجنا الحالية" dir="rtl" className={stitchInputCls} />
              </StitchField>
              <StitchField label="عنوان قسم الأخبار">
                <input value={settings["home_news_title"] || ""} onChange={e => update("home_news_title", e.target.value)}
                  placeholder="آخر أخبار الجمعية" dir="rtl" className={stitchInputCls} />
              </StitchField>
            </div>
          </AdminCard>
        </div>
      )}

      {/* ── Advertising Pixels ─────────────────────────────────────── */}
      {activeTab === "pixels" && (
        <div className="space-y-6 max-w-3xl">
          <InfoBanner type="warning">
            ضع معرّفات البكسل فقط (بدون كود JavaScript). يتم حقن الكود تلقائياً في صفحات الموقع.
          </InfoBanner>
          <AdminCard icon={<Megaphone className="w-5 h-5" />} title="بكسلات الإعلانات">
            <div className="space-y-5">
              <StitchField label="Meta Pixel (Facebook/Instagram) ID">
                <input value={settings["pixel_meta"] || ""} onChange={e => update("pixel_meta", e.target.value)}
                  dir="ltr" placeholder="123456789012345" className={stitchInputCls + " font-mono"} />
              </StitchField>
              <StitchField label="TikTok Pixel ID">
                <input value={settings["pixel_tiktok"] || ""} onChange={e => update("pixel_tiktok", e.target.value)}
                  dir="ltr" placeholder="XXXXXXXXXXXXXXXX" className={stitchInputCls + " font-mono"} />
              </StitchField>
              <StitchField label="Snapchat Pixel ID">
                <input value={settings["pixel_snapchat"] || ""} onChange={e => update("pixel_snapchat", e.target.value)}
                  dir="ltr" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" className={stitchInputCls + " font-mono"} />
              </StitchField>
              <StitchField label="Google Ads Conversion ID">
                <input value={settings["pixel_google_ads"] || ""} onChange={e => update("pixel_google_ads", e.target.value)}
                  dir="ltr" placeholder="AW-XXXXXXXXXX" className={stitchInputCls + " font-mono"} />
              </StitchField>
            </div>
          </AdminCard>
        </div>
      )}

      {/* ── SMTP Email Settings ─────────────────────────────────────── */}
      {activeTab === "smtp" && (
        <div className="space-y-6 max-w-3xl">
          <AdminCard icon={<Server className="w-5 h-5" />} title="إعدادات خادم البريد (SMTP)">
            <div className="space-y-5">
              <InfoBanner type="info">
                هذه الإعدادات تُستخدم لإرسال الردود على رسائل التواصل من لوحة التحكم. يوصى باستخدام Google Workspace أو Microsoft 365 أو Amazon SES.
              </InfoBanner>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <StitchField label="خادم SMTP (Host)">
                  <input value={settings["smtp_host"] || ""} onChange={e => update("smtp_host", e.target.value)}
                    dir="ltr" placeholder="smtp.gmail.com" className={stitchInputCls + " font-mono"} />
                </StitchField>
                <StitchField label="المنفذ (Port)">
                  <input value={settings["smtp_port"] || ""} onChange={e => update("smtp_port", e.target.value)}
                    dir="ltr" placeholder="587" type="number" className={stitchInputCls + " font-mono"} />
                </StitchField>
              </div>
              <StitchField label="اسم المستخدم / البريد">
                <input value={settings["smtp_user"] || ""} onChange={e => update("smtp_user", e.target.value)}
                  dir="ltr" placeholder="info@ertikaz.org.sa" type="email" className={stitchInputCls + " font-mono"} />
              </StitchField>
              <StitchField label="كلمة المرور">
                <input value={settings["smtp_pass"] || ""} onChange={e => update("smtp_pass", e.target.value)}
                  dir="ltr" placeholder="••••••••••••" type="password" className={stitchInputCls + " font-mono"} />
              </StitchField>
              <StitchField label="بريد المُرسِل (From)">
                <input value={settings["smtp_from"] || ""} onChange={e => update("smtp_from", e.target.value)}
                  dir="ltr" placeholder="ارتكاز للمخاطر <info@ertikaz.org.sa>" className={stitchInputCls + " font-mono"} />
              </StitchField>
            </div>
          </AdminCard>

          <AdminCard icon={<Mail className="w-5 h-5" />} title="اختبار الإعدادات">
            <div className="space-y-4">
              <p className="text-sm text-slate-500">بعد حفظ الإعدادات، يمكنك اختبار الاتصال بالخادم عبر ردّ على رسالة في صندوق الرسائل الواردة.</p>
              <InfoBanner type="success">
                ✓ تأكد من تفعيل "App Password" إذا كنت تستخدم Gmail مع المصادقة الثنائية.
              </InfoBanner>
            </div>
          </AdminCard>
        </div>
      )}
    </div>
  );
}
