import { useParams, Link } from "wouter";
import { useGetProject, getGetProjectQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Users, GraduationCap, Calendar, Target, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

const statusLabels: Record<string, string> = {
  active: "جارٍ التنفيذ",
  completed: "مكتمل",
  upcoming: "قادم",
};

export default function ProjectDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  
  const { data: project, isLoading } = useGetProject(id, { 
    query: { enabled: !!id, queryKey: getGetProjectQueryKey(id) } 
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-8 w-32 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="space-y-6">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">المشروع غير موجود</h2>
        <Button asChild>
          <Link href="/projects">العودة للمشاريع</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-primary text-primary-foreground py-16">
        <div className="container mx-auto px-4">
          <Link href="/projects" className="inline-flex items-center text-primary-foreground/70 hover:text-white transition-colors mb-8">
            <ArrowRight className="w-4 h-4 ml-2" /> العودة للمشاريع والمبادرات
          </Link>
          
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <Badge className="bg-accent text-white hover:bg-accent/90 px-3 py-1 text-sm rounded-full">
              {project.category}
            </Badge>
            <Badge 
              className={
                project.status === 'active' ? 'bg-blue-500 text-white hover:bg-blue-600' :
                project.status === 'completed' ? 'bg-green-500 text-white hover:bg-green-600' :
                'bg-orange-500 text-white hover:bg-orange-600'
              }
            >
              {statusLabels[project.status]}
            </Badge>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-4xl mb-6">{project.title}</h1>
          <p className="text-xl text-primary-foreground/80 max-w-3xl leading-relaxed">{project.description}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {project.imageUrl && (
              <img 
                src={project.imageUrl} 
                alt={project.title} 
                className="w-full h-auto rounded-xl shadow-lg mb-12"
              />
            )}
            
            <div className="prose prose-lg dark:prose-invert max-w-none prose-headings:text-primary prose-a:text-accent">
              <h2 className="flex items-center gap-3"><Target className="text-accent" /> أهداف المشروع</h2>
              <div className="bg-muted/30 p-6 rounded-xl border border-border mb-8 whitespace-pre-wrap">
                {project.goals}
              </div>

              <h2 className="flex items-center gap-3"><ShieldCheck className="text-accent" /> الفئة المستهدفة</h2>
              <p className="mb-8">{project.targetAudience}</p>
            </div>
            
            {/* Gallery placeholder - if we had a gallery array we'd map it here */}
            {project.galleryImages && (
              <div className="mt-12">
                <h3 className="text-2xl font-bold mb-6">معرض الصور</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {/* Fake gallery for now since galleryImages is just a string in the schema */}
                  <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                    <img src={project.galleryImages} alt="Gallery" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Sidebar */}
          <div className="space-y-8">
            {/* Impact Card */}
            <div className="bg-card border border-border rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-lg mb-6 border-b border-border pb-4">أثر المشروع</h3>
              
              <div className="space-y-6">
                {project.beneficiariesCount != null && (
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 shrink-0">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">عدد المستفيدين</div>
                      <div className="text-2xl font-bold">{project.beneficiariesCount.toLocaleString('ar-SA')}</div>
                    </div>
                  </div>
                )}
                
                {project.trainingSessionsCount != null && (
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 shrink-0">
                      <GraduationCap className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">جلسات تدريبية</div>
                      <div className="text-2xl font-bold">{project.trainingSessionsCount.toLocaleString('ar-SA')}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Details Card */}
            <div className="bg-card border border-border rounded-xl shadow-sm p-6">
              <h3 className="font-bold text-lg mb-6 border-b border-border pb-4">تفاصيل إضافية</h3>
              
              <div className="space-y-4">
                {project.startDate && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm text-muted-foreground">تاريخ البدء</div>
                      <div className="font-medium">{format(new Date(project.startDate), 'd MMMM yyyy', { locale: arSA })}</div>
                    </div>
                  </div>
                )}
                
                {project.endDate && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm text-muted-foreground">تاريخ الانتهاء المتوقع</div>
                      <div className="font-medium">{format(new Date(project.endDate), 'd MMMM yyyy', { locale: arSA })}</div>
                    </div>
                  </div>
                )}

                {project.completionPercentage != null && (
                  <div className="pt-4 mt-2 border-t border-border">
                    <div className="flex justify-between text-sm mb-2 font-medium">
                      <span className="text-muted-foreground">نسبة الإنجاز</span>
                      <span className="text-primary">{project.completionPercentage}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                      <div className="bg-accent h-full rounded-full" style={{ width: `${project.completionPercentage}%` }}></div>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {/* Share or Action Card */}
            <div className="bg-primary text-primary-foreground rounded-xl shadow-sm p-6 text-center">
              <ShieldCheck className="w-12 h-12 mx-auto mb-4 text-accent" />
              <h3 className="font-bold text-lg mb-2">ساهم في هذا المشروع</h3>
              <p className="text-sm text-primary-foreground/80 mb-6">ندعو كافة الجهات لتعزيز شراكاتها ودعم مبادراتنا.</p>
              <Button variant="secondary" className="w-full font-bold">تواصل معنا للشراكة</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
