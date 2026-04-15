import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HandCoins, Download, TrendingUp, CheckCircle2, Clock, ChevronRight, ChevronLeft } from "lucide-react";
import { format } from "date-fns";
import { AdminPageHeader, AdminCard } from "./AdminLayout";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN ?? "ertikaz-admin-dev-only";

const STATUS_OPTIONS = [
  { value: "all", label: "الكل" },
  { value: "paid", label: "مدفوع" },
  { value: "pending", label: "معلق" },
  { value: "failed", label: "فشل" },
];

function statusBadge(status: string) {
  if (status === "paid")    return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">مدفوع</span>;
  if (status === "pending") return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">معلق</span>;
  if (status === "failed")  return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">فشل</span>;
  return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{status}</span>;
}

async function fetchDonations(status: string, page: number) {
  const r = await fetch(`${API_BASE}/admin/donations?status=${status}&page=${page}&limit=20`, {
    headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
  });
  if (!r.ok) throw new Error("فشل جلب البيانات");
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

export default function AdminDonations() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["/api/admin/donations", statusFilter, page],
    queryFn: () => fetchDonations(statusFilter, page),
  });

  const handleExport = async () => {
    const res = await fetch(`${API_BASE}/admin/donations/export`, {
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
    });
    if (!res.ok) { toast({ title: "خطأ في التصدير", variant: "destructive" }); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `donations_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const items = data?.items || [];
  const stats = data?.stats || {};

  return (
    <div dir="rtl">
      <div className="flex items-start justify-between mb-8">
        <AdminPageHeader title="إدارة التبرعات" subtitle="متابعة التبرعات وتصدير التقارير" />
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
        <StatCard icon={HandCoins} label="إجمالي التبرعات" value={stats.totalDonations ?? 0} accent="#1B2B6B" lightBg="#EEF1FB" />
        <StatCard icon={CheckCircle2} label="مدفوعة" value={stats.paidDonations ?? 0} accent="#10b981" lightBg="#ecfdf5" />
        <StatCard icon={TrendingUp} label="الإجمالي (ريال)" value={`${(stats.totalAmountSar ?? 0).toLocaleString("ar-SA")} ر.س`} accent="#C8973B" lightBg="#FBF4E8" />
        <StatCard icon={Clock} label="معلقة أو فشل" value={(stats.totalDonations ?? 0) - (stats.paidDonations ?? 0)} accent="#f59e0b" lightBg="#fffbeb" />
      </div>

      {/* By Project */}
      {stats.byProject && stats.byProject.length > 0 && (
        <AdminCard icon={<TrendingUp className="w-5 h-5" />} title="التبرعات حسب المشروع" className="mb-6">
          <div className="space-y-3">
            {stats.byProject.map((p: any, i: number) => (
              <div key={i} className="flex items-center justify-between p-3.5 bg-[#F4F5F8] rounded-xl">
                <span className="text-sm font-bold text-[#1B2B6B]">{p.title}</span>
                <div className="flex items-center gap-5 text-sm">
                  <span className="text-slate-400">{p.count} متبرع</span>
                  <span className="font-black text-[#C8973B]">{p.amount.toLocaleString("ar-SA")} ر.س</span>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      )}

      {/* Donations Table */}
      <AdminCard>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-black text-[#1B2B6B]">قائمة التبرعات</h3>
          <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-36 h-9 text-sm border-0 bg-[#F2F3F6] rounded-xl">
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
            <HandCoins className="w-12 h-12 mx-auto mb-3 text-slate-200" />
            <p className="text-slate-400 text-sm">لا توجد تبرعات بعد</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#F4F5F8]">
                  {["المتبرع", "المشروع", "المبلغ", "الحالة", "طريقة الدفع", "التاريخ"].map(h => (
                    <th key={h} className="text-right text-xs font-bold text-slate-400 uppercase tracking-wider pb-3 px-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((d: any, idx: number) => (
                  <tr key={d.id} className={`hover:bg-[#F4F5F8] transition-colors ${idx !== 0 ? "border-t border-[#F4F5F8]" : ""}`}>
                    <td className="py-3.5 px-3">
                      <div className="font-bold text-[#1B2B6B]">{d.isAnonymous ? "فاعل خير" : d.donorName}</div>
                      {d.donorPhone && <div className="text-xs text-slate-400 dir-ltr">{d.donorPhone}</div>}
                    </td>
                    <td className="py-3.5 px-3 text-slate-500">{d.projectTitle || "—"}</td>
                    <td className="py-3.5 px-3 font-black text-[#C8973B]">{d.amountSar.toLocaleString("ar-SA")} ر.س</td>
                    <td className="py-3.5 px-3">{statusBadge(d.status)}</td>
                    <td className="py-3.5 px-3 text-slate-400">{d.paymentMethod || "—"}</td>
                    <td className="py-3.5 px-3 text-slate-400 text-xs">{format(new Date(d.createdAt), "yyyy/MM/dd")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {(data?.total || 0) > 20 && (
          <div className="flex items-center justify-between mt-5 pt-5 border-t border-[#F4F5F8]">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="flex items-center gap-1 text-sm font-bold text-[#1B2B6B] disabled:opacity-30 hover:text-[#C8973B] transition-colors"
            >
              <ChevronRight className="w-4 h-4" /> السابق
            </button>
            <span className="text-xs text-slate-400 bg-[#F4F5F8] px-3 py-1.5 rounded-full">صفحة {page}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={items.length < 20}
              className="flex items-center gap-1 text-sm font-bold text-[#1B2B6B] disabled:opacity-30 hover:text-[#C8973B] transition-colors"
            >
              التالي <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
