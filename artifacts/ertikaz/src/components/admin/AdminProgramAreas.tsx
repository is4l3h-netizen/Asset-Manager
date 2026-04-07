import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Edit, CheckCircle2, XCircle, Layers } from "lucide-react";
import {
  useListProgramAreas,
  useCreateProgramArea,
  useUpdateProgramArea,
  useDeleteProgramArea,
} from "@workspace/api-client-react";
import type { ProgramArea, CreateProgramAreaBody, UpdateProgramAreaBody } from "@workspace/api-client-react";
import ImageUpload from "./ImageUpload";
import RichEditor from "./RichEditor";
import { AdminPageHeader, AdminCard, stitchInputCls } from "./AdminLayout";

const ICON_OPTIONS = [
  "Shield", "Siren", "GraduationCap", "Brain", "ClipboardList",
  "HeartHandshake", "FileSearch", "Award", "BookOpen", "BarChart3",
  "Users", "Globe", "Anchor", "Network", "ShieldCheck",
];

const COLOR_OPTIONS = [
  { label: "نيفي (رئيسي)", value: "#1B2B6B" },
  { label: "ذهبي", value: "#C8973B" },
  { label: "رمادي مؤسسي", value: "#374151" },
  { label: "أخضر حكومي", value: "#065F46" },
  { label: "أزرق داكن", value: "#1E3A5F" },
];

function slugify(str: string) {
  return str
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FF\w-]/g, "")
    .toLowerCase()
    .slice(0, 60);
}

const EMPTY: CreateProgramAreaBody = {
  title: "",
  slug: "",
  subtitle: "",
  description: "",
  content: "",
  iconName: "Shield",
  color: "#1B2B6B",
  imageUrl: "",
  objectives: "",
  targetAudience: "",
  outcomes: "",
  sortOrder: 0,
  active: true,
};

export default function AdminProgramAreas() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProgramArea | null>(null);
  const [form, setForm] = useState<CreateProgramAreaBody>(EMPTY);
  const [search, setSearch] = useState("");

  const { data: areas = [], isLoading } = useListProgramAreas();
  const createMut = useCreateProgramArea();
  const updateMut = useUpdateProgramArea();
  const deleteMut = useDeleteProgramArea();

  const invalidate = () => qc.invalidateQueries({ queryKey: ["/api/program-areas"] });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (a: ProgramArea) => {
    setEditing(a);
    setForm({
      title: a.title,
      slug: a.slug,
      subtitle: a.subtitle ?? "",
      description: a.description,
      content: a.content ?? "",
      iconName: a.iconName,
      color: a.color,
      imageUrl: a.imageUrl ?? "",
      objectives: a.objectives ?? "",
      targetAudience: a.targetAudience ?? "",
      outcomes: a.outcomes ?? "",
      sortOrder: a.sortOrder,
      active: a.active,
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast({ title: "العنوان مطلوب", variant: "destructive" }); return; }
    if (!form.description.trim()) { toast({ title: "الوصف مطلوب", variant: "destructive" }); return; }
    const data = { ...form, slug: form.slug || slugify(form.title) };
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, data: data as UpdateProgramAreaBody });
        toast({ title: "تم تحديث المجال بنجاح" });
      } else {
        await createMut.mutateAsync({ data });
        toast({ title: "تمت إضافة المجال بنجاح" });
      }
      setOpen(false);
      invalidate();
    } catch {
      toast({ title: "حدث خطأ أثناء الحفظ", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${title}"؟`)) return;
    try {
      await deleteMut.mutateAsync({ id });
      toast({ title: "تم الحذف بنجاح" });
      invalidate();
    } catch {
      toast({ title: "فشل الحذف", variant: "destructive" });
    }
  };

  const toggleActive = async (a: ProgramArea) => {
    try {
      await updateMut.mutateAsync({ id: a.id, data: { active: !a.active } });
      invalidate();
    } catch {
      toast({ title: "فشل التحديث", variant: "destructive" });
    }
  };

  const filtered = areas.filter(a =>
    a.title.includes(search) || a.description.includes(search)
  );

  const isSaving = createMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="برامجنا ومجالات العمل"
        subtitle="إدارة مجالات عمل الجمعية التي تظهر في الصفحة الرئيسية ولها صفحات تفصيلية"
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-[#C8973B] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#b8832a] transition-colors"
          >
            <Plus className="w-4 h-4" />
            إضافة مجال
          </button>
        }
      />

      {/* Search */}
      <div className="relative">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="ابحث عن مجال عمل..."
          className={`${stitchInputCls} pr-10`}
        />
        <Layers className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي المجالات", value: areas.length, color: "text-[#1B2B6B]" },
          { label: "نشط ويظهر", value: areas.filter(a => a.active).length, color: "text-emerald-600" },
          { label: "موقوف", value: areas.filter(a => !a.active).length, color: "text-red-500" },
          { label: "بمحتوى تفصيلي", value: areas.filter(a => !!a.content).length, color: "text-[#C8973B]" },
        ].map(s => (
          <AdminCard key={s.label}>
            <div className={`text-3xl font-black ${s.color} mb-1`}>{s.value}</div>
            <div className="text-xs text-slate-500 font-bold">{s.label}</div>
          </AdminCard>
        ))}
      </div>

      {/* List */}
      {isLoading ? (
        <AdminCard><div className="py-12 text-center text-slate-400">جاري التحميل...</div></AdminCard>
      ) : filtered.length === 0 ? (
        <AdminCard>
          <div className="py-16 text-center">
            <Layers className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 font-bold">لا توجد مجالات بعد</p>
            <button onClick={openCreate} className="mt-4 text-[#C8973B] font-bold hover:underline text-sm">
              أضف أول مجال الآن
            </button>
          </div>
        </AdminCard>
      ) : (
        <AdminCard>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(area => (
              <div
                key={area.id}
                className="group relative border border-slate-100 rounded-2xl p-5 hover:border-[#C8973B]/40 hover:shadow-md transition-all"
                style={{ borderRight: `4px solid ${area.color}` }}
              >
                {/* Active badge */}
                <div className="absolute top-3 left-3">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${area.active ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-400"}`}>
                    {area.active ? "● نشط" : "○ موقوف"}
                  </span>
                </div>

                {/* Icon placeholder */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-xs font-black text-white" style={{ background: area.color }}>
                  {area.sortOrder + 1}
                </div>

                <h3 className="font-black text-[#1B2B6B] text-sm mb-1 leading-snug">{area.title}</h3>
                {area.subtitle && <p className="text-xs text-[#C8973B] font-bold mb-2">{area.subtitle}</p>}
                <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{area.description}</p>

                <div className="flex items-center gap-1 mt-4 pt-3 border-t border-slate-50">
                  <span className="text-[10px] text-slate-400 flex-1 font-mono">/programs/{area.slug}</span>
                  <button onClick={() => openEdit(area)} className="p-1.5 text-slate-400 hover:text-[#1B2B6B] hover:bg-slate-50 rounded-lg" title="تعديل">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => toggleActive(area)} className={`p-1.5 rounded-lg hover:bg-slate-50 ${area.active ? "text-emerald-500" : "text-red-400"}`} title={area.active ? "إيقاف" : "تفعيل"}>
                    {area.active ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                  </button>
                  <button onClick={() => handleDelete(area.id, area.title)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg" title="حذف">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* ── Dialog ── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-[#1B2B6B] font-black">
              {editing ? "تعديل مجال العمل" : "إضافة مجال عمل جديد"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 mt-2">
            {/* Image */}
            <div>
              <Label className="text-xs font-bold text-slate-600 mb-2 block">صورة المجال</Label>
              <ImageUpload
                value={form.imageUrl ?? ""}
                onChange={url => setForm(f => ({ ...f, imageUrl: url }))}
                label="رفع صورة"
              />
            </div>

            {/* Title + Slug */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">العنوان *</Label>
                <input
                  value={form.title}
                  onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: f.slug || slugify(e.target.value) }))}
                  placeholder="مثال: تقييم المخاطر المؤسسية"
                  className={stitchInputCls}
                />
              </div>
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">العنوان الفرعي</Label>
                <input
                  value={form.subtitle ?? ""}
                  onChange={e => setForm(f => ({ ...f, subtitle: e.target.value }))}
                  placeholder="جملة قصيرة داعمة"
                  className={stitchInputCls}
                />
              </div>
            </div>

            {/* Slug + Icon + Color */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">الرابط (Slug)</Label>
                <input
                  value={form.slug}
                  onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                  placeholder="risk-assessment"
                  className={stitchInputCls}
                  dir="ltr"
                />
              </div>
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">الأيقونة</Label>
                <Select value={form.iconName ?? "Shield"} onValueChange={v => setForm(f => ({ ...f, iconName: v }))}>
                  <SelectTrigger className={stitchInputCls}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ICON_OPTIONS.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">اللون</Label>
                <Select value={form.color ?? "#1B2B6B"} onValueChange={v => setForm(f => ({ ...f, color: v }))}>
                  <SelectTrigger className={stitchInputCls}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {COLOR_OPTIONS.map(c => (
                      <SelectItem key={c.value} value={c.value}>
                        <span className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full inline-block" style={{ background: c.value }} />
                          {c.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div>
              <Label className="text-xs font-bold text-slate-600 mb-1.5 block">الوصف المختصر *</Label>
              <textarea
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="وصف مختصر يظهر في بطاقة المجال بالصفحة الرئيسية"
                rows={3}
                className={`${stitchInputCls} resize-none`}
              />
            </div>

            {/* Content */}
            <div>
              <Label className="text-xs font-bold text-slate-600 mb-1.5 block">المحتوى التفصيلي</Label>
              <RichEditor
                value={form.content ?? ""}
                onChange={v => setForm(f => ({ ...f, content: v }))}
              />
            </div>

            {/* Objectives / Target / Outcomes */}
            <div>
              <Label className="text-xs font-bold text-slate-600 mb-1.5 block">الأهداف (كل هدف في سطر)</Label>
              <textarea
                value={form.objectives ?? ""}
                onChange={e => setForm(f => ({ ...f, objectives: e.target.value }))}
                placeholder="تعزيز ثقافة إدارة المخاطر&#10;بناء خطط استجابة للطوارئ&#10;رفع مستوى الوعي المؤسسي"
                rows={4}
                className={`${stitchInputCls} resize-none`}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">الجمهور المستهدف</Label>
                <textarea
                  value={form.targetAudience ?? ""}
                  onChange={e => setForm(f => ({ ...f, targetAudience: e.target.value }))}
                  placeholder="القيادات التنفيذية&#10;الشركات الكبرى"
                  rows={3}
                  className={`${stitchInputCls} resize-none`}
                />
              </div>
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">المخرجات والنتائج</Label>
                <textarea
                  value={form.outcomes ?? ""}
                  onChange={e => setForm(f => ({ ...f, outcomes: e.target.value }))}
                  placeholder="تقرير شامل لتقييم المخاطر&#10;خطة استجابة معتمدة"
                  rows={3}
                  className={`${stitchInputCls} resize-none`}
                />
              </div>
            </div>

            {/* Sort + Active */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">ترتيب العرض</Label>
                <input
                  type="number"
                  value={form.sortOrder ?? 0}
                  onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) }))}
                  className={stitchInputCls}
                  min={0}
                />
              </div>
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">الحالة</Label>
                <Select value={form.active ? "active" : "inactive"} onValueChange={v => setForm(f => ({ ...f, active: v === "active" }))}>
                  <SelectTrigger className={stitchInputCls}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">● نشط — يظهر في الموقع</SelectItem>
                    <SelectItem value="inactive">○ موقوف — مخفي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 bg-[#C8973B] text-white py-3 rounded-xl font-black hover:bg-[#b8832a] transition-colors disabled:opacity-50"
              >
                {isSaving ? "جاري الحفظ..." : editing ? "حفظ التعديلات" : "إضافة المجال"}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="px-6 py-3 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors font-bold"
              >
                إلغاء
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
