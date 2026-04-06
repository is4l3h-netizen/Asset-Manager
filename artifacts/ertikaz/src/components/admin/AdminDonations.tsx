import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { HandCoins, Download, TrendingUp, Users, CheckCircle2, Clock } from "lucide-react";
import { format } from "date-fns";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

const statusOptions = [
  { value: "all", label: "الكل" },
  { value: "paid", label: "مدفوع" },
  { value: "pending", label: "معلق" },
  { value: "failed", label: "فشل" },
];

function statusBadge(status: string) {
  if (status === "paid") return <Badge className="bg-green-100 text-green-700 border-0">مدفوع</Badge>;
  if (status === "pending") return <Badge className="bg-yellow-100 text-yellow-700 border-0">معلق</Badge>;
  if (status === "failed") return <Badge className="bg-red-100 text-red-700 border-0">فشل</Badge>;
  return <Badge variant="outline">{status}</Badge>;
}

async function fetchDonations(status: string, page: number) {
  const r = await fetch(`${API_BASE}/admin/donations?status=${status}&page=${page}&limit=20`, {
    headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
  });
  if (!r.ok) throw new Error("فشل جلب البيانات");
  return r.json();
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
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[hsl(228_57%_22%)]">إدارة التبرعات</h1>
          <p className="text-gray-400 text-sm mt-1">متابعة التبرعات وتصدير التقارير</p>
        </div>
        <Button onClick={handleExport} variant="outline" className="gap-2 border-[hsl(228_57%_22%)] text-[hsl(228_57%_22%)]">
          <Download className="w-4 h-4" />
          تصدير CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={HandCoins} label="إجمالي التبرعات" value={stats.totalDonations ?? 0} color="blue" />
        <StatCard icon={CheckCircle2} label="مدفوعة" value={stats.paidDonations ?? 0} color="green" />
        <StatCard icon={TrendingUp} label="الإجمالي (ريال)" value={(stats.totalAmountSar ?? 0).toLocaleString("ar-SA")} color="gold" />
        <StatCard icon={Clock} label="معلقة أو فشل" value={(stats.totalDonations ?? 0) - (stats.paidDonations ?? 0)} color="orange" />
      </div>

      {/* By Project */}
      {stats.byProject && stats.byProject.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base font-bold text-[hsl(228_57%_22%)]">التبرعات حسب المشروع</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.byProject.map((p: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">{p.title}</span>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-500">{p.count} متبرع</span>
                    <span className="font-bold text-[hsl(228_57%_22%)]">{p.amount.toLocaleString("ar-SA")} ر.س</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Donations Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-[hsl(228_57%_22%)]">قائمة التبرعات</CardTitle>
          <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-36 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-gray-400">جارٍ التحميل...</div>
          ) : items.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <HandCoins className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>لا توجد تبرعات بعد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">المتبرع</TableHead>
                    <TableHead className="text-right">المشروع</TableHead>
                    <TableHead className="text-right">المبلغ</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">طريقة الدفع</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((d: any) => (
                    <TableRow key={d.id}>
                      <TableCell>
                        <div className="font-medium text-gray-800">{d.isAnonymous ? "مجهول" : d.donorName}</div>
                        {!d.isAnonymous && <div className="text-xs text-gray-400">{d.donorEmail}</div>}
                      </TableCell>
                      <TableCell className="text-gray-600 text-sm">{d.projectTitle || "—"}</TableCell>
                      <TableCell className="font-bold text-[hsl(228_57%_22%)]">{d.amountSar.toLocaleString("ar-SA")} ر.س</TableCell>
                      <TableCell>{statusBadge(d.status)}</TableCell>
                      <TableCell className="text-gray-500 text-sm">{d.paymentMethod || "—"}</TableCell>
                      <TableCell className="text-gray-400 text-xs">
                        {format(new Date(d.createdAt), "yyyy/MM/dd")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {(data?.total || 0) > 20 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>السابق</Button>
              <span className="text-sm text-gray-400">صفحة {page}</span>
              <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={items.length < 20}>التالي</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: any; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    gold: "bg-amber-50 text-amber-600",
    orange: "bg-orange-50 text-orange-600",
  };
  return (
    <Card>
      <CardContent className="pt-5 pb-5">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colors[color] || "bg-gray-50 text-gray-600"}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-gray-400">{label}</p>
            <p className="text-xl font-black text-gray-800">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
