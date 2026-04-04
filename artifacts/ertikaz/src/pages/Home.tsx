import { Link } from "wouter";
import { useGetImpactStats, useListNews, useListProjects } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Briefcase, GraduationCap, ArrowLeft, Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetImpactStats();
  const { data: newsPage, isLoading: newsLoading } = useListNews({ limit: 3 });
  const { data: projectsPage, isLoading: projectsLoading } = useListProjects({ status: "active", limit: 3 });

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary pt-24 pb-32">
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-accent rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-500 rounded-full blur-[100px] translate-y-1/3 -translate-x-1/4"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl mx-auto text-center text-primary-foreground">
            <Badge variant="outline" className="border-accent/30 text-accent bg-accent/10 mb-6 px-4 py-1.5 text-sm">
              <Shield className="w-4 h-4 mr-2 ml-2" /> منصة ارتكاز المؤسسية
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              نحو مجتمع أكثر مرونة<br/>في مواجهة <span className="text-accent">المخاطر والأزمات</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/80 mb-10 leading-relaxed">
              جمعية سعودية غير ربحية تسعى لتعزيز الوعي الوقائي وبناء قدرات الأفراد والمؤسسات للتعامل الاحترافي مع المخاطر وإدارة الأزمات بكفاءة وفعالية.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-white font-bold h-14 px-8 text-base">
                <Link href="/projects">اكتشف برامجنا</Link>
              </Button>
              <Button size="lg" variant="outline" className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 font-bold h-14 px-8 text-base">
                <Link href="/governance">تقارير الجمعية</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats Section */}
      <section className="py-16 bg-muted/50 -mt-16 relative z-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-none shadow-lg bg-card overflow-hidden group hover-elevate">
              <CardContent className="p-8 text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-bold mb-2 text-foreground">
                  {statsLoading ? <Skeleton className="h-10 w-24 mx-auto" /> : stats?.totalBeneficiaries.toLocaleString("ar-SA") || 0}
                </h3>
                <p className="text-muted-foreground font-medium">مستفيد من برامجنا</p>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg bg-card overflow-hidden group hover-elevate">
              <CardContent className="p-8 text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4 text-accent group-hover:scale-110 transition-transform">
                  <Briefcase className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-bold mb-2 text-foreground">
                  {statsLoading ? <Skeleton className="h-10 w-24 mx-auto" /> : stats?.totalProjects.toLocaleString("ar-SA") || 0}
                </h3>
                <p className="text-muted-foreground font-medium">مشروع ومبادرة</p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg bg-card overflow-hidden group hover-elevate">
              <CardContent className="p-8 text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4 text-green-600 dark:text-green-400 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-bold mb-2 text-foreground">
                  {statsLoading ? <Skeleton className="h-10 w-24 mx-auto" /> : stats?.totalTrainingSessions.toLocaleString("ar-SA") || 0}
                </h3>
                <p className="text-muted-foreground font-medium">جلسة تدريبية وتأهيلية</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Active Projects */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold mb-3 text-foreground">المشاريع الجارية</h2>
              <p className="text-muted-foreground max-w-2xl text-lg">مبادراتنا الحالية التي نعمل من خلالها على بناء قدرات المجتمع في إدارة الأزمات</p>
            </div>
            <Link href="/projects" className="hidden md:flex items-center text-primary font-medium hover:text-accent transition-colors group">
              عرض كل المشاريع <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projectsLoading ? (
              Array(3).fill(0).map((_, i) => (
                <Card key={i} className="overflow-hidden border-border/50">
                  <Skeleton className="h-48 w-full rounded-none" />
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-3/4 mb-3" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-5/6" />
                  </CardContent>
                </Card>
              ))
            ) : projectsPage?.items.length === 0 ? (
              <div className="col-span-full text-center py-12 bg-muted/30 rounded-lg">
                <p className="text-muted-foreground">لا توجد مشاريع جارية حالياً</p>
              </div>
            ) : (
              projectsPage?.items.map(project => (
                <Card key={project.id} className="overflow-hidden border-border hover-elevate transition-all group flex flex-col h-full">
                  <div className="h-48 bg-muted relative overflow-hidden">
                    {project.imageUrl ? (
                      <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/20">
                        <Building2 className="w-16 h-16" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4">
                      <Badge className="bg-blue-500 text-white hover:bg-blue-600">جارٍ التنفيذ</Badge>
                    </div>
                  </div>
                  <CardContent className="p-6 flex-1 flex flex-col">
                    <div className="text-sm font-medium text-accent mb-2">{project.category}</div>
                    <h3 className="text-xl font-bold mb-3 text-foreground line-clamp-2"><Link href={`/projects/${project.id}`} className="hover:text-primary transition-colors before:absolute before:inset-0">{project.title}</Link></h3>
                    <p className="text-muted-foreground line-clamp-3 mb-6 flex-1">{project.description}</p>
                    
                    {project.completionPercentage != null && (
                      <div className="mt-auto">
                        <div className="flex justify-between text-sm mb-2 font-medium">
                          <span className="text-muted-foreground">نسبة الإنجاز</span>
                          <span className="text-primary">{project.completionPercentage}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                          <div className="bg-accent h-full rounded-full" style={{ width: `${project.completionPercentage}%` }}></div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
          <div className="mt-8 text-center md:hidden">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/projects">عرض كل المشاريع</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured News */}
      <section className="py-20 bg-muted/30 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold mb-3 text-foreground">المركز الإعلامي</h2>
              <p className="text-muted-foreground max-w-2xl text-lg">أحدث الأخبار والفعاليات والأنشطة الخاصة بالجمعية</p>
            </div>
            <Link href="/news" className="hidden md:flex items-center text-primary font-medium hover:text-accent transition-colors group">
              تصفح كل الأخبار <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {newsLoading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="flex flex-col gap-4">
                  <Skeleton className="h-56 w-full rounded-xl" />
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))
            ) : newsPage?.items.length === 0 ? (
              <div className="col-span-full text-center py-12 bg-card rounded-lg">
                <p className="text-muted-foreground">لا توجد أخبار حالياً</p>
              </div>
            ) : (
              newsPage?.items.map(article => (
                <Link key={article.id} href={`/news/${article.id}`} className="group flex flex-col gap-4">
                  <div className="h-56 bg-muted rounded-xl overflow-hidden relative">
                    {article.imageUrl ? (
                      <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full bg-primary/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                        <Shield className="w-12 h-12 text-primary/20" />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-3 text-sm text-muted-foreground mb-2">
                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-medium">{article.category}</span>
                      <span>{format(new Date(article.publishedAt), 'd MMMM yyyy', { locale: arSA })}</span>
                    </div>
                    <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors line-clamp-2">{article.title}</h3>
                    <p className="text-muted-foreground line-clamp-2">{article.summary}</p>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "32px 32px" }}></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">ساهم معنا في بناء مجتمع آمن ومرن</h2>
          <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto mb-10">
            نعمل بشفافية ومسؤولية لتحقيق أهدافنا الاستراتيجية والتنموية بالشراكة مع مختلف القطاعات.
          </p>
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-white font-bold h-14 px-10 text-lg rounded-full">
            <Link href="/governance">اطلع على تقارير الحوكمة</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
