import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  HeartHandshake, Download, Users, CheckCircle2,
  Clock, XCircle, Eye, ChevronRight, ChevronLeft
} from "lucide-react";
import { format } from "date-fns";
import { AdminPageHeader, AdminCard, stitchInputCls } from "./AdminLayout";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN ?? "ertikaz-admin-dev-only";

const STATUS_OPTIONS = [
  { value: "all", label: "الكل" },
  { value: "pending", label: "قيد المراجعة" },
  { value: "approved", label: "مقبول" },
  { value: "rejected", label: "مرفوض" },
];

function statusBadge(status: string) {
  if (status === "approved") return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">مقبول</span>;
  if (status === "pending")  return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">قيد المراجعة</span>;
  if (status === "rejected") return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">مرفوض</span>;
  return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>;
}

async function fetchVolunteers(status: string, page: number) {
  const r = await fetch(`${API_BASE}/admin/volunteers?status=${status}&page=${page}&limit=25`, {
    headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
  });
  if (!r.ok) throw new Error("فشل جلب البيانات");
  return r.json();
}

async function patchVolunteer(id: number, body: Record<string, any>) {
  const r = await fetch(`${API_BASE}/admin/volunteers/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${ADMIN_TOKEN}` },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error("فشل التحديث");
  return r.json();
}

function StatCard({ icon: Icon, label, value, accent, lightBg }: {
  icon: any; label: string; value: any; accent: string; lightBg: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-[0_2px_24px_rgba(27,43,107,0.06)]">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: lightBg }}>
        <Icon className="w-5 h-5" style={{ color: accent }} />
      </div>
      <div className="text-2xl font-black mb-0.5" style={{ color: accent }}>{value}</div>
      <div className="text-xs text-slate-400 font-medium">{label}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{label}</p>
      <p className="text-sm font-bold text-[#1B2B6B]">{value || "—"}</p>
    </div>
  );
}

export default function AdminVolunteers() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<any>(null);
  const [notes, setNotes] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["/api/admin/volunteers", statusFilter, page],
    queryFn: () => fetchVolunteers(statusFilter, page),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...body }: { id: number; status?: string; notes?: string }) =>
      patchVolunteer(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/volunteers"] });
      toast({ title: "✓ تم تحديث الحالة بنجاح" });
      setSelected(null);
    },
  });

  const handleExport = async () => {
    const res = await fetch(`${API_BASE}/admin/volunteers/export`, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
    });
    if (!res.ok) { toast({ title: "خطأ في التصدير", variant: "destructive" }); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `volunteers_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const items = data?.items || [];
  const stats = data?.stats || {};

  return (
    <div dir="rtl">
      <div className="flex items-start justify-between mb-8">
        <AdminPageHeader title="طلبات التطوع" subtitle="مراجعة وإدارة طلبات المتطوعين" />
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-[#1B2B6B] hover:bg-[#F4F5F8] transition-colors shadow-sm mt-1"
        >
          <Download className="w-4 h-4 text-[#C8973B]" />
          تصدير CSV
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-7">
        <StatCard icon={Users}        label="إجمالي الطلبات" value={stats.total ?? 0}    accent="#1B2B6B" lightBg="#EEF1FB" />
        <StatCard icon={Clock}        label="قيد المراجعة"   value={stats.pending ?? 0}  accent="#f59e0b" lightBg="#fffbeb" />
        <StatCard icon={CheckCircle2} label="مقبولون"        value={stats.approved ?? 0} accent="#10b981" lightBg="#ecfdf5" />
        <StatCard icon={XCircle}      label="مرفوضون"        value={stats.rejected ?? 0} accent="#ef4444" lightBg="#fef2f2" />
      </div>

      {/* Table */}
      <AdminCard>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-black text-[#1B2B6B]">قائمة الطلبات</h3>
          <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-40 h-9 text-sm border-0 bg-[#F2F3F6] rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-[#C8973B] border-t-transparent animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-16">
            <HeartHandshake className="w-12 h-12 mx-auto mb-3 text-slate-200" />
            <p className="text-slate-400 text-sm">لا توجد طلبات تطوع بعد</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#F4F5F8]">
                  {["الاسم", "المدينة", "التخصص", "الخبرة", "الحالة", "التاريخ", ""].map(h => (
                    <th key={h} className="text-right text-xs font-bold text-slate-400 uppercase tracking-wider pb-3 px-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((v: any, idx: number) => (
                  <tr key={v.id} className={`hover:bg-[#F4F5F8] transition-colors ${idx !== 0 ? "border-t border-[#F4F5F8]" : ""}`}>
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#1B2B6B]">{v.fullName}</div>
                      <div className="text-xs text-slate-400">{v.email}</div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-500">{v.city || "—"}</td>
                    <td className="py-3.5 px-3 text-slate-500">{v.specialization || "—"}</td>
                    <td className="py-3.5 px-3 text-slate-400">{v.experienceYears || "—"}</td>
                    <td className="py-3.5 px-3">{statusBadge(v.status)}</td>
                    <td className="py-3.5 px-3 text-slate-400 text-xs">{format(new Date(v.createdAt), "yyyy/MM/dd")}</td>
                    <td className="py-3.5 px-3">
                      <button
                        onClick={() => { setSelected(v); setNotes(v.notes || ""); }}
                        className="flex items-center gap-1.5 text-xs font-bold text-[#1B2B6B] hover:text-[#C8973B] transition-colors px-3 py-1.5 bg-[#F4F5F8] hover:bg-[#FBF4E8] rounded-lg"
                      >
                        <Eye className="w-3.5 h-3.5" /> عرض
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(data?.total || 0) > 25 && (
          <div className="flex items-center justify-between mt-5 pt-5 border-t border-[#F4F5F8]">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="flex items-center gap-1 text-sm font-bold text-[#1B2B6B] disabled:opacity-30 hover:text-[#C8973B] transition-colors">
              <ChevronRight className="w-4 h-4" /> السابق
            </button>
            <span className="text-xs text-slate-400 bg-[#F4F5F8] px-3 py-1.5 rounded-full">صفحة {page}</span>
            <button onClick={() => setPage(p => p + 1)} disabled={items.length < 25}
              className="flex items-center gap-1 text-sm font-bold text-[#1B2B6B] disabled:opacity-30 hover:text-[#C8973B] transition-colors">
              التالي <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </AdminCard>

      {/* Detail Dialog */}
      {selected && (
        <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
          <DialogContent className="max-w-lg" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right font-black text-[#1B2B6B]">تفاصيل طلب التطوع</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4 p-4 bg-[#F4F5F8] rounded-xl">
                <InfoRow label="الاسم" value={selected.fullName} />
                <InfoRow label="الهاتف" value={selected.phone} />
                <InfoRow label="البريد" value={selected.email} />
                <InfoRow label="المدينة" value={selected.city} />
                <InfoRow label="المؤهل" value={selected.qualification} />
                <InfoRow label="التخصص" value={selected.specialization} />
                <InfoRow label="الخبرة" value={selected.experienceYears} />
                <InfoRow label="الساعات أسبوعياً" value={selected.hoursPerWeek} />
                <InfoRow label="مجال التطوع" value={selected.availableDays} />
                <InfoRow label="سبق التطوع" value={selected.previousVolunteer ? "نعم" : "لا"} />
              </div>
              {selected.skills && (
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">المهارات</p>
                  <p className="bg-[#F4F5F8] p-3 rounded-xl text-slate-600 text-sm">{selected.skills}</p>
                </div>
              )}
              {selected.motivation && (
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">سبب التطوع</p>
                  <p className="bg-[#F4F5F8] p-3 rounded-xl text-slate-600 text-sm">{selected.motivation}</p>
                </div>
              )}
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">ملاحظات إدارية</p>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={3}
                  placeholder="أضف ملاحظاتك هنا..."
                  className={stitchInputCls + " resize-none"}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50"
                  onClick={() => updateMutation.mutate({ id: selected.id, status: "approved", notes })}
                  disabled={updateMutation.isPending}
                >
                  <CheckCircle2 className="w-4 h-4" /> قبول الطلب
                </button>
                <button
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 text-sm font-bold rounded-xl transition-colors disabled:opacity-50"
                  onClick={() => updateMutation.mutate({ id: selected.id, status: "rejected", notes })}
                  disabled={updateMutation.isPending}
                >
                  <XCircle className="w-4 h-4" /> رفض
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
