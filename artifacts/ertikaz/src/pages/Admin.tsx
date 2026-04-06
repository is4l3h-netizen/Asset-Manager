import { useState, type ReactNode } from "react";
import {
  useGetImpactStats,
  useGetProjectsByStatus,
  useListProjects,
  useListNews,
  useCreateProject,
  useDeleteProject,
  useUpdateProject,
  useCreateNews,
  useDeleteNews,
  useUpdateNews,
  useGetRecentActivity,
  useHealthCheck,
  CreateProjectBodyStatus,
  setAuthTokenGetter
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  Lock, Plus, Trash2, Edit, Activity, CheckCircle2, XCircle,
  Briefcase, FileText, FolderOpen, TrendingUp, Users as UsersIcon,
  BarChart3, Globe, ArrowLeft
} from "lucide-react";
import { format } from "date-fns";
import AdminSettings from "@/components/admin/AdminSettings";
import AdminContact from "@/components/admin/AdminContact";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminGovernance from "@/components/admin/AdminGovernance";
import AdminDonations from "@/components/admin/AdminDonations";
import AdminVolunteers from "@/components/admin/AdminVolunteers";
import AdminPartners from "@/components/admin/AdminPartners";
import RichEditor from "@/components/admin/RichEditor";
import ImageUpload from "@/components/admin/ImageUpload";
import { AdminLayout } from "@/components/admin/AdminLayout";

const ADMIN_TOKEN = "ertikaz-admin-2024";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "admin" && password === "ertikaz2024") {
      setAuthTokenGetter(() => ADMIN_TOKEN);
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("اسم المستخدم أو كلمة المرور غير صحيحة");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUsername("");
    setPassword("");
    setActiveTab("dashboard");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex" dir="rtl" style={{ background: "hsl(228 57% 17%)" }}>
        {/* Left decorative panel */}
        <div className="hidden lg:flex lg:w-[45%] flex-col justify-between p-12 relative overflow-hidden">
          <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <img src="/logo-nobg.png" alt="" className="w-12 h-12 object-contain" />
              <div>
                <div className="text-white font-black text-xl">ارتكاز</div>
                <div className="text-white/40 text-xs">للمخاطر والأزمات</div>
              </div>
            </div>
            <h1 className="text-4xl font-black text-white leading-snug mb-4">
              لوحة التحكم<br />
              <span style={{ color: "hsl(37 66% 60%)" }}>الإدارية</span>
            </h1>
            <p className="text-white/50 text-base leading-relaxed max-w-sm">
              نظام متكامل لإدارة محتوى منصة ارتكاز — المشاريع والأخبار والحوكمة والإعدادات.
            </p>
          </div>
          <div className="relative z-10 flex flex-col gap-4">
            {[
              { icon: Briefcase, label: "إدارة المشاريع والمبادرات" },
              { icon: FileText, label: "المركز الإعلامي والأخبار" },
              { icon: BarChart3, label: "التقارير والإحصائيات" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 text-white/50 text-sm">
                <div className="w-8 h-8 rounded-lg bg-white/[0.07] flex items-center justify-center">
                  <Icon className="w-4 h-4 text-white/60" />
                </div>
                {label}
              </div>
            ))}
          </div>
        </div>

        {/* Login form */}
        <div className="flex-1 flex items-center justify-center p-6 bg-[hsl(220_20%_97%)]">
          <div className="w-full max-w-sm">
            <div className="text-center mb-8">
              <div className="w-14 h-14 rounded-2xl bg-[hsl(228_57%_22%)] flex items-center justify-center mx-auto mb-4 shadow-lg">
                <Lock className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">تسجيل الدخول</h2>
              <p className="text-gray-500 text-sm mt-1">أدخل بيانات الدخول للمتابعة</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {loginError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                  <XCircle className="w-4 h-4 shrink-0" />
                  {loginError}
                </div>
              )}
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">اسم المستخدم</Label>
                <Input
                  dir="ltr"
                  autoComplete="username"
                  className="h-11 border-gray-200 focus:border-[hsl(228_57%_22%)] focus:ring-[hsl(228_57%_22%)]"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-gray-700 font-medium">كلمة المرور</Label>
                <Input
                  type="password"
                  dir="ltr"
                  autoComplete="current-password"
                  className="h-11 border-gray-200 focus:border-[hsl(228_57%_22%)] focus:ring-[hsl(228_57%_22%)]"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                className="w-full h-11 text-base font-semibold bg-[hsl(228_57%_22%)] hover:bg-[hsl(228_57%_18%)]"
              >
                دخول إلى لوحة التحكم
              </Button>
            </form>

            <div className="mt-8 text-center">
              <a href="/" className="text-sm text-gray-400 hover:text-gray-700 flex items-center justify-center gap-1 transition-colors">
                <ArrowLeft className="w-3 h-3" />
                العودة إلى الموقع الرئيسي
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onLogout={handleLogout}
    >
      {activeTab === "dashboard" && <DashboardOverview />}
      {activeTab === "projects" && <ProjectsAdmin />}
      {activeTab === "news" && <NewsAdmin />}
      {activeTab === "governance" && <AdminGovernance />}
      {activeTab === "partners" && <AdminPartners />}
      {activeTab === "contact" && <AdminContact />}
      {activeTab === "donations" && <AdminDonations />}
      {activeTab === "volunteers" && <AdminVolunteers />}
      {activeTab === "users" && <AdminUsers />}
      {activeTab === "settings" && <AdminSettings />}
    </AdminLayout>
  );
}

function DashboardOverview() {
  const { data: stats } = useGetImpactStats();
  const { data: projectStatus } = useGetProjectsByStatus();
  const { data: health } = useHealthCheck();
  const { data: activity } = useGetRecentActivity({ limit: 6 });

  const statCards = [
    { label: "إجمالي المشاريع", value: stats?.totalProjects ?? "—", icon: Briefcase, accent: "#1B2B6B", lightBg: "#EEF1FB" },
    { label: "إجمالي المستفيدين", value: stats?.totalBeneficiaries?.toLocaleString("ar-SA") ?? "—", icon: UsersIcon, accent: "#C8973B", lightBg: "#FBF4E8" },
    { label: "الجلسات التدريبية", value: stats?.totalTrainingSessions ?? "—", icon: TrendingUp, accent: "#10b981", lightBg: "#ecfdf5" },
    { label: "الأخبار المنشورة", value: stats?.totalNewsArticles ?? "—", icon: FileText, accent: "#8b5cf6", lightBg: "#f5f3ff" },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-black text-[#1B2B6B] mb-1">نظرة عامة</h2>
          <p className="text-slate-400 text-sm">ملخص أداء المنصة والمحتوى</p>
        </div>
        <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded-xl font-bold ${health?.status === "ok" ? "text-emerald-700 bg-emerald-50" : "text-red-600 bg-red-50"}`}>
          {health?.status === "ok"
            ? <><CheckCircle2 className="w-3.5 h-3.5" /> النظام يعمل</>
            : <><XCircle className="w-3.5 h-3.5" /> خلل في النظام</>
          }
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl p-6 shadow-[0_2px_24px_rgba(27,43,107,0.06)] hover:shadow-[0_4px_32px_rgba(27,43,107,0.10)] transition-shadow">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4" style={{ background: card.lightBg }}>
              <card.icon className="w-5 h-5" style={{ color: card.accent }} />
            </div>
            <div className="text-3xl font-black mb-1" style={{ color: card.accent }}>{card.value}</div>
            <div className="text-xs text-slate-400 font-medium">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Project Status + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Project status */}
        <div className="lg:col-span-2 space-y-5">
          <h3 className="text-sm font-black text-[#1B2B6B] uppercase tracking-wider">حالة المشاريع</h3>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "جارٍ التنفيذ", value: projectStatus?.active ?? 0, color: "#1B2B6B", bg: "#EEF1FB" },
              { label: "مكتمل", value: projectStatus?.completed ?? 0, color: "#10b981", bg: "#ecfdf5" },
              { label: "قادم", value: projectStatus?.upcoming ?? 0, color: "#C8973B", bg: "#FBF4E8" },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-2xl p-5 text-center shadow-[0_2px_16px_rgba(27,43,107,0.06)]">
                <div className="text-3xl font-black mb-1" style={{ color: s.color }}>{s.value}</div>
                <div className="text-xs text-slate-400 font-medium">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-3">
            <a href="/" target="_blank" className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-[0_2px_12px_rgba(27,43,107,0.05)] hover:shadow-[0_4px_20px_rgba(27,43,107,0.10)] transition-all text-sm font-bold text-[#1B2B6B]">
              <Globe className="w-5 h-5 text-[#C8973B]" />
              <span>عرض الموقع العام</span>
            </a>
            <a href={`${import.meta.env.BASE_URL}api/sitemap.xml`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-4 bg-white rounded-xl shadow-[0_2px_12px_rgba(27,43,107,0.05)] hover:shadow-[0_4px_20px_rgba(27,43,107,0.10)] transition-all text-sm font-bold text-[#1B2B6B]">
              <BarChart3 className="w-5 h-5 text-[#C8973B]" />
              <span>خريطة الموقع XML</span>
            </a>
          </div>
        </div>

        {/* Activity feed */}
        <div>
          <h3 className="text-sm font-black text-[#1B2B6B] uppercase tracking-wider mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#C8973B]" />
            آخر النشاطات
          </h3>
          <div className="bg-white rounded-2xl shadow-[0_2px_24px_rgba(27,43,107,0.06)] overflow-hidden">
            {activity?.map((item: any, idx: number) => (
              <div key={item.id} className={`flex gap-3 px-4 py-3.5 hover:bg-[#F4F5F8] transition-colors ${idx !== 0 ? "border-t border-[#F4F5F8]" : ""}`}>
                <div className="w-7 h-7 rounded-full bg-[#EEF1FB] flex items-center justify-center shrink-0 mt-0.5">
                  {item.type === "project" && <Briefcase className="w-3.5 h-3.5 text-[#1B2B6B]" />}
                  {item.type === "news" && <FileText className="w-3.5 h-3.5 text-[#1B2B6B]" />}
                  {item.type === "governance" && <FolderOpen className="w-3.5 h-3.5 text-[#1B2B6B]" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#1B2B6B] line-clamp-1">{item.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{format(new Date(item.createdAt), "dd/MM/yyyy")}</p>
                </div>
              </div>
            ))}
            {!activity?.length && (
              <div className="px-4 py-10 text-center text-slate-400 text-sm">لا توجد نشاطات حديثة</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between mb-7">
      <div>
        <h2 className="text-3xl font-black text-[#1B2B6B] mb-1">{title}</h2>
        {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function ProjectsAdmin() {
  const { data: projects } = useListProjects({ limit: 100 });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "", description: "", content: "", category: "", targetAudience: "", goals: "",
    status: "active" as CreateProjectBodyStatus, imageUrl: "",
    donationEnabled: false, donationUrl: "", donationAmount: 0, metaTitle: "", metaDescription: "",
    beneficiariesCount: 0, trainingSessionsCount: 0, completionPercentage: 0,
  });

  const reset = () => setFormData({
    title: "", description: "", content: "", category: "", targetAudience: "", goals: "",
    status: "active", imageUrl: "", donationEnabled: false, donationUrl: "", donationAmount: 0,
    metaTitle: "", metaDescription: "", beneficiariesCount: 0, trainingSessionsCount: 0, completionPercentage: 0,
  });

  const deleteMutation = useDeleteProject({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/projects"] }); toast({ title: "تم الحذف بنجاح" }); } } });
  const createMutation = useCreateProject({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/projects"] }); toast({ title: "تمت الإضافة بنجاح" }); setIsOpen(false); reset(); } } });
  const updateMutation = useUpdateProject({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/projects"] }); toast({ title: "تم التحديث بنجاح" }); setIsOpen(false); setEditItem(null); reset(); } } });

  const openEdit = (p: any) => {
    setEditItem(p);
    setFormData({ title: p.title || "", description: p.description || "", content: p.content || "", category: p.category || "", targetAudience: p.targetAudience || "", goals: p.goals || "", status: p.status || "active", imageUrl: p.imageUrl || "", donationEnabled: p.donationEnabled || false, donationUrl: p.donationUrl || "", donationAmount: p.donationAmount || 0, metaTitle: p.metaTitle || "", metaDescription: p.metaDescription || "", beneficiariesCount: p.beneficiariesCount || 0, trainingSessionsCount: p.trainingSessionsCount || 0, completionPercentage: p.completionPercentage || 0 });
    setIsOpen(true);
  };
  const openCreate = () => { setEditItem(null); reset(); setIsOpen(true); };
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); editItem ? updateMutation.mutate({ id: editItem.id, data: formData }) : createMutation.mutate({ data: formData }); };

  const statusMap: Record<string, { label: string; className: string }> = {
    active: { label: "جارٍ التنفيذ", className: "bg-blue-100 text-blue-800" },
    completed: { label: "مكتمل", className: "bg-green-100 text-green-800" },
    upcoming: { label: "قادم", className: "bg-orange-100 text-orange-800" },
  };

  return (
    <div>
      <SectionHeader
        title="المشاريع والمبادرات"
        subtitle={`${projects?.items.length ?? 0} مشروع إجمالاً`}
        action={
          <Button onClick={openCreate} className="bg-[#C8973B] hover:bg-[#b8872b] text-white rounded-xl px-5 font-bold shadow-lg shadow-[#C8973B]/20">
            <Plus className="w-4 h-4 ml-2" /> إضافة مشروع
          </Button>
        }
      />

      <Dialog open={isOpen} onOpenChange={v => { setIsOpen(v); if (!v) { setEditItem(null); reset(); } }}>
        <DialogContent dir="rtl" className="max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{editItem ? "تعديل المشروع" : "إضافة مشروع جديد"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <Label className="font-medium">عنوان المشروع *</Label>
                <Input value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} required className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="font-medium">التصنيف *</Label>
                <Input value={formData.category} onChange={e => setFormData(p => ({ ...p, category: e.target.value }))} required className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="font-medium">الحالة</Label>
                <Select value={formData.status} onValueChange={v => setFormData(p => ({ ...p, status: v as CreateProjectBodyStatus }))}>
                  <SelectTrigger className="h-10"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">جارٍ التنفيذ</SelectItem>
                    <SelectItem value="completed">مكتمل</SelectItem>
                    <SelectItem value="upcoming">قادم</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label className="font-medium">الوصف المختصر *</Label>
                <Textarea value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} rows={2} required />
              </div>
              <div className="space-y-1.5">
                <Label className="font-medium">الفئة المستهدفة *</Label>
                <Input value={formData.targetAudience} onChange={e => setFormData(p => ({ ...p, targetAudience: e.target.value }))} required className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="font-medium">الأهداف *</Label>
                <Input value={formData.goals} onChange={e => setFormData(p => ({ ...p, goals: e.target.value }))} required className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="font-medium">عدد المستفيدين</Label>
                <Input type="number" value={formData.beneficiariesCount} onChange={e => setFormData(p => ({ ...p, beneficiariesCount: parseInt(e.target.value) || 0 }))} className="h-10" dir="ltr" />
              </div>
              <div className="space-y-1.5">
                <Label className="font-medium">نسبة الإنجاز (%)</Label>
                <Input type="number" min={0} max={100} value={formData.completionPercentage} onChange={e => setFormData(p => ({ ...p, completionPercentage: parseInt(e.target.value) || 0 }))} className="h-10" dir="ltr" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="font-medium">المحتوى التفصيلي</Label>
              <RichEditor value={formData.content} onChange={v => setFormData(p => ({ ...p, content: v }))} placeholder="أضف وصفاً تفصيلياً للمشروع..." />
            </div>

            <div className="space-y-1.5">
              <Label className="font-medium">صورة المشروع</Label>
              <ImageUpload value={formData.imageUrl} onChange={url => setFormData(p => ({ ...p, imageUrl: url }))} />
            </div>

            {/* Donation */}
            <div className="border border-green-200 rounded-xl p-4 space-y-3 bg-green-50/40">
              <div className="flex items-center gap-3">
                <input type="checkbox" id="don-en" checked={formData.donationEnabled} onChange={e => setFormData(p => ({ ...p, donationEnabled: e.target.checked }))} className="w-4 h-4 accent-green-600" />
                <Label htmlFor="don-en" className="font-semibold text-green-900 cursor-pointer">تفعيل زر التبرع عبر ميسر</Label>
              </div>
              {formData.donationEnabled && (
                <div className="space-y-2">
                  <Label className="text-sm">المبلغ الافتراضي (ريال)</Label>
                  <Input type="number" min={0} value={formData.donationAmount || ""} onChange={e => setFormData(p => ({ ...p, donationAmount: parseInt(e.target.value) || 0 }))} dir="ltr" placeholder="100" className="h-9 w-40" />
                  <p className="text-xs text-green-700">اتركه فارغاً لاستخدام المبلغ الافتراضي من إعدادات ميسر</p>
                </div>
              )}
            </div>

            {/* SEO */}
            <div className="border border-gray-200 rounded-xl p-4 space-y-3">
              <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[hsl(37_66%_47%)]" />
                إعدادات SEO
              </h4>
              <div className="space-y-1.5">
                <Label className="text-sm">عنوان الصفحة (اختياري)</Label>
                <Input value={formData.metaTitle} onChange={e => setFormData(p => ({ ...p, metaTitle: e.target.value }))} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">وصف الصفحة (اختياري)</Label>
                <Textarea value={formData.metaDescription} onChange={e => setFormData(p => ({ ...p, metaDescription: e.target.value }))} rows={2} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="bg-[#C8973B] hover:bg-[#b8872b] text-white rounded-xl min-w-24 font-bold">
                {createMutation.isPending || updateMutation.isPending ? "جاري الحفظ..." : "حفظ"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Card className="border-0 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50/70">
              <TableHead className="text-right font-semibold text-gray-700">عنوان المشروع</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">التصنيف</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">الحالة</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">التبرع</TableHead>
              <TableHead className="text-right font-semibold text-gray-700 w-24">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects?.items.map(project => (
              <TableRow key={project.id} className="hover:bg-gray-50/50">
                <TableCell className="font-medium text-gray-900">{project.title}</TableCell>
                <TableCell className="text-gray-600 text-sm">{project.category}</TableCell>
                <TableCell>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusMap[project.status]?.className}`}>
                    {statusMap[project.status]?.label}
                  </span>
                </TableCell>
                <TableCell>
                  {(project as any).donationEnabled
                    ? <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">مفعّل</span>
                    : <span className="text-gray-300 text-sm">—</span>
                  }
                </TableCell>
                <TableCell>
                  <div className="flex gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => openEdit(project)} className="h-8 w-8 p-0">
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-red-500 border-red-200 hover:bg-red-50"
                      onClick={() => { if (confirm("هل تريد حذف هذا المشروع نهائياً؟")) deleteMutation.mutate({ id: project.id }); }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {!projects?.items.length && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-gray-400">لا توجد مشاريع بعد</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

function NewsAdmin() {
  const { data: news } = useListNews({ limit: 100 });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "", content: "", summary: "", category: "", imageUrl: "",
    publishedAt: new Date().toISOString(), featured: false, metaTitle: "", metaDescription: "",
  });

  const reset = () => setFormData({ title: "", content: "", summary: "", category: "", imageUrl: "", publishedAt: new Date().toISOString(), featured: false, metaTitle: "", metaDescription: "" });

  const deleteMutation = useDeleteNews({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/news"] }); toast({ title: "تم الحذف بنجاح" }); } } });
  const createMutation = useCreateNews({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/news"] }); toast({ title: "تمت الإضافة بنجاح" }); setIsOpen(false); reset(); } } });
  const updateMutation = useUpdateNews({ mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/news"] }); toast({ title: "تم التحديث بنجاح" }); setIsOpen(false); setEditItem(null); reset(); } } });

  const openEdit = (a: any) => { setEditItem(a); setFormData({ title: a.title || "", content: a.content || "", summary: a.summary || "", category: a.category || "", imageUrl: a.imageUrl || "", publishedAt: a.publishedAt || new Date().toISOString(), featured: a.featured || false, metaTitle: a.metaTitle || "", metaDescription: a.metaDescription || "" }); setIsOpen(true); };
  const openCreate = () => { setEditItem(null); reset(); setIsOpen(true); };
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); editItem ? updateMutation.mutate({ id: editItem.id, data: formData }) : createMutation.mutate({ data: formData }); };

  return (
    <div>
      <SectionHeader
        title="المركز الإعلامي"
        subtitle={`${news?.items.length ?? 0} خبر ومقالة`}
        action={
          <Button onClick={openCreate} className="bg-[#C8973B] hover:bg-[#b8872b] text-white rounded-xl px-5 font-bold shadow-lg shadow-[#C8973B]/20">
            <Plus className="w-4 h-4 ml-2" /> إضافة خبر
          </Button>
        }
      />

      <Dialog open={isOpen} onOpenChange={v => { setIsOpen(v); if (!v) { setEditItem(null); reset(); } }}>
        <DialogContent dir="rtl" className="max-w-2xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">{editItem ? "تعديل الخبر" : "إضافة خبر جديد"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-5 mt-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-2">
                <Label className="font-medium">عنوان الخبر *</Label>
                <Input value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} required className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="font-medium">التصنيف *</Label>
                <Input value={formData.category} onChange={e => setFormData(p => ({ ...p, category: e.target.value }))} required className="h-10" />
              </div>
              <div className="space-y-1.5">
                <Label className="font-medium">تاريخ النشر</Label>
                <Input type="date" value={formData.publishedAt.substring(0, 10)} onChange={e => setFormData(p => ({ ...p, publishedAt: new Date(e.target.value).toISOString() }))} dir="ltr" className="h-10" />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label className="font-medium">الملخص *</Label>
                <Textarea value={formData.summary} onChange={e => setFormData(p => ({ ...p, summary: e.target.value }))} rows={2} required />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="font-medium">المحتوى الكامل *</Label>
              <RichEditor value={formData.content} onChange={v => setFormData(p => ({ ...p, content: v }))} placeholder="أضف محتوى الخبر..." />
            </div>
            <div className="space-y-1.5">
              <Label className="font-medium">صورة الخبر</Label>
              <ImageUpload value={formData.imageUrl} onChange={url => setFormData(p => ({ ...p, imageUrl: url }))} />
            </div>
            <div className="flex items-center gap-2.5">
              <input type="checkbox" id="featured" checked={formData.featured} onChange={e => setFormData(p => ({ ...p, featured: e.target.checked }))} className="w-4 h-4 accent-[hsl(37_66%_47%)]" />
              <Label htmlFor="featured" className="cursor-pointer">تمييز الخبر (يظهر في الصفحة الرئيسية)</Label>
            </div>
            <div className="border border-gray-200 rounded-xl p-4 space-y-3">
              <h4 className="font-semibold text-sm text-gray-700 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[hsl(37_66%_47%)]" />
                إعدادات SEO
              </h4>
              <div className="space-y-1.5">
                <Label className="text-sm">عنوان الصفحة (اختياري)</Label>
                <Input value={formData.metaTitle} onChange={e => setFormData(p => ({ ...p, metaTitle: e.target.value }))} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">وصف الصفحة (اختياري)</Label>
                <Textarea value={formData.metaDescription} onChange={e => setFormData(p => ({ ...p, metaDescription: e.target.value }))} rows={2} />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="bg-[#C8973B] hover:bg-[#b8872b] text-white rounded-xl min-w-24 font-bold">
                {createMutation.isPending || updateMutation.isPending ? "جاري الحفظ..." : "حفظ"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Card className="border-0 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50/70">
              <TableHead className="text-right font-semibold text-gray-700">عنوان الخبر</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">التصنيف</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">تاريخ النشر</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">مميز</TableHead>
              <TableHead className="text-right font-semibold text-gray-700 w-24">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {news?.items.map(article => (
              <TableRow key={article.id} className="hover:bg-gray-50/50">
                <TableCell className="font-medium text-gray-900 max-w-xs">
                  <span className="line-clamp-1">{article.title}</span>
                </TableCell>
                <TableCell className="text-gray-600 text-sm">{article.category}</TableCell>
                <TableCell className="text-gray-600 text-sm" dir="ltr">{format(new Date(article.publishedAt), "dd/MM/yyyy")}</TableCell>
                <TableCell>
                  {article.featured
                    ? <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">مميز</span>
                    : <span className="text-gray-300 text-sm">—</span>
                  }
                </TableCell>
                <TableCell>
                  <div className="flex gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => openEdit(article)} className="h-8 w-8 p-0">
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 w-8 p-0 text-red-500 border-red-200 hover:bg-red-50"
                      onClick={() => { if (confirm("هل تريد حذف هذا الخبر نهائياً؟")) deleteMutation.mutate({ id: article.id }); }}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {!news?.items.length && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-gray-400">لا توجد أخبار بعد</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
