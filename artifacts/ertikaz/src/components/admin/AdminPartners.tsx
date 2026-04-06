import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, Trash2, Edit, ExternalLink, Building2,
  GripVertical, CheckCircle2, XCircle, Globe, ImageOff
} from "lucide-react";
import {
  useListPartners,
  useCreatePartner,
  useUpdatePartner,
  useDeletePartner,
  getListPartnersQueryKey,
} from "@workspace/api-client-react";
import type { Partner, CreatePartnerBody, UpdatePartnerBody } from "@workspace/api-client-react";
import ImageUpload from "./ImageUpload";
import { AdminPageHeader, AdminCard, stitchInputCls } from "./AdminLayout";

const CATEGORIES = [
  { value: "government",    label: "جهة حكومية" },
  { value: "private",       label: "قطاع خاص" },
  { value: "ngo",           label: "منظمة غير ربحية" },
  { value: "international", label: "منظمة دولية" },
  { value: "academic",      label: "جهة أكاديمية" },
  { value: "media",         label: "جهة إعلامية" },
];

const CATEGORY_COLORS: Record<string, string> = {
  government:    "bg-blue-50 text-blue-700 border-blue-200",
  private:       "bg-emerald-50 text-emerald-700 border-emerald-200",
  ngo:           "bg-purple-50 text-purple-700 border-purple-200",
  international: "bg-amber-50 text-amber-700 border-amber-200",
  academic:      "bg-rose-50 text-rose-700 border-rose-200",
  media:         "bg-slate-50 text-slate-700 border-slate-200",
};

const EMPTY: CreatePartnerBody = {
  name: "",
  nameEn: "",
  logoUrl: "",
  websiteUrl: "",
  category: "government",
  description: "",
  sortOrder: 0,
  active: true,
};

export default function AdminPartners() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);
  const [form, setForm] = useState<CreatePartnerBody>(EMPTY);
  const [search, setSearch] = useState("");

  const { data: partners = [], isLoading } = useListPartners();
  const createMut = useCreatePartner();
  const updateMut = useUpdatePartner();
  const deleteMut = useDeletePartner();

  const invalidate = () => qc.invalidateQueries({ queryKey: getListPartnersQueryKey() });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  };

  const openEdit = (p: Partner) => {
    setEditing(p);
    setForm({
      name: p.name,
      nameEn: p.nameEn ?? "",
      logoUrl: p.logoUrl ?? "",
      websiteUrl: p.websiteUrl ?? "",
      category: p.category,
      description: p.description ?? "",
      sortOrder: p.sortOrder,
      active: p.active,
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: "الاسم مطلوب", variant: "destructive" });
      return;
    }
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing.id, data: form as UpdatePartnerBody });
        toast({ title: "تم تحديث الشريك بنجاح" });
      } else {
        await createMut.mutateAsync({ data: form });
        toast({ title: "تمت إضافة الشريك بنجاح" });
      }
      setOpen(false);
      invalidate();
    } catch {
      toast({ title: "حدث خطأ", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${name}"؟`)) return;
    try {
      await deleteMut.mutateAsync({ id });
      toast({ title: "تم الحذف بنجاح" });
      invalidate();
    } catch {
      toast({ title: "فشل الحذف", variant: "destructive" });
    }
  };

  const toggleActive = async (p: Partner) => {
    try {
      await updateMut.mutateAsync({ id: p.id, data: { active: !p.active } });
      invalidate();
    } catch {
      toast({ title: "فشل التحديث", variant: "destructive" });
    }
  };

  const filtered = partners.filter(p =>
    p.name.includes(search) ||
    (p.nameEn ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const grouped: Record<string, Partner[]> = {};
  for (const p of filtered) {
    if (!grouped[p.category]) grouped[p.category] = [];
    grouped[p.category].push(p);
  }

  const isSaving = createMut.isPending || updateMut.isPending;

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="الشركاء والجهات الداعمة"
        subtitle="إدارة شعارات وبيانات الجهات الشريكة التي تظهر في الصفحة الرئيسية"
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-[#C8973B] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#b8832a] transition-colors"
          >
            <Plus className="w-4 h-4" />
            إضافة شريك
          </button>
        }
      />

      {/* Search */}
      <div className="relative">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="ابحث عن شريك..."
          className={`${stitchInputCls} pr-10`}
        />
        <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي الشركاء", value: partners.length, color: "text-[#1B2B6B]" },
          { label: "نشط", value: partners.filter(p => p.active).length, color: "text-emerald-600" },
          { label: "موقوف", value: partners.filter(p => !p.active).length, color: "text-red-500" },
          { label: "بشعار", value: partners.filter(p => !!p.logoUrl).length, color: "text-[#C8973B]" },
        ].map(s => (
          <AdminCard key={s.label}>
            <div className={`text-3xl font-black ${s.color} mb-1`}>{s.value}</div>
            <div className="text-xs text-slate-500 font-bold">{s.label}</div>
          </AdminCard>
        ))}
      </div>

      {/* Partners grouped by category */}
      {isLoading ? (
        <AdminCard>
          <div className="py-12 text-center text-slate-400">جاري التحميل...</div>
        </AdminCard>
      ) : filtered.length === 0 ? (
        <AdminCard>
          <div className="py-16 text-center">
            <Building2 className="w-12 h-12 text-slate-200 mx-auto mb-3" />
            <p className="text-slate-400 font-bold">لا توجد جهات شريكة بعد</p>
            <button onClick={openCreate}
              className="mt-4 text-[#C8973B] font-bold hover:underline text-sm">
              أضف أول شريك الآن
            </button>
          </div>
        </AdminCard>
      ) : (
        Object.entries(grouped).map(([cat, items]) => {
          const catInfo = CATEGORIES.find(c => c.value === cat);
          return (
            <AdminCard key={cat}>
              <div className="flex items-center gap-2 mb-5 pb-3 border-b border-slate-100">
                <span className={`text-xs font-black px-3 py-1 rounded-full border ${CATEGORY_COLORS[cat] || "bg-slate-50 text-slate-600 border-slate-200"}`}>
                  {catInfo?.label ?? cat}
                </span>
                <span className="text-xs text-slate-400">{items.length} جهة</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map(partner => (
                  <div
                    key={partner.id}
                    className="flex items-center gap-4 p-4 border border-slate-100 rounded-2xl hover:border-[#C8973B]/30 hover:bg-[#FBF8F2] transition-all group"
                  >
                    {/* Logo */}
                    <div className="w-16 h-16 rounded-xl border border-slate-100 bg-white flex items-center justify-center overflow-hidden flex-shrink-0 shadow-sm">
                      {partner.logoUrl ? (
                        <img
                          src={partner.logoUrl}
                          alt={partner.name}
                          className="w-full h-full object-contain p-2"
                          onError={e => {
                            (e.currentTarget as HTMLImageElement).style.display = "none";
                            (e.currentTarget.nextElementSibling as HTMLElement | null)?.style.setProperty("display", "flex");
                          }}
                        />
                      ) : null}
                      {!partner.logoUrl && (
                        <div className="flex items-center justify-center w-full h-full">
                          <ImageOff className="w-6 h-6 text-slate-300" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-black text-[#1B2B6B] text-sm truncate">{partner.name}</p>
                      {partner.nameEn && (
                        <p className="text-xs text-slate-400 truncate">{partner.nameEn}</p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-bold ${partner.active ? "text-emerald-600" : "text-red-400"}`}>
                          {partner.active ? "● نشط" : "○ موقوف"}
                        </span>
                        {partner.websiteUrl && (
                          <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer"
                            className="text-[10px] text-slate-400 hover:text-[#1B2B6B] flex items-center gap-0.5"
                            onClick={e => e.stopPropagation()}>
                            <Globe className="w-2.5 h-2.5" /> موقع
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(partner)}
                        className="p-1.5 text-slate-400 hover:text-[#1B2B6B] hover:bg-white rounded-lg transition-colors"
                        title="تعديل"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => toggleActive(partner)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-white rounded-lg transition-colors"
                        title={partner.active ? "إيقاف" : "تفعيل"}
                      >
                        {partner.active
                          ? <XCircle className="w-3.5 h-3.5" />
                          : <CheckCircle2 className="w-3.5 h-3.5" />
                        }
                      </button>
                      <button
                        onClick={() => handleDelete(partner.id, partner.name)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-white rounded-lg transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </AdminCard>
          );
        })
      )}

      {/* ── Create / Edit Dialog ── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-[#1B2B6B] font-black">
              {editing ? "تعديل بيانات الشريك" : "إضافة شريك جديد"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 mt-2">
            {/* Logo upload */}
            <div>
              <Label className="text-xs font-bold text-slate-600 mb-2 block">شعار الجهة</Label>
              <div className="flex items-start gap-4">
                {/* Preview */}
                <div className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {form.logoUrl ? (
                    <img src={form.logoUrl} alt="" className="w-full h-full object-contain p-2" />
                  ) : (
                    <ImageOff className="w-7 h-7 text-slate-300" />
                  )}
                </div>
                <div className="flex-1">
                  <ImageUpload
                    value={form.logoUrl ?? ""}
                    onChange={url => setForm(f => ({ ...f, logoUrl: url }))}
                    label="رفع الشعار"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">PNG شفاف مفضل • الأبعاد المثالية: 200×200</p>
                  {form.logoUrl && (
                    <input
                      value={form.logoUrl}
                      onChange={e => setForm(f => ({ ...f, logoUrl: e.target.value }))}
                      placeholder="أو أدخل رابط الشعار مباشرة"
                      className={`${stitchInputCls} text-xs mt-2`}
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">اسم الجهة (عربي) *</Label>
                <input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder="مثال: وزارة الداخلية"
                  className={stitchInputCls}
                />
              </div>
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">الاسم (إنجليزي)</Label>
                <input
                  value={form.nameEn ?? ""}
                  onChange={e => setForm(f => ({ ...f, nameEn: e.target.value }))}
                  placeholder="Ministry of Interior"
                  className={stitchInputCls}
                  dir="ltr"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">تصنيف الجهة</Label>
                <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v }))}>
                  <SelectTrigger className={stitchInputCls}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs font-bold text-slate-600 mb-1.5 block">الموقع الإلكتروني</Label>
                <input
                  value={form.websiteUrl ?? ""}
                  onChange={e => setForm(f => ({ ...f, websiteUrl: e.target.value }))}
                  placeholder="https://example.gov.sa"
                  className={stitchInputCls}
                  dir="ltr"
                />
              </div>
            </div>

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
                <Select
                  value={form.active ? "active" : "inactive"}
                  onValueChange={v => setForm(f => ({ ...f, active: v === "active" }))}
                >
                  <SelectTrigger className={stitchInputCls}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">● نشط — يظهر في الموقع</SelectItem>
                    <SelectItem value="inactive">○ موقوف — مخفي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs font-bold text-slate-600 mb-1.5 block">وصف مختصر (اختياري)</Label>
              <textarea
                value={form.description ?? ""}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="وصف مختصر عن طبيعة الشراكة..."
                rows={2}
                className={`${stitchInputCls} resize-none`}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 bg-[#C8973B] text-white py-3 rounded-xl font-black hover:bg-[#b8832a] transition-colors disabled:opacity-50"
              >
                {isSaving ? "جاري الحفظ..." : editing ? "حفظ التعديلات" : "إضافة الشريك"}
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
