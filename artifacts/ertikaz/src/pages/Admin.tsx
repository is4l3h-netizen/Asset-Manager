import { useState } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Lock, LayoutDashboard, Briefcase, FileText, Settings, Shield, 
  Plus, Trash2, Edit, Activity, CheckCircle2, XCircle, Mail,
  Users, FolderOpen, Palette, Globe, BarChart3, ExternalLink
} from "lucide-react";
import { format } from "date-fns";
import AdminSettings from "@/components/admin/AdminSettings";
import AdminContact from "@/components/admin/AdminContact";
import AdminUsers from "@/components/admin/AdminUsers";
import AdminGovernance from "@/components/admin/AdminGovernance";
import RichEditor from "@/components/admin/RichEditor";
import ImageUpload from "@/components/admin/ImageUpload";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "admin" && password === "ertikaz2024") {
      setAuthTokenGetter(() => "ertikaz-admin-2024");
      setIsAuthenticated(true);
      setLoginError("");
    } else {
      setLoginError("بيانات الدخول غير صحيحة");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-muted/30">
        <Card className="w-full max-w-md shadow-xl">
          <CardHeader className="text-center pb-8 border-b">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">تسجيل الدخول للنظام</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">نظام إدارة المحتوى - ارتكاز</p>
          </CardHeader>
          <CardContent className="pt-8">
            <form onSubmit={handleLogin} className="space-y-6">
              {loginError && (
                <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm font-medium">
                  {loginError}
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="username">اسم المستخدم</Label>
                <Input id="username" dir="ltr" className="text-right" value={username} onChange={e => setUsername(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <Input id="password" type="password" dir="ltr" className="text-right" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" size="lg">دخول</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <AdminDashboard />;
}

function AdminDashboard() {
  const { data: stats } = useGetImpactStats();
  const { data: projectStatus } = useGetProjectsByStatus();
  const { data: health } = useHealthCheck();
  const { data: activity } = useGetRecentActivity({ limit: 5 });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8 pb-6 border-b border-border">
        <div className="flex items-center gap-4">
          <Shield className="w-10 h-10 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">لوحة تحكم منصة ارتكاز</h1>
            <p className="text-muted-foreground text-sm">نظام إدارة المحتوى الشامل</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm bg-muted px-4 py-2 rounded-full">
          <span>حالة النظام:</span>
          {health?.status === "ok" ? (
            <span className="flex items-center text-green-600 font-bold"><CheckCircle2 className="w-4 h-4 ml-1" /> متصل</span>
          ) : (
            <span className="flex items-center text-destructive font-bold"><XCircle className="w-4 h-4 ml-1" /> غير متصل</span>
          )}
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-8" dir="rtl">
        <TabsList className="bg-muted w-full justify-start overflow-x-auto h-auto p-1 flex-wrap gap-1">
          <TabsTrigger value="dashboard" className="data-[state=active]:bg-background py-2 px-4">
            <LayoutDashboard className="w-4 h-4 ml-2" /> نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="projects" className="data-[state=active]:bg-background py-2 px-4">
            <Briefcase className="w-4 h-4 ml-2" /> المشاريع
          </TabsTrigger>
          <TabsTrigger value="news" className="data-[state=active]:bg-background py-2 px-4">
            <FileText className="w-4 h-4 ml-2" /> الأخبار
          </TabsTrigger>
          <TabsTrigger value="governance" className="data-[state=active]:bg-background py-2 px-4">
            <FolderOpen className="w-4 h-4 ml-2" /> الحوكمة
          </TabsTrigger>
          <TabsTrigger value="contact" className="data-[state=active]:bg-background py-2 px-4">
            <Mail className="w-4 h-4 ml-2" /> الرسائل
          </TabsTrigger>
          <TabsTrigger value="users" className="data-[state=active]:bg-background py-2 px-4">
            <Users className="w-4 h-4 ml-2" /> المستخدمون
          </TabsTrigger>
          <TabsTrigger value="settings" className="data-[state=active]:bg-background py-2 px-4">
            <Settings className="w-4 h-4 ml-2" /> الإعدادات
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard">
          <DashboardOverview stats={stats} projectStatus={projectStatus} activity={activity} />
        </TabsContent>
        <TabsContent value="projects">
          <ProjectsAdmin />
        </TabsContent>
        <TabsContent value="news">
          <NewsAdmin />
        </TabsContent>
        <TabsContent value="governance">
          <AdminGovernance />
        </TabsContent>
        <TabsContent value="contact">
          <AdminContact />
        </TabsContent>
        <TabsContent value="users">
          <AdminUsers />
        </TabsContent>
        <TabsContent value="settings">
          <AdminSettings />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function DashboardOverview({ stats, projectStatus, activity }: { stats: any; projectStatus: any; activity: any }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground mb-2">إجمالي المشاريع</div>
            <div className="text-3xl font-bold text-primary">{stats?.totalProjects || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground mb-2">إجمالي المستفيدين</div>
            <div className="text-3xl font-bold text-accent">{stats?.totalBeneficiaries?.toLocaleString("ar-SA") || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground mb-2">الجلسات التدريبية</div>
            <div className="text-3xl font-bold text-green-600">{stats?.totalTrainingSessions || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-sm font-medium text-muted-foreground mb-2">الأخبار المنشورة</div>
            <div className="text-3xl font-bold">{stats?.totalNewsArticles || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-4">حالة المشاريع</h2>
          <div className="grid grid-cols-3 gap-4">
            <Card className="border-blue-200 bg-blue-50/50">
              <CardContent className="p-6 text-center">
                <div className="text-sm font-medium text-blue-600 mb-1">جارٍ التنفيذ</div>
                <div className="text-2xl font-bold text-blue-700">{projectStatus?.active || 0}</div>
              </CardContent>
            </Card>
            <Card className="border-green-200 bg-green-50/50">
              <CardContent className="p-6 text-center">
                <div className="text-sm font-medium text-green-600 mb-1">مكتمل</div>
                <div className="text-2xl font-bold text-green-700">{projectStatus?.completed || 0}</div>
              </CardContent>
            </Card>
            <Card className="border-orange-200 bg-orange-50/50">
              <CardContent className="p-6 text-center">
                <div className="text-sm font-medium text-orange-600 mb-1">قادم</div>
                <div className="text-2xl font-bold text-orange-700">{projectStatus?.upcoming || 0}</div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <a href="/admin" className="block p-4 border rounded-lg hover:bg-muted/50 transition-colors">
              <Globe size={20} className="text-primary mb-2" />
              <p className="text-sm font-medium">عرض الموقع</p>
              <p className="text-xs text-muted-foreground">الذهاب للموقع العام</p>
            </a>
            <a href={`${import.meta.env.BASE_URL}api/sitemap.xml`} target="_blank" className="block p-4 border rounded-lg hover:bg-muted/50 transition-colors">
              <BarChart3 size={20} className="text-primary mb-2" />
              <p className="text-sm font-medium">خريطة الموقع</p>
              <p className="text-xs text-muted-foreground">sitemap.xml</p>
            </a>
            <div className="block p-4 border rounded-lg bg-green-50/50">
              <CheckCircle2 size={20} className="text-green-600 mb-2" />
              <p className="text-sm font-medium">النظام يعمل</p>
              <p className="text-xs text-muted-foreground">جميع الخدمات متاحة</p>
            </div>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" /> أحدث النشاطات
          </h2>
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {activity?.map((item: any) => (
                  <div key={item.id} className="p-4 flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                      {item.type === "project" && <Briefcase className="w-4 h-4 text-primary" />}
                      {item.type === "news" && <FileText className="w-4 h-4 text-primary" />}
                      {item.type === "governance" && <FolderOpen className="w-4 h-4 text-primary" />}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{item.title}</div>
                      <div className="text-xs text-muted-foreground mt-1">{item.description}</div>
                      <div className="text-xs text-muted-foreground/70 mt-1">{format(new Date(item.createdAt), "dd/MM/yyyy")}</div>
                    </div>
                  </div>
                ))}
                {!activity?.length && (
                  <div className="p-8 text-center text-muted-foreground">لا يوجد نشاطات حديثة</div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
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

  const deleteMutation = useDeleteProject({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
        toast({ title: "تم الحذف بنجاح" });
      }
    }
  });

  const createMutation = useCreateProject({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
        toast({ title: "تمت الإضافة بنجاح" });
        setIsOpen(false);
        reset();
      }
    }
  });

  const updateMutation = useUpdateProject({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
        toast({ title: "تم التحديث بنجاح" });
        setIsOpen(false);
        setEditItem(null);
        reset();
      }
    }
  });

  const openEdit = (p: any) => {
    setEditItem(p);
    setFormData({
      title: p.title || "", description: p.description || "", content: p.content || "",
      category: p.category || "", targetAudience: p.targetAudience || "", goals: p.goals || "",
      status: p.status || "active", imageUrl: p.imageUrl || "",
      donationEnabled: p.donationEnabled || false, donationUrl: p.donationUrl || "", donationAmount: p.donationAmount || 0,
      metaTitle: p.metaTitle || "", metaDescription: p.metaDescription || "",
      beneficiariesCount: p.beneficiariesCount || 0, trainingSessionsCount: p.trainingSessionsCount || 0,
      completionPercentage: p.completionPercentage || 0,
    });
    setIsOpen(true);
  };

  const openCreate = () => { setEditItem(null); reset(); setIsOpen(true); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data: formData });
    } else {
      createMutation.mutate({ data: formData });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">إدارة المشاريع</h2>
        <Button onClick={openCreate}><Plus className="w-4 h-4 ml-2" /> إضافة مشروع</Button>
      </div>

      <Dialog open={isOpen} onOpenChange={v => { setIsOpen(v); if (!v) { setEditItem(null); reset(); } }}>
        <DialogContent dir="rtl" className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? "تعديل المشروع" : "إضافة مشروع جديد"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 col-span-2">
                <Label>عنوان المشروع *</Label>
                <Input value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div className="space-y-1">
                <Label>التصنيف *</Label>
                <Input value={formData.category} onChange={e => setFormData(p => ({ ...p, category: e.target.value }))} required />
              </div>
              <div className="space-y-1">
                <Label>الحالة</Label>
                <Select value={formData.status} onValueChange={v => setFormData(p => ({ ...p, status: v as CreateProjectBodyStatus }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">جارٍ التنفيذ</SelectItem>
                    <SelectItem value="completed">مكتمل</SelectItem>
                    <SelectItem value="upcoming">قادم</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1 col-span-2">
                <Label>الوصف المختصر *</Label>
                <Textarea value={formData.description} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} rows={2} required />
              </div>
              <div className="space-y-1">
                <Label>الفئة المستهدفة *</Label>
                <Input value={formData.targetAudience} onChange={e => setFormData(p => ({ ...p, targetAudience: e.target.value }))} required />
              </div>
              <div className="space-y-1">
                <Label>الأهداف *</Label>
                <Input value={formData.goals} onChange={e => setFormData(p => ({ ...p, goals: e.target.value }))} required />
              </div>
              <div className="space-y-1">
                <Label>عدد المستفيدين</Label>
                <Input type="number" value={formData.beneficiariesCount} onChange={e => setFormData(p => ({ ...p, beneficiariesCount: parseInt(e.target.value) || 0 }))} />
              </div>
              <div className="space-y-1">
                <Label>نسبة الإنجاز (%)</Label>
                <Input type="number" min={0} max={100} value={formData.completionPercentage} onChange={e => setFormData(p => ({ ...p, completionPercentage: parseInt(e.target.value) || 0 }))} />
              </div>
            </div>

            <div className="space-y-1">
              <Label>المحتوى التفصيلي</Label>
              <RichEditor value={formData.content} onChange={v => setFormData(p => ({ ...p, content: v }))} placeholder="أضف وصفاً تفصيلياً للمشروع..." />
            </div>

            <div className="space-y-1">
              <Label>صورة المشروع</Label>
              <ImageUpload value={formData.imageUrl} onChange={url => setFormData(p => ({ ...p, imageUrl: url }))} />
            </div>

            <div className="border rounded-lg p-4 space-y-3 bg-green-50/50">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="donation-enabled"
                  checked={formData.donationEnabled}
                  onChange={e => setFormData(p => ({ ...p, donationEnabled: e.target.checked }))}
                  className="w-4 h-4"
                />
                <Label htmlFor="donation-enabled" className="font-semibold">تفعيل زر التبرع عبر ميسر</Label>
              </div>
              {formData.donationEnabled && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <Label>المبلغ الافتراضي للتبرع (ريال) — يمكن للمتبرع تغييره</Label>
                    <Input
                      type="number"
                      min={0}
                      value={formData.donationAmount || ""}
                      onChange={e => setFormData(p => ({ ...p, donationAmount: parseInt(e.target.value) || 0 }))}
                      dir="ltr"
                      placeholder="100"
                    />
                    <p className="text-xs text-muted-foreground">اتركه فارغاً لاستخدام المبلغ الافتراضي من إعدادات ميسر</p>
                  </div>
                  <p className="text-xs text-green-700 bg-green-100 rounded p-2">
                    ✓ سيُفتح نافذة دفع ميسر آمنة عند الضغط على زر التبرع. تأكد من إعداد مفاتيح API في تبويب الإعدادات &gt; ميسر.
                  </p>
                </div>
              )}
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="font-semibold text-sm">SEO</h4>
              <div className="space-y-1">
                <Label>عنوان الصفحة (اختياري)</Label>
                <Input value={formData.metaTitle} onChange={e => setFormData(p => ({ ...p, metaTitle: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>وصف الصفحة (اختياري)</Label>
                <Textarea value={formData.metaDescription} onChange={e => setFormData(p => ({ ...p, metaDescription: e.target.value }))} rows={2} />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? "جاري الحفظ..." : "حفظ"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">عنوان المشروع</TableHead>
              <TableHead className="text-right">التصنيف</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-right">تبرع</TableHead>
              <TableHead className="text-right">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects?.items.map((project) => (
              <TableRow key={project.id}>
                <TableCell className="font-medium">{project.title}</TableCell>
                <TableCell>{project.category}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">
                    {project.status === "active" ? "جارٍ" : project.status === "completed" ? "مكتمل" : "قادم"}
                  </Badge>
                </TableCell>
                <TableCell>
                  {(project as any).donationEnabled ? (
                    <Badge className="bg-green-100 text-green-800 text-xs">✓ تبرع</Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" onClick={() => openEdit(project)}>
                      <Edit className="w-3 h-3" />
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => { if (confirm("هل أنت متأكد؟")) deleteMutation.mutate({ id: project.id }); }}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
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
    publishedAt: new Date().toISOString(), featured: false,
    metaTitle: "", metaDescription: "",
  });

  const reset = () => setFormData({
    title: "", content: "", summary: "", category: "", imageUrl: "",
    publishedAt: new Date().toISOString(), featured: false, metaTitle: "", metaDescription: "",
  });

  const deleteMutation = useDeleteNews({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/news"] });
        toast({ title: "تم الحذف بنجاح" });
      }
    }
  });

  const createMutation = useCreateNews({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/news"] });
        toast({ title: "تمت الإضافة بنجاح" });
        setIsOpen(false);
        reset();
      }
    }
  });

  const updateMutation = useUpdateNews({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/news"] });
        toast({ title: "تم التحديث بنجاح" });
        setIsOpen(false);
        setEditItem(null);
        reset();
      }
    }
  });

  const openEdit = (a: any) => {
    setEditItem(a);
    setFormData({
      title: a.title || "", content: a.content || "", summary: a.summary || "",
      category: a.category || "", imageUrl: a.imageUrl || "",
      publishedAt: a.publishedAt || new Date().toISOString(), featured: a.featured || false,
      metaTitle: a.metaTitle || "", metaDescription: a.metaDescription || "",
    });
    setIsOpen(true);
  };

  const openCreate = () => { setEditItem(null); reset(); setIsOpen(true); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editItem) {
      updateMutation.mutate({ id: editItem.id, data: formData });
    } else {
      createMutation.mutate({ data: formData });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">إدارة الأخبار والمركز الإعلامي</h2>
        <Button onClick={openCreate}><Plus className="w-4 h-4 ml-2" /> إضافة خبر</Button>
      </div>

      <Dialog open={isOpen} onOpenChange={v => { setIsOpen(v); if (!v) { setEditItem(null); reset(); } }}>
        <DialogContent dir="rtl" className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editItem ? "تعديل الخبر" : "إضافة خبر جديد"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 col-span-2">
                <Label>عنوان الخبر *</Label>
                <Input value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div className="space-y-1">
                <Label>التصنيف *</Label>
                <Input value={formData.category} onChange={e => setFormData(p => ({ ...p, category: e.target.value }))} required />
              </div>
              <div className="space-y-1">
                <Label>تاريخ النشر</Label>
                <Input type="date" value={formData.publishedAt.substring(0, 10)} onChange={e => setFormData(p => ({ ...p, publishedAt: new Date(e.target.value).toISOString() }))} dir="ltr" />
              </div>
              <div className="space-y-1 col-span-2">
                <Label>الملخص *</Label>
                <Textarea value={formData.summary} onChange={e => setFormData(p => ({ ...p, summary: e.target.value }))} rows={2} required />
              </div>
            </div>

            <div className="space-y-1">
              <Label>المحتوى الكامل *</Label>
              <RichEditor value={formData.content} onChange={v => setFormData(p => ({ ...p, content: v }))} placeholder="أضف محتوى الخبر..." />
            </div>

            <div className="space-y-1">
              <Label>صورة الخبر</Label>
              <ImageUpload value={formData.imageUrl} onChange={url => setFormData(p => ({ ...p, imageUrl: url }))} />
            </div>

            <div className="flex items-center gap-2">
              <input type="checkbox" id="featured" checked={formData.featured} onChange={e => setFormData(p => ({ ...p, featured: e.target.checked }))} className="w-4 h-4" />
              <Label htmlFor="featured">تمييز الخبر (يظهر في الصفحة الرئيسية)</Label>
            </div>

            <div className="border rounded-lg p-4 space-y-3">
              <h4 className="font-semibold text-sm">SEO</h4>
              <div className="space-y-1">
                <Label>عنوان الصفحة (اختياري)</Label>
                <Input value={formData.metaTitle} onChange={e => setFormData(p => ({ ...p, metaTitle: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label>وصف الصفحة (اختياري)</Label>
                <Textarea value={formData.metaDescription} onChange={e => setFormData(p => ({ ...p, metaDescription: e.target.value }))} rows={2} />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>إلغاء</Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? "جاري الحفظ..." : "حفظ"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">عنوان الخبر</TableHead>
              <TableHead className="text-right">التصنيف</TableHead>
              <TableHead className="text-right">تاريخ النشر</TableHead>
              <TableHead className="text-right">مميز</TableHead>
              <TableHead className="text-right">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {news?.items.map((article) => (
              <TableRow key={article.id}>
                <TableCell className="font-medium line-clamp-1">{article.title}</TableCell>
                <TableCell>{article.category}</TableCell>
                <TableCell className="text-sm">{format(new Date(article.publishedAt), "yyyy/MM/dd")}</TableCell>
                <TableCell>
                  {article.featured ? <Badge className="bg-accent text-white text-xs">مميز</Badge> : <span className="text-xs text-muted-foreground">—</span>}
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" onClick={() => openEdit(article)}>
                      <Edit className="w-3 h-3" />
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => { if (confirm("هل أنت متأكد؟")) deleteMutation.mutate({ id: article.id }); }}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
