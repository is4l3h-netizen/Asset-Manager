import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { SETTINGS_QUERY_KEY } from "@/hooks/useSiteSettings";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, Trash2, Edit, Users, Linkedin, Twitter,
  Mail, Phone, GripVertical, CheckCircle2, XCircle,
  Save, MessageSquareQuote
} from "lucide-react";
import ImageUpload from "./ImageUpload";
import { AdminPageHeader, AdminCard, StitchField, stitchInputCls } from "./AdminLayout";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN ?? "ertikaz-admin-dev-only";

interface BoardMember {
  id: number;
  name: string;
  nameEn?: string | null;
  title: string;
  titleEn?: string | null;
  bio?: string | null;
  imageUrl?: string | null;
  email?: string | null;
  phone?: string | null;
  linkedin?: string | null;
  twitter?: string | null;
  category: string;
  sortOrder: number;
  active: boolean;
}

type MemberForm = Omit<BoardMember, "id">;

const CATEGORIES = [
  { value: "board", label: "مجلس الإدارة" },
  { value: "executive", label: "الفريق التنفيذي" },
  { value: "advisory", label: "المجلس الاستشاري" },
];

const CAT_COLORS: Record<string, string> = {
  board:     "bg-blue-50 text-blue-700 border-blue-200",
  executive: "bg-emerald-50 text-emerald-700 border-emerald-200",
  advisory:  "bg-amber-50 text-amber-700 border-amber-200",
};

const EMPTY_FORM: MemberForm = {
  name: "", nameEn: "", title: "", titleEn: "", bio: "",
  imageUrl: "", email: "", phone: "", linkedin: "", twitter: "",
  category: "board", sortOrder: 0, active: true,
};

type SettingsMap = Record<string, string>;

async function fetchSettings(): Promise<SettingsMap> {
  const r = await fetch(`${API_BASE}/settings`);
  const d = await r.json();
  return d.settings as SettingsMap;
}

async function saveSettings(updates: SettingsMap): Promise<void> {
  await fetch(`${API_BASE}/settings`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${ADMIN_TOKEN}` },
    body: JSON.stringify(updates),
  });
}

export default function AdminBoardMembers() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [editItem, setEditItem] = useState<BoardMember | null>(null);
  const [form, setForm] = useState<MemberForm>(EMPTY_FORM);

  const [settings, setSettings] = useState<SettingsMap>({});
  const [settingsSaving, setSettingsSaving] = useState(false);
  const settingsDirtyRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchSettings().then(s => setSettings(s));
  }, []);

  const updateSetting = (k: string, v: string) => {
    setSettings(p => ({ ...p, [k]: v }));
    settingsDirtyRef.current = true;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveTimerRef.current = null;
    }, 300);
  };

  const handleSaveSettings = async () => {
    setSettingsSaving(true);
    try {
      await saveSettings(settings);
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
      toast({ title: "تم حفظ إعدادات الرئيس بنجاح" });
      settingsDirtyRef.current = false;
    } catch {
      toast({ title: "فشل حفظ الإعدادات", variant: "destructive" });
    } finally {
      setSettingsSaving(false);
    }
  };

  const QK = ["/api/board-members"];

  const { data: members = [], isLoading } = useQuery<BoardMember[]>({
    queryKey: QK,
    queryFn: async () => {
      const r = await fetch(`${API_BASE}/board-members`);
      if (!r.ok) throw new Error("فشل تحميل البيانات");
      return r.json();
    },
  });

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${ADMIN_TOKEN}`,
  };

  const createMutation = useMutation({
    mutationFn: async (data: MemberForm) => {
      const r = await fetch(`${API_BASE}/board-members`, {
        method: "POST", headers: authHeaders, body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("فشل الإضافة");
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QK });
      toast({ title: "تمت الإضافة بنجاح" });
      closeDialog();
    },
    onError: () => toast({ title: "فشل الإضافة", variant: "destructive" }),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<MemberForm> }) => {
      const r = await fetch(`${API_BASE}/board-members/${id}`, {
        method: "PATCH", headers: authHeaders, body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error("فشل التحديث");
      return r.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QK });
      toast({ title: "تم التحديث بنجاح" });
      closeDialog();
    },
    onError: () => toast({ title: "فشل التحديث", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const r = await fetch(`${API_BASE}/board-members/${id}`, {
        method: "DELETE", headers: authHeaders,
      });
      if (!r.ok) throw new Error("فشل الحذف");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QK });
      toast({ title: "تم الحذف بنجاح" });
    },
    onError: () => toast({ title: "فشل الحذف", variant: "destructive" }),
  });

  const toggleActive = (m: BoardMember) => {
    updateMutation.mutate({ id: m.id, data: { active: !m.active } });
  };

  const openCreate = () => { setEditItem(null); setForm(EMPTY_FORM); setIsOpen(true); };
  const openEdit = (m: BoardMember) => {
    setEditItem(m);
    setForm({
      name: m.name, nameEn: m.nameEn || "", title: m.title, titleEn: m.titleEn || "",
      bio: m.bio || "", imageUrl: m.imageUrl || "", email: m.email || "",
      phone: m.phone || "", linkedin: m.linkedin || "", twitter: m.twitter || "",
      category: m.category, sortOrder: m.sortOrder, active: m.active,
    });
    setIsOpen(true);
  };
  const closeDialog = () => { setIsOpen(false); setEditItem(null); setForm(EMPTY_FORM); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.title.trim()) {
      toast({ title: "يرجى إدخال الاسم والمنصب على الأقل", variant: "destructive" });
      return;
    }
    if (editItem) updateMutation.mutate({ id: editItem.id, data: form });
    else createMutation.mutate(form);
  };

  const upd = (k: keyof MemberForm, v: string | number | boolean) =>
    setForm(p => ({ ...p, [k]: v }));

  const boardList = members.filter(m => m.category === "board");
  const execList = members.filter(m => m.category === "executive");
  const advisoryList = members.filter(m => m.category === "advisory");

  const MemberRow = ({ member }: { member: BoardMember }) => (
    <div className="flex items-center gap-3 p-3 bg-[#F2F3F6] rounded-xl border border-white hover:bg-slate-100/80 transition-colors">
      <GripVertical className="w-4 h-4 text-slate-300 shrink-0" />
      <div className="w-12 h-12 rounded-full overflow-hidden bg-[#1B2B6B]/10 shrink-0 border-2 border-white shadow flex items-center justify-center">
        {member.imageUrl
          ? <img src={member.imageUrl} alt={member.name} className="w-full h-full object-cover" />
          : <span className="text-[#1B2B6B] text-lg font-black">{member.name[0]}</span>
        }
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-black text-sm text-[#1B2B6B] truncate">{member.name}</p>
        {member.nameEn && <p className="text-[11px] text-slate-400 truncate" dir="ltr">{member.nameEn}</p>}
        <p className="text-xs text-slate-500 truncate mt-0.5">{member.title}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {member.email && <Mail className="w-3.5 h-3.5 text-slate-400" />}
        {member.linkedin && <Linkedin className="w-3.5 h-3.5 text-blue-400" />}
        {member.twitter && <Twitter className="w-3.5 h-3.5 text-sky-400" />}
      </div>
      <button
        onClick={() => toggleActive(member)}
        className={`shrink-0 transition-colors ${member.active ? "text-emerald-500 hover:text-emerald-700" : "text-slate-300 hover:text-slate-500"}`}
        title={member.active ? "مفعّل — اضغط للإلغاء" : "غير مفعّل — اضغط للتفعيل"}
      >
        {member.active ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
      </button>
      <button onClick={() => openEdit(member)} className="p-1.5 text-[#C8973B] hover:bg-[#C8973B]/10 rounded-lg transition-colors">
        <Edit className="w-3.5 h-3.5" />
      </button>
      <button onClick={() => deleteMutation.mutate(member.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded-lg transition-colors">
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );

  const Section = ({ title, list }: { title: string; list: BoardMember[] }) => (
    <AdminCard title={title} icon={<Users className="w-5 h-5" />} className="mb-6">
      {isLoading
        ? <p className="text-center py-6 text-slate-400 text-sm">جاري التحميل...</p>
        : list.length === 0
          ? <div className="text-center py-8 text-slate-400 text-sm border-2 border-dashed border-slate-200 rounded-xl">لا يوجد أعضاء في هذا القسم بعد</div>
          : <div className="space-y-2">{list.map(m => <MemberRow key={m.id} member={m} />)}</div>
      }
    </AdminCard>
  );

  return (
    <div>
      <AdminPageHeader
        title="أعضاء مجلس الإدارة"
        subtitle={`${members.length} عضو مسجّل`}
        action={
          <Button onClick={openCreate} className="bg-[#C8973B] hover:bg-[#b8872b] text-white rounded-xl px-5 font-bold shadow-lg shadow-[#C8973B]/20">
            <Plus className="w-4 h-4 ml-2" /> إضافة عضو
          </Button>
        }
      />

      {/* ── كلمة رئيس مجلس الإدارة ── */}
      <AdminCard icon={<MessageSquareQuote className="w-5 h-5" />} title="رئيس مجلس الإدارة وكلمته" className="mb-6">
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <StitchField label="الاسم">
              <input
                value={settings["about_chairman_name"] || ""}
                onChange={e => updateSetting("about_chairman_name", e.target.value)}
                placeholder="اسم رئيس مجلس الإدارة"
                dir="rtl"
                className={stitchInputCls}
              />
            </StitchField>
            <StitchField label="المنصب / الوصف">
              <input
                value={settings["about_chairman_title"] || ""}
                onChange={e => updateSetting("about_chairman_title", e.target.value)}
                placeholder="رئيس مجلس الإدارة"
                dir="rtl"
                className={stitchInputCls}
              />
            </StitchField>
          </div>
          <StitchField label="صورة الرئيس">
            <ImageUpload
              value={settings["about_chairman_image"] || ""}
              onChange={url => updateSetting("about_chairman_image", url)}
              label="رفع صورة رئيس مجلس الإدارة"
            />
          </StitchField>
          <StitchField label="كلمة رئيس مجلس الإدارة">
            <textarea
              value={settings["about_chairman_message"] || ""}
              onChange={e => updateSetting("about_chairman_message", e.target.value)}
              rows={8}
              dir="rtl"
              className={stitchInputCls + " resize-none"}
              placeholder="بسم الله الرحمن الرحيم..."
            />
          </StitchField>
          <div className="flex justify-end pt-1">
            <Button
              onClick={handleSaveSettings}
              disabled={settingsSaving}
              className="bg-[#1B2B6B] hover:bg-[#0b1a3e] text-white rounded-xl px-6 font-bold"
            >
              <Save className="w-4 h-4 ml-2" />
              {settingsSaving ? "جاري الحفظ..." : "حفظ كلمة الرئيس"}
            </Button>
          </div>
        </div>
      </AdminCard>

      <Section title="مجلس الإدارة" list={boardList} />
      <Section title="الفريق التنفيذي" list={execList} />
      {advisoryList.length > 0 && <Section title="المجلس الاستشاري" list={advisoryList} />}

      <Dialog open={isOpen} onOpenChange={v => { if (!v) closeDialog(); }}>
        <DialogContent dir="rtl" className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editItem ? "تعديل بيانات العضو" : "إضافة عضو جديد"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} noValidate className="space-y-6 mt-2">
            {/* الصورة والاسم */}
            <AdminCard title="البيانات الأساسية" icon={<Users className="w-4 h-4" />}>
              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-28 h-28">
                    <ImageUpload
                      value={form.imageUrl || ""}
                      onChange={url => upd("imageUrl", url)}
                      label="رفع صورة العضو"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="font-bold text-sm">الاسم الكامل *</Label>
                    <Input value={form.name} onChange={e => upd("name", e.target.value)}
                      placeholder="الاسم بالعربية" className="h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-bold text-sm">الاسم بالإنجليزية</Label>
                    <Input value={form.nameEn || ""} onChange={e => upd("nameEn", e.target.value)}
                      placeholder="Full Name" dir="ltr" className="h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-bold text-sm">المنصب / الدور *</Label>
                    <Input value={form.title} onChange={e => upd("title", e.target.value)}
                      placeholder="رئيس مجلس الإدارة" className="h-10" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-bold text-sm">المنصب بالإنجليزية</Label>
                    <Input value={form.titleEn || ""} onChange={e => upd("titleEn", e.target.value)}
                      placeholder="Board Chairman" dir="ltr" className="h-10" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="font-bold text-sm">الفئة</Label>
                    <Select value={form.category} onValueChange={v => upd("category", v)}>
                      <SelectTrigger className="h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map(c => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="font-bold text-sm">الترتيب (رقم)</Label>
                    <Input type="number" value={form.sortOrder} onChange={e => upd("sortOrder", Number(e.target.value))}
                      className="h-10" dir="ltr" min={0} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold text-sm">النبذة التعريفية</Label>
                  <Textarea value={form.bio || ""} onChange={e => upd("bio", e.target.value)}
                    placeholder="نبذة مختصرة عن العضو وخبراته..." rows={3} />
                </div>
              </div>
            </AdminCard>

            {/* بيانات التواصل */}
            <AdminCard title="بيانات التواصل" icon={<Mail className="w-4 h-4" />}>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="font-bold text-sm flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" /> البريد الإلكتروني
                  </Label>
                  <Input value={form.email || ""} onChange={e => upd("email", e.target.value)}
                    placeholder="email@example.com" dir="ltr" className="h-10" type="email" />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-bold text-sm flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" /> رقم الهاتف
                  </Label>
                  <Input value={form.phone || ""} onChange={e => upd("phone", e.target.value)}
                    placeholder="+966 5X XXX XXXX" dir="ltr" className="h-10" type="tel" />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-bold text-sm flex items-center gap-1.5">
                    <Linkedin className="w-3.5 h-3.5 text-blue-500" /> LinkedIn
                  </Label>
                  <Input value={form.linkedin || ""} onChange={e => upd("linkedin", e.target.value)}
                    placeholder="https://linkedin.com/in/..." dir="ltr" className="h-10" />
                </div>
                <div className="space-y-1.5">
                  <Label className="font-bold text-sm flex items-center gap-1.5">
                    <Twitter className="w-3.5 h-3.5 text-sky-500" /> تويتر / X
                  </Label>
                  <Input value={form.twitter || ""} onChange={e => upd("twitter", e.target.value)}
                    placeholder="https://x.com/..." dir="ltr" className="h-10" />
                </div>
              </div>
            </AdminCard>

            <div className="flex justify-end gap-3 pt-1">
              <Button type="button" variant="outline" onClick={closeDialog}>إلغاء</Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-[#C8973B] hover:bg-[#b8872b] text-white rounded-xl min-w-28 font-bold"
              >
                {createMutation.isPending || updateMutation.isPending ? "جاري الحفظ..." : "حفظ البيانات"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
