import { useState } from "react";
import { Link } from "wouter";
import { useListProjects, ListProjectsStatus } from "@workspace/api-client-react";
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

  const statusColors: Record<string, string> = {
    active: "bg-blue-500 text-white",
    completed: "bg-green-600 text-white",
    upcoming: "bg-[hsl(37_66%_47%)] text-white",
  };

  return (
    <div>
      {/* Page Header */}
      <div className="bg-[hsl(228_57%_18%)] gov-pattern">
        <div className="container mx-auto px-6 py-14">
          <p className="text-[hsl(37_66%_60%)] text-sm font-bold tracking-widest uppercase mb-3">برامجنا</p>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">المشاريع والمبادرات</h1>
          <p className="text-white/60 max-w-xl">
            نعمل على تطوير وتنفيذ مشاريع نوعية لتعزيز المرونة وبناء القدرات في مجال إدارة المخاطر والأزمات.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-10">
          {([
            { value: "all", label: "الكل" },
            { value: "active", label: statusLabels.active },
            { value: "completed", label: statusLabels.completed },
            { value: "upcoming", label: statusLabels.upcoming },
          ] as const).map((f) => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all border ${
                statusFilter === f.value
                  ? "bg-[hsl(228_57%_22%)] text-white border-transparent shadow-sm"
                  : "bg-white text-[hsl(228_40%_30%)] border-[hsl(220_18%_88%)] hover:border-[hsl(228_57%_22%)]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="rounded-xl border border-[hsl(220_18%_91%)] overflow-hidden">
                <Skeleton className="h-44 w-full rounded-none" />
                <div className="p-6 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
              </div>
            ))
          ) : projectsPage?.items.length === 0 ? (
            <div className="col-span-full text-center py-16 bg-[hsl(220_20%_97%)] rounded-xl border border-[hsl(220_18%_91%)]">
              <p className="text-[hsl(220_10%_55%)]">لا توجد مشاريع تطابق الفلتر المحدد</p>
            </div>
          ) : (
            projectsPage?.items.map(project => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="gov-card bg-white rounded-xl overflow-hidden flex flex-col group"
              >
                <div className="h-44 bg-[hsl(228_57%_22%/0.04)] relative overflow-hidden">
                  {project.imageUrl ? (
                    <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Building2 className="w-14 h-14 text-[hsl(228_57%_22%/0.15)]" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${statusColors[project.status]}`}>
                      {statusLabels[project.status]}
                    </span>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="text-[hsl(37_66%_45%)] text-xs font-bold uppercase tracking-wide mb-2">{project.category}</div>
                  <h3 className="text-base font-bold text-[hsl(228_57%_18%)] line-clamp-2 mb-2 group-hover:text-[hsl(37_66%_45%)] transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[hsl(220_10%_50%)] line-clamp-3 flex-1 mb-4">{project.description}</p>
                  
                  <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[hsl(220_18%_93%)] mt-auto">
                    {project.beneficiariesCount != null && (
                      <div>
                        <span className="text-[10px] text-[hsl(220_10%_55%)] flex items-center gap-1 mb-1">
                          <Users className="w-3 h-3" /> المستفيدين
                        </span>
                        <span className="font-bold text-[hsl(228_57%_22%)] text-sm">{project.beneficiariesCount.toLocaleString('ar-SA')}</span>
                      </div>
                    )}
                    {project.trainingSessionsCount != null && (
                      <div>
                        <span className="text-[10px] text-[hsl(220_10%_55%)] flex items-center gap-1 mb-1">
                          <GraduationCap className="w-3 h-3" /> جلسات تدريبية
                        </span>
                        <span className="font-bold text-[hsl(228_57%_22%)] text-sm">{project.trainingSessionsCount.toLocaleString('ar-SA')}</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
