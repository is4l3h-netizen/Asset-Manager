import { useState } from "react";
import { useParams, Link } from "wouter";
import { useGetProject, getGetProjectQueryKey } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, GraduationCap, Calendar, Target, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";
import DonationModal from "@/components/DonationModal";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useBreadcrumbs } from "@/hooks/useBreadcrumbs";

const statusLabels: Record<string, string> = {
  active: "جارٍ التنفيذ",
  completed: "مكتمل",
  upcoming: "قادم",
};

export default function ProjectDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const [donationOpen, setDonationOpen] = useState(false);
  
  const { data: project, isLoading } = useGetProject(id, { 
    query: { enabled: !!id, queryKey: getGetProjectQueryKey(id) } 
  });

  useDocumentMeta({
    title: project?.title || "مشروع",
    description:
      project?.description ||
      "تعرف على مشاريع جمعية ارتكاز ومبادراتها الوطنية في إدارة المخاطر والأزمات.",
    image: project?.imageUrl || "/images/project-training.jpg",
    path: id ? `/projects/${id}` : "/projects",
    type: "article",
  });

  useBreadcrumbs(
    project
      ? [
          { name: "الرئيسية", path: "/" },
          { name: "البرامج والمبادرات المجتمعية", path: "/projects" },
          { name: project.title, path: `/projects/${project.id}` },
        ]
      : null,
  );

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

  const statusColors: Record<string, string> = {
    active: "bg-blue-500 text-white",
    completed: "bg-green-600 text-white",
    upcoming: "bg-[hsl(37_66%_47%)] text-white",
  };

  return (
    <div className="pb-24">
      {/* Hero Header */}
      <div className="bg-[hsl(228_57%_18%)] gov-pattern">
        <div className="container mx-auto px-6 py-16">
          <Link href="/projects" className="inline-flex items-center text-white/60 hover:text-white transition-colors mb-8 text-sm gap-1.5">
            <ArrowRight className="w-4 h-4" /> العودة للمشاريع والمبادرات
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="bg-[hsl(37_66%_47%)] text-white text-xs font-bold px-3 py-1.5 rounded-full">
              {project.category}
            </span>
            <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${statusColors[project.status] || "bg-gray-500 text-white"}`}>
              {statusLabels[project.status]}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-black text-white leading-tight max-w-4xl mb-4">
            {project.title}
          </h1>
          <p className="text-lg text-white/65 max-w-3xl leading-relaxed">{project.description}</p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Main Content */}
          <div className="lg:col-span-2">
            {project.imageUrl && (
              <img
                src={project.imageUrl}
                alt={project.title}
                className="w-full h-auto rounded-xl shadow-md mb-10"
              />
            )}

            {project.goals && (
              <div className="mb-8">
                <h2 className="text-xl font-black text-[hsl(228_57%_18%)] mb-4 flex items-center gap-2 section-title">
                  <Target className="w-5 h-5 text-[hsl(37_66%_47%)]" />
                  أهداف المشروع
                </h2>
                <div className="bg-[hsl(220_20%_97%)] border border-[hsl(220_18%_91%)] p-6 rounded-xl text-[hsl(220_10%_35%)] whitespace-pre-wrap leading-relaxed text-sm">
                  {project.goals}
                </div>
              </div>
            )}

            {project.targetAudience && (
              <div className="mb-8">
                <h2 className="text-xl font-black text-[hsl(228_57%_18%)] mb-4 flex items-center gap-2 section-title">
                  <ShieldCheck className="w-5 h-5 text-[hsl(37_66%_47%)]" />
                  الفئة المستهدفة
                </h2>
                <p className="text-[hsl(220_10%_40%)] leading-relaxed">{project.targetAudience}</p>
              </div>
            )}

            {project.galleryImages && (
              <div className="mt-10">
                <h3 className="text-xl font-black text-[hsl(228_57%_18%)] mb-5">معرض الصور</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <div className="aspect-square bg-muted rounded-lg overflow-hidden">
                    <img src={project.galleryImages} alt="معرض" className="w-full h-full object-cover" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Impact Card */}
            <div className="bg-white border border-[hsl(220_18%_91%)] rounded-xl p-6">
              <h3 className="font-black text-[hsl(228_57%_18%)] text-base mb-5 pb-4 border-b border-[hsl(220_18%_91%)]">
                أثر المشروع
              </h3>
              <div className="space-y-5">
                {project.beneficiariesCount != null && (
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[hsl(228_57%_22%/0.07)] flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5 text-[hsl(228_57%_22%)]" />
                    </div>
                    <div>
                      <div className="text-xs text-[hsl(220_10%_55%)]">عدد المستفيدين</div>
                      <div className="text-xl font-black text-[hsl(228_57%_22%)]">
                        {project.beneficiariesCount.toLocaleString('ar-SA')}
                      </div>
                    </div>
                  </div>
                )}
                {project.trainingSessionsCount != null && (
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[hsl(37_66%_47%/0.07)] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-5 h-5 text-[hsl(37_66%_47%)]" />
                    </div>
                    <div>
                      <div className="text-xs text-[hsl(220_10%_55%)]">جلسات تدريبية</div>
                      <div className="text-xl font-black text-[hsl(37_66%_47%)]">
                        {project.trainingSessionsCount.toLocaleString('ar-SA')}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Details Card */}
            <div className="bg-white border border-[hsl(220_18%_91%)] rounded-xl p-6">
              <h3 className="font-black text-[hsl(228_57%_18%)] text-base mb-5 pb-4 border-b border-[hsl(220_18%_91%)]">
                تفاصيل المشروع
              </h3>
              <div className="space-y-4">
                {project.startDate && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[hsl(220_10%_55%)] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-[hsl(220_10%_55%)]">تاريخ البدء</div>
                      <div className="font-semibold text-sm text-[hsl(228_57%_18%)]">
                        {format(new Date(project.startDate), 'd MMMM yyyy', { locale: arSA })}
                      </div>
                    </div>
                  </div>
                )}
                {project.endDate && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-[hsl(220_10%_55%)] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs text-[hsl(220_10%_55%)]">تاريخ الانتهاء</div>
                      <div className="font-semibold text-sm text-[hsl(228_57%_18%)]">
                        {format(new Date(project.endDate), 'd MMMM yyyy', { locale: arSA })}
                      </div>
                    </div>
                  </div>
                )}
                {project.completionPercentage != null && (
                  <div className="pt-3 mt-1 border-t border-[hsl(220_18%_91%)]">
                    <div className="flex justify-between text-xs font-semibold mb-2">
                      <span className="text-[hsl(220_10%_55%)]">نسبة الإنجاز</span>
                      <span className="text-[hsl(37_66%_45%)]">{project.completionPercentage}%</span>
                    </div>
                    <div className="w-full bg-[hsl(220_18%_93%)] rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-[hsl(37_66%_47%)] h-full rounded-full"
                        style={{ width: `${project.completionPercentage}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Donation CTA — ميسر */}
            {project.donationEnabled && (
              <>
                <div className="rounded-xl overflow-hidden border border-[hsl(37_66%_47%/0.3)]">
                  <div className="bg-gradient-to-b from-[hsl(37_66%_47%)] to-[hsl(37_55%_38%)] p-6 text-center">
                    <div className="w-14 h-14 rounded-full bg-white/15 flex items-center justify-center mx-auto mb-3">
                      <span className="text-2xl">💛</span>
                    </div>
                    <h3 className="font-black text-white text-base mb-1">ادعم هذا المشروع</h3>
                    <p className="text-xs text-white/80 mb-5 leading-relaxed">تبرعك يُحدث فرقاً حقيقياً في حياة المستفيدين. ادعمنا عبر منصة ميسر.</p>
                    <button
                      type="button"
                      onClick={() => setDonationOpen(true)}
                      className="flex items-center justify-center gap-2 w-full bg-white text-[hsl(37_55%_35%)] hover:bg-white/90 py-3 rounded-xl font-black text-sm transition-colors shadow-lg"
                    >
                      <span>تبرع الآن</span>
                      <span className="bg-[hsl(37_66%_47%/0.15)] text-[hsl(37_55%_30%)] text-[10px] font-bold px-2 py-0.5 rounded-full">ميسر</span>
                    </button>
                  </div>
                  <div className="bg-[hsl(37_50%_97%)] px-4 py-2.5 flex items-center justify-center gap-2">
                    <span className="text-[10px] text-[hsl(37_40%_45%)]">💳 دفع آمن عبر منصة</span>
                    <span className="text-[10px] font-black text-[hsl(37_55%_35%)]">ميسر</span>
                  </div>
                </div>
                <DonationModal
                  open={donationOpen}
                  onClose={() => setDonationOpen(false)}
                  project={{
                    id: project.id,
                    title: project.title,
                    description: project.description,
                    donationAmount: (project as any).donationAmount,
                  }}
                />
              </>
            )}

            {/* Partnership CTA */}
            <div className="bg-[hsl(228_57%_18%)] rounded-xl p-6 text-center gov-pattern">
              <ShieldCheck className="w-10 h-10 mx-auto mb-3 text-[hsl(37_66%_60%)]" />
              <h3 className="font-black text-white text-base mb-2">ساهم في هذا المشروع</h3>
              <p className="text-xs text-white/60 mb-5 leading-relaxed">ندعو كافة الجهات لتعزيز شراكاتها ودعم مبادراتنا.</p>
              <Link
                href="/contact"
                className="block w-full bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_66%_40%)] text-white py-2.5 rounded-lg font-bold text-sm transition-colors"
              >
                تواصل معنا
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
