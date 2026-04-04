import { useState } from "react";
import { 
  useGetImpactStats, 
  useGetProjectsByStatus,
  useListProjects,
  useListNews,
  useListGovernanceDocuments,
  useCreateProject,
  useDeleteProject,
  useUpdateProject,
  useCreateNews,
  useDeleteNews,
  useUpdateNews,
  useCreateGovernanceDocument,
  useDeleteGovernanceDocument,
  useUpdateGovernanceDocument,
  useGetRecentActivity,
  useHealthCheck,
  ListProjectsStatus,
  GovernanceDocumentType,
  CreateProjectBodyStatus,
  GovernanceDocument,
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
import { useToast } from "@/hooks/use-toast";
import { Lock, LayoutDashboard, Briefcase, FileText, Settings, Shield, Plus, Trash2, Edit, Activity, CheckCircle2, XCircle } from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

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
                <Input 
                  id="username" 
                  dir="ltr"
                  className="text-right"
                  value={username} 
                  onChange={(e) => setUsername(e.target.value)} 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <Input 
                  id="password" 
                  type="password" 
                  dir="ltr"
                  className="text-right"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                />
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
            <p className="text-muted-foreground text-sm">نظام إدارة المحتوى</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm bg-muted px-4 py-2 rounded-full">
          <span>حالة النظام:</span>
          {health?.status === 'ok' ? (
            <span className="flex items-center text-green-600 font-bold"><CheckCircle2 className="w-4 h-4 ml-1" /> متصل</span>
          ) : (
            <span className="flex items-center text-destructive font-bold"><XCircle className="w-4 h-4 ml-1" /> غير متصل</span>
          )}
        </div>
      </div>

      <Tabs defaultValue="dashboard" className="space-y-8" dir="rtl">
        <TabsList className="bg-muted w-full justify-start overflow-x-auto h-auto p-1">
          <TabsTrigger value="dashboard" className="data-[state=active]:bg-background py-3 px-6"><LayoutDashboard className="w-4 h-4 ml-2" /> نظرة عامة</TabsTrigger>
          <TabsTrigger value="projects" className="data-[state=active]:bg-background py-3 px-6"><Briefcase className="w-4 h-4 ml-2" /> المشاريع والمبادرات</TabsTrigger>
          <TabsTrigger value="news" className="data-[state=active]:bg-background py-3 px-6"><FileText className="w-4 h-4 ml-2" /> المركز الإعلامي</TabsTrigger>
          <TabsTrigger value="governance" className="data-[state=active]:bg-background py-3 px-6"><Settings className="w-4 h-4 ml-2" /> الحوكمة والتقارير</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="text-sm font-medium text-muted-foreground mb-2">إجمالي المشاريع</div>
                <div className="text-3xl font-bold text-primary">{stats?.totalProjects || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-sm font-medium text-muted-foreground mb-2">إجمالي المستفيدين</div>
                <div className="text-3xl font-bold text-accent">{stats?.totalBeneficiaries?.toLocaleString('ar-SA') || 0}</div>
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
            <div className="lg:col-span-2">
              <h2 className="text-xl font-bold mb-4">حالة المشاريع</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card className="border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-900/10">
                  <CardContent className="p-6 flex justify-between items-center">
                    <div>
                      <div className="text-sm font-medium text-blue-600 mb-1">جارٍ التنفيذ</div>
                      <div className="text-2xl font-bold text-blue-700">{projectStatus?.active || 0}</div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-green-200 dark:border-green-900 bg-green-50/50 dark:bg-green-900/10">
                  <CardContent className="p-6 flex justify-between items-center">
                    <div>
                      <div className="text-sm font-medium text-green-600 mb-1">مكتمل</div>
                      <div className="text-2xl font-bold text-green-700">{projectStatus?.completed || 0}</div>
                    </div>
                  </CardContent>
                </Card>
                <Card className="border-orange-200 dark:border-orange-900 bg-orange-50/50 dark:bg-orange-900/10">
                  <CardContent className="p-6 flex justify-between items-center">
                    <div>
                      <div className="text-sm font-medium text-orange-600 mb-1">قادم</div>
                      <div className="text-2xl font-bold text-orange-700">{projectStatus?.upcoming || 0}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
            
            <div>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Activity className="w-5 h-5 text-primary" /> أحدث النشاطات</h2>
              <Card>
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {activity?.map((item) => (
                      <div key={item.id} className="p-4 flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-1">
                          {item.type === 'project' && <Briefcase className="w-4 h-4 text-primary" />}
                          {item.type === 'news' && <FileText className="w-4 h-4 text-primary" />}
                          {item.type === 'governance' && <Settings className="w-4 h-4 text-primary" />}
                        </div>
                        <div>
                          <div className="text-sm font-medium">{item.title}</div>
                          <div className="text-xs text-muted-foreground mt-1">{item.description}</div>
                          <div className="text-xs text-muted-foreground/70 mt-1">{format(new Date(item.createdAt), 'dd/MM/yyyy')}</div>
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
        </TabsContent>

        <TabsContent value="projects">
          <ProjectsAdmin />
        </TabsContent>

        <TabsContent value="news">
          <NewsAdmin />
        </TabsContent>

        <TabsContent value="governance">
          <GovernanceAdmin />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProjectsAdmin() {
  const { data: projects } = useListProjects({ limit: 100 });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const deleteMutation = useDeleteProject({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
        toast({ title: "تم الحذف بنجاح", description: "تم حذف المشروع من النظام" });
      }
    }
  });

  const createMutation = useCreateProject({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
        toast({ title: "تمت الإضافة بنجاح", description: "تم إضافة المشروع للنظام" });
        setIsOpen(false);
      }
    }
  });

  const updateMutation = useUpdateProject({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
        toast({ title: "تم التحديث بنجاح", description: "تم تحديث المشروع في النظام" });
      }
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "", description: "", category: "", targetAudience: "", goals: "", status: "active" as CreateProjectBodyStatus
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: formData });
  };

  const toggleStatus = (id: number, currentStatus: string) => {
    const nextStatus: "active" | "completed" | "upcoming" = currentStatus === "active" ? "completed" : "active";
    updateMutation.mutate({ id, data: { status: nextStatus } });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">إدارة المشاريع</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> إضافة مشروع جديد</Button>
          </DialogTrigger>
          <DialogContent dir="rtl" className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>إضافة مشروع جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>عنوان المشروع</Label>
                <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>التصنيف</Label>
                <Input value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>الوصف</Label>
                <Input value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>الأهداف</Label>
                <Input value={formData.goals} onChange={e => setFormData({...formData, goals: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>الفئة المستهدفة</Label>
                <Input value={formData.targetAudience} onChange={e => setFormData({...formData, targetAudience: e.target.value})} required />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>حفظ</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">عنوان المشروع</TableHead>
              <TableHead className="text-right">التصنيف</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-right">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects?.items.map((project) => (
              <TableRow key={project.id}>
                <TableCell className="font-medium">{project.title}</TableCell>
                <TableCell>{project.category}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="cursor-pointer" onClick={() => toggleStatus(project.id, project.status)}>{project.status}</Badge>
                </TableCell>
                <TableCell className="flex gap-2">
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={() => {
                      if (confirm('هل أنت متأكد من الحذف؟')) deleteMutation.mutate({ id: project.id })
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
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
  
  const deleteMutation = useDeleteNews({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/news"] });
        toast({ title: "تم الحذف بنجاح", description: "تم حذف الخبر من النظام" });
      }
    }
  });

  const createMutation = useCreateNews({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/news"] });
        toast({ title: "تمت الإضافة بنجاح", description: "تم إضافة الخبر للنظام" });
        setIsOpen(false);
      }
    }
  });

  const updateMutation = useUpdateNews({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/news"] });
        toast({ title: "تم التحديث بنجاح", description: "تم تحديث الخبر" });
      }
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "", content: "", summary: "", category: "", publishedAt: new Date().toISOString()
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: formData });
  };

  const toggleFeatured = (id: number, featured: boolean) => {
    updateMutation.mutate({ id, data: { featured: !featured } });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">إدارة المركز الإعلامي</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> إضافة خبر جديد</Button>
          </DialogTrigger>
          <DialogContent dir="rtl" className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>إضافة خبر جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>عنوان الخبر</Label>
                <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>التصنيف</Label>
                <Input value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>ملخص</Label>
                <Input value={formData.summary} onChange={e => setFormData({...formData, summary: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>المحتوى</Label>
                <Input value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} required />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>حفظ</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">عنوان الخبر</TableHead>
              <TableHead className="text-right">التصنيف</TableHead>
              <TableHead className="text-right">تاريخ النشر</TableHead>
              <TableHead className="text-right">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {news?.items.map((article) => (
              <TableRow key={article.id}>
                <TableCell className="font-medium line-clamp-1">{article.title} {article.featured && <Badge className="mr-2">مميز</Badge>}</TableCell>
                <TableCell>{article.category}</TableCell>
                <TableCell>{format(new Date(article.publishedAt), 'yyyy/MM/dd')}</TableCell>
                <TableCell className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => toggleFeatured(article.id, article.featured)}
                  >
                    تبديل التمييز
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={() => {
                      if (confirm('هل أنت متأكد من الحذف؟')) deleteMutation.mutate({ id: article.id })
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function GovernanceAdmin() {
  const { data: docsRaw } = useListGovernanceDocuments();
  const docs: GovernanceDocument[] = Array.isArray(docsRaw) ? docsRaw : [];
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const deleteMutation = useDeleteGovernanceDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/governance-documents"] });
        toast({ title: "تم الحذف بنجاح", description: "تم حذف المستند من النظام" });
      }
    }
  });

  const createMutation = useCreateGovernanceDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/governance-documents"] });
        toast({ title: "تمت الإضافة بنجاح", description: "تم إضافة المستند للنظام" });
        setIsOpen(false);
      }
    }
  });

  const updateMutation = useUpdateGovernanceDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/governance-documents"] });
        toast({ title: "تم التحديث بنجاح", description: "تم التحديث" });
      }
    }
  });

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "", type: "policy" as GovernanceDocumentType, year: new Date().getFullYear(), fileUrl: "https://example.com/file.pdf"
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ data: formData });
  };
  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">إدارة مستندات الحوكمة</h2>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="w-4 h-4" /> إضافة ملف جديد</Button>
          </DialogTrigger>
          <DialogContent dir="rtl" className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>إضافة مستند جديد</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>عنوان المستند</Label>
                <Input value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>السنة</Label>
                <Input type="number" value={formData.year} onChange={e => setFormData({...formData, year: parseInt(e.target.value) || new Date().getFullYear()})} required />
              </div>
              <div className="space-y-2">
                <Label>الرابط</Label>
                <Input dir="ltr" className="text-right" value={formData.fileUrl} onChange={e => setFormData({...formData, fileUrl: e.target.value})} required />
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>حفظ</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">اسم الملف</TableHead>
              <TableHead className="text-right">النوع</TableHead>
              <TableHead className="text-right">السنة</TableHead>
              <TableHead className="text-right">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {docs.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-medium">{doc.title}</TableCell>
                <TableCell>{doc.type}</TableCell>
                <TableCell>{doc.year}</TableCell>
                <TableCell className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => updateMutation.mutate({ id: doc.id, data: { year: doc.year + 1 } })}
                  >
                    تحديث السنة
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={() => {
                      if (confirm('هل أنت متأكد من الحذف؟')) deleteMutation.mutate({ id: doc.id })
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
