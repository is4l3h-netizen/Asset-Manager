import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { HeartHandshake, Download, Users, CheckCircle2, Clock, XCircle, Eye } from "lucide-react";
import { format } from "date-fns";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

const statusOptions = [
  { value: "all", label: "الكل" },
  { value: "pending", label: "قيد المراجعة" },
  { value: "approved", label: "مقبول" },
  { value: "rejected", label: "مرفوض" },
];

function statusBadge(status: string) {
  if (status === "approved") return <Badge className="bg-green-100 text-green-700 border-0">مقبول</Badge>;
  if (status === "pending") return <Badge className="bg-yellow-100 text-yellow-700 border-0">قيد المراجعة</Badge>;
  if (status === "rejected") return <Badge className="bg-red-100 text-red-700 border-0">مرفوض</Badge>;
  return <Badge variant="outline">{status}</Badge>;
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
      toast({ title: "تم تحديث الحالة بنجاح" });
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
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-[hsl(228_57%_22%)]">طلبات التطوع</h1>
          <p className="text-gray-400 text-sm mt-1">مراجعة وإدارة طلبات المتطوعين</p>
        </div>
        <Button onClick={handleExport} variant="outline" className="gap-2 border-[hsl(228_57%_22%)] text-[hsl(228_57%_22%)]">
          <Download className="w-4 h-4" />
          تصدير CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Users} label="إجمالي الطلبات" value={stats.total ?? 0} color="blue" />
        <StatCard icon={Clock} label="قيد المراجعة" value={stats.pending ?? 0} color="orange" />
        <StatCard icon={CheckCircle2} label="مقبولون" value={stats.approved ?? 0} color="green" />
        <StatCard icon={XCircle} label="مرفوضون" value={stats.rejected ?? 0} color="red" />
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base font-bold text-[hsl(228_57%_22%)]">قائمة الطلبات</CardTitle>
          <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="w-40 h-8 text-sm">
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
              <HeartHandshake className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>لا توجد طلبات تطوع بعد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">الاسم</TableHead>
                    <TableHead className="text-right">المدينة</TableHead>
                    <TableHead className="text-right">التخصص</TableHead>
                    <TableHead className="text-right">الخبرة</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-right">إجراء</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((v: any) => (
                    <TableRow key={v.id}>
                      <TableCell>
                        <div className="font-medium text-gray-800">{v.fullName}</div>
                        <div className="text-xs text-gray-400">{v.email}</div>
                      </TableCell>
                      <TableCell className="text-gray-600 text-sm">{v.city || "—"}</TableCell>
                      <TableCell className="text-gray-600 text-sm">{v.specialization || "—"}</TableCell>
                      <TableCell className="text-gray-500 text-sm">{v.experienceYears || "—"}</TableCell>
                      <TableCell>{statusBadge(v.status)}</TableCell>
                      <TableCell className="text-gray-400 text-xs">
                        {format(new Date(v.createdAt), "yyyy/MM/dd")}
                      </TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="gap-1.5 text-xs"
                          onClick={() => { setSelected(v); setNotes(v.notes || ""); }}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          عرض
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {(data?.total || 0) > 25 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>السابق</Button>
              <span className="text-sm text-gray-400">صفحة {page}</span>
              <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={items.length < 25}>التالي</Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      {selected && (
        <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
          <DialogContent className="max-w-lg" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right font-black text-[hsl(228_57%_22%)]">تفاصيل طلب التطوع</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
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
                  <p className="text-gray-400 text-xs mb-1">المهارات</p>
                  <p className="bg-gray-50 p-3 rounded-lg text-gray-700">{selected.skills}</p>
                </div>
              )}
              {selected.motivation && (
                <div>
                  <p className="text-gray-400 text-xs mb-1">سبب التطوع</p>
                  <p className="bg-gray-50 p-3 rounded-lg text-gray-700">{selected.motivation}</p>
                </div>
              )}
              <div>
                <Label className="text-xs text-gray-400 mb-1 block">ملاحظات إدارية</Label>
                <Textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  rows={3}
                  placeholder="أضف ملاحظاتك هنا..."
                  className="text-sm resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  onClick={() => updateMutation.mutate({ id: selected.id, status: "approved", notes })}
                  disabled={updateMutation.isPending}
                >
                  <CheckCircle2 className="w-4 h-4 ml-2" />
                  قبول الطلب
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                  onClick={() => updateMutation.mutate({ id: selected.id, status: "rejected", notes })}
                  disabled={updateMutation.isPending}
                >
                  <XCircle className="w-4 h-4 ml-2" />
                  رفض
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-gray-400 text-[11px] mb-0.5">{label}</p>
      <p className="font-medium text-gray-700">{value || "—"}</p>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }: { icon: any; label: string; value: any; color: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-red-50 text-red-600",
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
