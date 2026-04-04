import { Link } from "wouter";
import { useGetImpactStats, useListNews, useListProjects } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Shield, Users, Briefcase, GraduationCap, ArrowLeft,
  Building2, BookOpen, AlertTriangle, FileSearch, HeartHandshake,
  CheckCircle2, ArrowLeftCircle
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

const SERVICES = [
  {
    icon: Shield,
    title: "إدارة المخاطر",
    desc: "تقييم وتحليل المخاطر المؤسسية والمجتمعية وفق أفضل الممارسات الدولية",
    color: "bg-[hsl(228_57%_22%)]",
    light: "bg-[hsl(228_57%_22%/0.06)]",
    text: "text-[hsl(228_57%_22%)]",
  },
  {
    icon: AlertTriangle,
    title: "إدارة الأزمات",
    desc: "بناء خطط الاستجابة للطوارئ وتأهيل الكوادر البشرية للتعامل مع الأزمات",
    color: "bg-[hsl(37_66%_47%)]",
    light: "bg-[hsl(37_66%_47%/0.06)]",
    text: "text-[hsl(37_66%_47%)]",
  },
  {
    icon: BookOpen,
    title: "التدريب والتأهيل",
    desc: "برامج تدريبية متخصصة للقيادات والكوادر المؤسسية في مجال السلامة",
    color: "bg-[hsl(200_70%_35%)]",
    light: "bg-[hsl(200_70%_35%/0.06)]",
    text: "text-[hsl(200_70%_35%)]",
  },
  {
    icon: FileSearch,
    title: "الاستشارات المتخصصة",
    desc: "حلول استشارية مخصصة لتعزيز المرونة المؤسسية والامتثال للمعايير الدولية",
    color: "bg-[hsl(150_55%_32%)]",
    light: "bg-[hsl(150_55%_32%/0.06)]",
    text: "text-[hsl(150_55%_32%)]",
  },
];

export default function Home() {
  const { data: stats, isLoading: statsLoading } = useGetImpactStats();
  const { data: newsPage, isLoading: newsLoading } = useListNews({ limit: 3 });
  const { data: projectsPage, isLoading: projectsLoading } = useListProjects({ status: "active", limit: 3 });

  return (
    <div className="flex flex-col w-full">

      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden bg-[hsl(228_57%_18%)] min-h-[560px] flex items-center">
        {/* Geometric pattern overlay */}
        <div className="absolute inset-0 gov-pattern opacity-40 pointer-events-none" />
        {/* Radial glow */}
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-[hsl(37_66%_47%/0.08)] rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-[hsl(228_57%_40%/0.15)] rounded-full blur-[80px] pointer-events-none" />

        {/* Decorative vertical gold bar */}
        <div className="absolute right-0 top-0 bottom-0 w-1 bg-[hsl(37_66%_47%)] hidden xl:block" />

        <div className="container mx-auto px-6 py-24 relative z-10">
          <div className="max-w-3xl">
            {/* Official badge */}
            <div className="inline-flex items-center gap-2 bg-white/[0.07] border border-white/[0.12] text-white/80 text-xs px-4 py-1.5 rounded-full mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-[hsl(37_66%_60%)]" />
              جمعية سعودية غير ربحية — مرخصة ومعتمدة
            </div>

            <h1 className="text-4xl md:text-[52px] font-black text-white leading-tight mb-6 tracking-tight">
              نحو مجتمع أكثر مرونة<br />
              في مواجهة{" "}
              <span className="text-gold-gradient">المخاطر والأزمات</span>
            </h1>

            <p className="text-lg text-white/65 mb-10 leading-relaxed max-w-2xl">
              جمعية ارتكاز للمخاطر والأزمات — منظمة غير ربحية رائدة تعمل على تعزيز المرونة المجتمعية
              والمؤسسية من خلال برامج نوعية واستشارات متخصصة وفق أعلى المعايير الدولية.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/projects">
                <Button
                  size="lg"
                  className="bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_66%_40%)] text-white font-bold h-13 px-8 text-base rounded-lg shadow-lg shadow-[hsl(37_66%_47%/0.3)] transition-all"
                >
                  اكتشف برامجنا
                </Button>
              </Link>
              <Link href="/governance">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 text-white bg-white/[0.06] hover:bg-white/[0.12] font-bold h-13 px-8 text-base rounded-lg transition-all"
                >
                  تقارير الجمعية
                </Button>
              </Link>
            </div>

            {/* Trust indicators */}
            <div className="flex flex-wrap items-center gap-6 mt-12 pt-10 border-t border-white/[0.10]">
              {[
                "مسجلة بالمركز الوطني لتنمية القطاع غير الربحي",
                "عضو في الشبكة الخليجية لإدارة الأزمات",
                "معتمدة من الدفاع المدني السعودي",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2 text-white/60 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-[hsl(37_66%_60%)] shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== IMPACT STATS BAND ===== */}
      <section className="bg-white border-b border-[hsl(220_18%_91%)] shadow-sm">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x-reverse md:divide-x divide-[hsl(220_18%_91%)]">
            {[
              {
                icon: Users,
                value: statsLoading ? null : stats?.totalBeneficiaries,
                label: "مستفيد من برامجنا",
                color: "text-[hsl(228_57%_22%)]",
                bg: "bg-[hsl(228_57%_22%/0.07)]",
              },
              {
                icon: Briefcase,
                value: statsLoading ? null : stats?.totalProjects,
                label: "مشروع ومبادرة",
                color: "text-[hsl(37_66%_47%)]",
                bg: "bg-[hsl(37_66%_47%/0.07)]",
              },
              {
                icon: GraduationCap,
                value: statsLoading ? null : stats?.totalTrainingSessions,
                label: "جلسة تدريبية",
                color: "text-[hsl(150_55%_32%)]",
                bg: "bg-[hsl(150_55%_32%/0.07)]",
              },
            ].map((stat, i) => (
              <div key={i} className="flex items-center gap-5 px-10 py-8">
                <div className={`w-14 h-14 rounded-xl ${stat.bg} flex items-center justify-center shrink-0`}>
                  <stat.icon className={`w-7 h-7 ${stat.color}`} />
                </div>
                <div>
                  <div className={`text-3xl font-black stat-number ${stat.color}`}>
                    {stat.value == null
                      ? <Skeleton className="h-9 w-28" />
                      : stat.value.toLocaleString("ar-SA")}
                  </div>
                  <div className="text-sm text-[hsl(220_10%_50%)] font-medium mt-0.5">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== OUR SERVICES ===== */}
      <section className="py-20 bg-[hsl(220_20%_97%)]">
        <div className="container mx-auto px-6">
          <div className="mb-12">
            <p className="text-[hsl(37_66%_47%)] text-sm font-bold tracking-widest uppercase mb-2">خدماتنا</p>
            <h2 className="text-3xl font-black text-[hsl(228_57%_18%)] section-title">
              مجالات تخصصنا
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICES.map((svc) => (
              <div
                key={svc.title}
                className="gov-card bg-white rounded-xl p-7 flex flex-col gap-4 cursor-default"
              >
                <div className={`w-12 h-12 rounded-lg ${svc.light} flex items-center justify-center shrink-0`}>
                  <svc.icon className={`w-6 h-6 ${svc.text}`} />
                </div>
                <div>
                  <h3 className={`text-base font-bold ${svc.text} mb-2`}>{svc.title}</h3>
                  <p className="text-[hsl(220_10%_50%)] text-sm leading-relaxed">{svc.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ACTIVE PROJECTS ===== */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="text-[hsl(37_66%_47%)] text-sm font-bold tracking-widest uppercase mb-2">برامجنا</p>
              <h2 className="text-3xl font-black text-[hsl(228_57%_18%)] section-title">
                المشاريع الجارية
              </h2>
            </div>
            <Link
              href="/projects"
              className="hidden md:flex items-center gap-1.5 text-[hsl(228_57%_22%)] hover:text-[hsl(37_66%_47%)] font-semibold text-sm transition-colors group"
            >
              عرض كل المشاريع
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projectsLoading
              ? Array(3).fill(0).map((_, i) => (
                  <div key={i} className="rounded-xl border border-[hsl(220_18%_91%)] overflow-hidden">
                    <Skeleton className="h-48 w-full rounded-none" />
                    <div className="p-6 space-y-3">
                      <Skeleton className="h-5 w-3/4" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </div>
                  </div>
                ))
              : projectsPage?.items.length === 0
              ? (
                <div className="col-span-full text-center py-16 bg-muted/30 rounded-xl">
                  <p className="text-muted-foreground">لا توجد مشاريع جارية حالياً</p>
                </div>
              )
              : projectsPage?.items.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="gov-card bg-white rounded-xl overflow-hidden flex flex-col group"
                  >
                    {/* Image / Placeholder */}
                    <div className="h-44 bg-[hsl(228_57%_22%/0.04)] relative overflow-hidden">
                      {project.imageUrl ? (
                        <img
                          src={project.imageUrl}
                          alt={project.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Building2 className="w-14 h-14 text-[hsl(228_57%_22%/0.15)]" />
                        </div>
                      )}
                      {/* Category tag */}
                      <div className="absolute top-3 right-3 bg-[hsl(37_66%_47%)] text-white text-[11px] font-bold px-3 py-1 rounded-full">
                        {project.category}
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col">
                      <div className="inline-flex items-center gap-1.5 bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] text-[11px] font-bold px-2.5 py-1 rounded-full w-fit mb-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                        جارٍ التنفيذ
                      </div>
                      <h3 className="text-base font-bold text-[hsl(228_57%_18%)] line-clamp-2 mb-2 group-hover:text-[hsl(37_66%_45%)] transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[hsl(220_10%_50%)] line-clamp-2 flex-1 mb-4">{project.description}</p>

                      {project.completionPercentage != null && (
                        <div>
                          <div className="flex justify-between text-xs font-semibold mb-1.5">
                            <span className="text-[hsl(220_10%_55%)]">نسبة الإنجاز</span>
                            <span className="text-[hsl(37_66%_45%)]">{project.completionPercentage}%</span>
                          </div>
                          <div className="w-full bg-[hsl(220_18%_93%)] rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-[hsl(37_66%_47%)] h-full rounded-full transition-all duration-700"
                              style={{ width: `${project.completionPercentage}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* ===== GOLD DIVIDER ===== */}
      <div className="h-1 bg-gradient-to-l from-[hsl(37_66%_47%)] via-[hsl(37_66%_60%)] to-transparent" />

      {/* ===== NEWS SECTION ===== */}
      <section className="py-20 bg-[hsl(220_20%_97%)]">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <p className="text-[hsl(37_66%_47%)] text-sm font-bold tracking-widest uppercase mb-2">الأخبار</p>
              <h2 className="text-3xl font-black text-[hsl(228_57%_18%)] section-title">
                المركز الإعلامي
              </h2>
            </div>
            <Link
              href="/news"
              className="hidden md:flex items-center gap-1.5 text-[hsl(228_57%_22%)] hover:text-[hsl(37_66%_47%)] font-semibold text-sm transition-colors group"
            >
              تصفح كل الأخبار
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {newsLoading
              ? Array(3).fill(0).map((_, i) => (
                  <div key={i} className="flex flex-col gap-3">
                    <Skeleton className="h-52 w-full rounded-xl" />
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                ))
              : newsPage?.items.map((article, idx) => (
                  <Link
                    key={article.id}
                    href={`/news/${article.id}`}
                    className="group flex flex-col gap-0 gov-card rounded-xl overflow-hidden bg-white"
                  >
                    {/* Image */}
                    <div className="h-48 bg-[hsl(228_57%_22%/0.04)] relative overflow-hidden shrink-0">
                      {article.imageUrl ? (
                        <img
                          src={article.imageUrl}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          {idx === 0
                            ? <Shield className="w-12 h-12 text-[hsl(228_57%_22%/0.15)]" />
                            : <BookOpen className="w-12 h-12 text-[hsl(228_57%_22%/0.15)]" />
                          }
                        </div>
                      )}
                      {article.featured && (
                        <div className="absolute top-3 right-3 bg-[hsl(37_66%_47%)] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                          مميز
                        </div>
                      )}
                    </div>
                    {/* Content */}
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center gap-2 text-xs text-[hsl(220_10%_55%)] mb-3">
                        <span className="bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] font-semibold px-2.5 py-0.5 rounded-full">
                          {article.category}
                        </span>
                        <span>·</span>
                        <span>{format(new Date(article.publishedAt), 'd MMM yyyy', { locale: arSA })}</span>
                      </div>
                      <h3 className="text-[15px] font-bold text-[hsl(228_57%_18%)] line-clamp-2 mb-2 group-hover:text-[hsl(37_66%_45%)] transition-colors flex-1">
                        {article.title}
                      </h3>
                      <p className="text-sm text-[hsl(220_10%_55%)] line-clamp-2">{article.summary}</p>
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* ===== CTA SECTION ===== */}
      <section className="relative overflow-hidden bg-[hsl(228_57%_18%)] gov-stripe py-24">
        <div className="absolute inset-0 gov-pattern opacity-30 pointer-events-none" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <HeartHandshake className="w-14 h-14 text-[hsl(37_66%_60%)] mx-auto mb-6" />
            <h2 className="text-3xl font-black text-white mb-5">
              ساهم معنا في بناء مجتمع آمن ومرن
            </h2>
            <p className="text-lg text-white/60 mb-10 leading-relaxed">
              نعمل بشفافية ومسؤولية لتحقيق أهدافنا الاستراتيجية والتنموية بالشراكة مع مختلف القطاعات.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/governance">
                <Button
                  size="lg"
                  className="bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_66%_40%)] text-white font-bold h-13 px-8 text-base rounded-lg shadow-lg"
                >
                  اطلع على تقارير الحوكمة
                </Button>
              </Link>
              <Link href="/projects">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 text-white bg-white/[0.06] hover:bg-white/[0.12] font-bold h-13 px-8 text-base rounded-lg"
                >
                  برامجنا ومشاريعنا
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
