import { useState } from "react";
import { Link } from "wouter";
import { useListProjects, ListProjectsStatus } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Users, GraduationCap, ArrowLeft, Search, Filter } from "lucide-react";
import DonationModal from "@/components/DonationModal";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useBreadcrumbs } from "@/hooks/useBreadcrumbs";

const statusLabels: Record<ListProjectsStatus, string> = {
  active: "جارٍ التنفيذ",
  completed: "مكتمل",
  upcoming: "قادم",
};

const statusBadge: Record<string, string> = {
  active: "bg-blue-50 text-blue-700",
  completed: "bg-green-50 text-green-700",
  upcoming: "bg-[hsl(37_66%_47%/0.1)] text-[hsl(37_66%_40%)]",
};

export default function Projects() {
  const [statusFilter, setStatusFilter] = useState<ListProjectsStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [donationProject, setDonationProject] = useState<any>(null);

  useDocumentMeta({
    title: "البرامج والمبادرات المجتمعية",
    description:
      "تعرف على مشاريع جمعية ارتكاز ومبادراتها الوطنية في تقييم المخاطر، التدريب التخصصي، الجاهزية المجتمعية، ودعم القطاعات الحكومية والخاصة.",
    image: "/images/og-projects.jpg",
    path: "/projects",
  });

  useBreadcrumbs([
    { name: "الرئيسية", path: "/" },
    { name: "البرامج والمبادرات المجتمعية", path: "/projects" },
  ]);

  const { data: projectsPage, isLoading } = useListProjects({
    status: statusFilter === "all" ? undefined : statusFilter,
    limit: 50,
  });

  const items = projectsPage?.items.filter(p =>
    !search || p.title.includes(search) || p.description?.includes(search)
  ) ?? [];

  return (
    <div className="min-h-screen bg-white">

      {/* Page Header */}
      <div className="bg-[hsl(228_57%_18%)] relative overflow-hidden">
        <div className="absolute inset-0 gov-pattern opacity-20 pointer-events-none" />
        <div className="container mx-auto px-6 py-16 relative z-10">
          <p className="text-[hsl(37_66%_60%)] text-xs font-bold tracking-widest uppercase mb-3">برامجنا</p>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">البرامج والمبادرات المجتمعية</h1>
          <p className="text-white/55 max-w-xl text-sm leading-relaxed">
            نُطلق مبادرات نوعية وبرامج مجتمعية لتعزيز ثقافة السلامة وبناء القدرات الوطنية في مجال إدارة المخاطر والأزمات.
          </p>
        </div>
      </div>

      {/* Filters & Search Bar — business.sa style */}
      <div className="border-b border-[hsl(220_18%_91%)] bg-[hsl(220_20%_98%)] sticky top-[72px] z-30">
        <div className="container mx-auto px-6 py-3 flex flex-wrap gap-3 items-center">
          {/* Search */}
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[hsl(220_10%_55%)]" />
            <input
              type="text"
              placeholder="ابحث في المشاريع..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border border-[hsl(220_18%_88%)] rounded-lg pr-9 pl-4 py-2 text-sm outline-none focus:border-[hsl(228_57%_22%)] transition-colors"
              dir="rtl"
            />
          </div>

          {/* Status filters */}
          <div className="flex items-center gap-1">
            <Filter className="w-4 h-4 text-[hsl(220_10%_55%)]" />
            {([
              { value: "all", label: "الكل" },
              { value: "active", label: statusLabels.active },
              { value: "completed", label: statusLabels.completed },
              { value: "upcoming", label: statusLabels.upcoming },
            ] as const).map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
                  statusFilter === f.value
                    ? "bg-[hsl(228_57%_22%)] text-white border-transparent shadow-sm"
                    : "bg-white text-[hsl(228_40%_30%)] border-[hsl(220_18%_88%)] hover:border-[hsl(228_57%_22%/0.5)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Count */}
          {!isLoading && (
            <span className="text-xs text-[hsl(220_10%_55%)] mr-auto">
              {items.length} مبادرة
            </span>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="container mx-auto px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="rounded-xl border border-[hsl(220_18%_92%)] p-5">
                <Skeleton className="h-5 w-20 mb-3 rounded-full" />
                <Skeleton className="h-6 w-full mb-2" />
                <Skeleton className="h-4 w-full mb-1" />
                <Skeleton className="h-4 w-4/5 mb-5" />
                <Skeleton className="h-1.5 w-full mb-4 rounded-full" />
                <Skeleton className="h-4 w-28" />
              </div>
            ))
          ) : items.length === 0 ? (
            <div className="col-span-full text-center py-20 bg-[hsl(220_20%_97%)] rounded-xl border border-[hsl(220_18%_91%)]">
              <Building2 className="w-12 h-12 text-[hsl(220_10%_75%)] mx-auto mb-3" />
              <p className="text-[hsl(220_10%_55%)] font-medium">لا توجد مشاريع تطابق الفلتر المحدد</p>
            </div>
          ) : (
            items.map(project => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="group flex flex-col border border-[hsl(220_18%_92%)] rounded-xl hover:shadow-md hover:border-[hsl(228_57%_22%/0.2)] transition-all bg-white"
              >
                {/* Image */}
                {project.imageUrl && (
                  <div className="h-44 overflow-hidden rounded-t-xl">
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  {/* Tags */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[11px] font-bold bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] px-2.5 py-0.5 rounded-full">
                      {project.category}
                    </span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${statusBadge[project.status] || "bg-gray-100 text-gray-600"}`}>
                      {statusLabels[project.status]}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-base font-bold text-[hsl(228_57%_18%)] line-clamp-2 mb-2 group-hover:text-[hsl(37_66%_45%)] transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-[hsl(220_10%_52%)] line-clamp-3 flex-1 mb-4 leading-relaxed">
                    {project.description}
                  </p>

                  {/* Progress bar if active */}
                  {project.completionPercentage != null && project.status === "active" && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[hsl(220_10%_55%)]">نسبة الإنجاز</span>
                        <span className="text-[hsl(37_66%_45%)] font-bold">{project.completionPercentage}%</span>
                      </div>
                      <div className="w-full bg-[hsl(220_18%_93%)] rounded-full h-1.5">
                        <div
                          className="bg-[hsl(37_66%_47%)] h-full rounded-full"
                          style={{ width: `${project.completionPercentage}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Stats */}
                  {(project.beneficiariesCount != null || project.trainingSessionsCount != null) && (
                    <div className="flex gap-4 text-xs border-t border-[hsl(220_18%_93%)] pt-3 mb-3">
                      {project.beneficiariesCount != null && (
                        <div className="flex items-center gap-1 text-[hsl(220_10%_55%)]">
                          <Users className="w-3 h-3" />
                          <span>{project.beneficiariesCount.toLocaleString("ar-SA")} مستفيد</span>
                        </div>
                      )}
                      {project.trainingSessionsCount != null && (
                        <div className="flex items-center gap-1 text-[hsl(220_10%_55%)]">
                          <GraduationCap className="w-3 h-3" />
                          <span>{project.trainingSessionsCount.toLocaleString("ar-SA")} جلسة</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Bottom: read more + donate */}
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1 text-[hsl(228_57%_22%)] font-bold text-sm group-hover:text-[hsl(37_66%_45%)] transition-colors">
                      اقرأ المزيد
                      <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    </div>
                    {(project as any).donationEnabled && (
                      <button
                        type="button"
                        onClick={e => { e.preventDefault(); e.stopPropagation(); setDonationProject(project); }}
                        className="inline-flex items-center gap-1 bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_55%_38%)] text-white text-[11px] font-bold px-3 py-1.5 rounded-lg transition-colors shadow-sm shrink-0"
                      >
                        💛 ادعم المبادرة
                      </button>
                    )}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {donationProject && (
        <DonationModal
          open={!!donationProject}
          onClose={() => setDonationProject(null)}
          project={{
            id: donationProject.id,
            title: donationProject.title,
            description: donationProject.description,
            donationAmount: donationProject.donationAmount,
          }}
        />
      )}
    </div>
  );
}
