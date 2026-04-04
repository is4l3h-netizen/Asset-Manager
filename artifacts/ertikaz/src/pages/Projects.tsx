import { useState } from "react";
import { Link } from "wouter";
import { useListProjects, ListProjectsStatus } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Users, GraduationCap } from "lucide-react";

const statusLabels: Record<ListProjectsStatus, string> = {
  active: "جارٍ التنفيذ",
  completed: "مكتمل",
  upcoming: "قادم",
};

export default function Projects() {
  const [statusFilter, setStatusFilter] = useState<ListProjectsStatus | "all">("all");
  
  const { data: projectsPage, isLoading } = useListProjects({
    status: statusFilter === "all" ? undefined : statusFilter,
    limit: 50,
  });

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-4 text-foreground">المشاريع والمبادرات</h1>
        <p className="text-xl text-muted-foreground">
          نعمل على تطوير وتنفيذ مشاريع نوعية لتعزيز المرونة وبناء القدرات في مجال إدارة المخاطر والأزمات.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 mb-10">
        <Button 
          variant={statusFilter === "all" ? "default" : "outline"} 
          onClick={() => setStatusFilter("all")}
          className="rounded-full"
        >
          الكل
        </Button>
        <Button 
          variant={statusFilter === "active" ? "default" : "outline"} 
          onClick={() => setStatusFilter("active")}
          className="rounded-full"
        >
          {statusLabels.active}
        </Button>
        <Button 
          variant={statusFilter === "completed" ? "default" : "outline"} 
          onClick={() => setStatusFilter("completed")}
          className="rounded-full"
        >
          {statusLabels.completed}
        </Button>
        <Button 
          variant={statusFilter === "upcoming" ? "default" : "outline"} 
          onClick={() => setStatusFilter("upcoming")}
          className="rounded-full"
        >
          {statusLabels.upcoming}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          Array(6).fill(0).map((_, i) => (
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
          <div className="col-span-full text-center py-16 bg-muted/30 rounded-xl">
            <p className="text-xl text-muted-foreground">لا توجد مشاريع تطابق الفلتر المحدد</p>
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
              </div>
              <CardContent className="p-6 flex-1 flex flex-col">
                <div className="text-sm font-medium text-accent mb-2">{project.category}</div>
                <h3 className="text-xl font-bold mb-3 text-foreground line-clamp-2">
                  <Link href={`/projects/${project.id}`} className="hover:text-primary transition-colors before:absolute before:inset-0">{project.title}</Link>
                </h3>
                <p className="text-muted-foreground line-clamp-3 mb-6 flex-1">{project.description}</p>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border mt-auto">
                  {project.beneficiariesCount != null && (
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><Users className="w-3 h-3" /> المستفيدين</span>
                      <span className="font-bold text-foreground">{project.beneficiariesCount.toLocaleString('ar-SA')}</span>
                    </div>
                  )}
                  {project.trainingSessionsCount != null && (
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-foreground flex items-center gap-1 mb-1"><GraduationCap className="w-3 h-3" /> جلسات تدريبية</span>
                      <span className="font-bold text-foreground">{project.trainingSessionsCount.toLocaleString('ar-SA')}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
