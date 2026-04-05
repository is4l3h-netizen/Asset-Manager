import { useState } from "react";
import { Link } from "wouter";
import { useGetImpactStats, useListNews, useListProjects } from "@workspace/api-client-react";
import DonationModal from "@/components/DonationModal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Shield, Users, Briefcase, GraduationCap, ArrowLeft,
  BookOpen, AlertTriangle, FileSearch, HeartHandshake,
  CheckCircle2, ClipboardList, Siren, Brain, Award,
  ChevronLeft, CalendarDays, Clock, Star,
  UserPlus, Handshake, Heart
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

const PROGRAM_AREAS = [
  { icon: Shield, label: "تقييم المخاطر", color: "#0F3460" },
  { icon: Siren, label: "إدارة الأزمات", color: "#C8973B" },
  { icon: GraduationCap, label: "التدريب والتأهيل", color: "#0F3460" },
  { icon: Brain, label: "البحث والدراسات", color: "#C8973B" },
  { icon: ClipboardList, label: "خطط الطوارئ", color: "#0F3460" },
  { icon: HeartHandshake, label: "الشراكات المجتمعية", color: "#C8973B" },
  { icon: FileSearch, label: "أبحاث السلامة", color: "#0F3460" },
  { icon: Award, label: "معايير الجودة", color: "#C8973B" },
];

const JOURNEY_STEPS = [
  { num: "١", label: "تشخيص", sub: "تقييم احتياجات المجتمع" },
  { num: "٢", label: "تخطيط", sub: "وضع الاستراتيجية" },
  { num: "٣", label: "تدريب", sub: "بناء القدرات" },
  { num: "٤", label: "تنفيذ", sub: "التطبيق الميداني" },
  { num: "٥", label: "أثر", sub: "قياس الأثر المجتمعي" },
];

const PARTNERS = [
  "المركز الوطني لتنمية القطاع غير الربحي",
  "الشبكة الخليجية لإدارة الأزمات",
  "الدفاع المدني السعودي",
  "وزارة الداخلية",
  "هيئة الهلال الأحمر السعودي",
];

const JOIN_WAYS = [
  {
    icon: UserPlus,
    title: "انضم كعضو",
    desc: "كن جزءاً من مجتمع ارتكاز وشارك في صنع الأثر المجتمعي بالتسجيل كعضو في الجمعية.",
    cta: "سجّل عضويتك",
    color: "hsl(228 57% 22%)",
    bg: "hsl(228 57% 22% / 0.07)",
  },
  {
    icon: Heart,
    title: "تطوّع معنا",
    desc: "أسهم بوقتك وخبرتك في برامجنا وأنشطتنا الميدانية لتعزيز الوعي بثقافة السلامة والجاهزية.",
    cta: "أريد التطوع",
    color: "hsl(37 66% 47%)",
    bg: "hsl(37 66% 47% / 0.07)",
  },
  {
    icon: Handshake,
    title: "شارك كمانح",
    desc: "ادعم مشاريعنا ومبادراتنا بالتبرع أو الرعاية المؤسسية وساهم في بناء مجتمع سعودي أكثر أماناً.",
    cta: "ادعم مبادراتنا",
    color: "hsl(150 55% 32%)",
    bg: "hsl(150 55% 32% / 0.07)",
  },
];

export default function Home() {
  const [donationProject, setDonationProject] = useState<any>(null);
  const { data: stats, isLoading: statsLoading } = useGetImpactStats();
  const { data: newsPage, isLoading: newsLoading } = useListNews({ limit: 4 });
  const { data: projectsPage, isLoading: projectsLoading } = useListProjects({ status: "active", limit: 6 });

  const featuredNews = newsPage?.items[0];
  const sideNews = newsPage?.items.slice(1, 4) ?? [];

  return (
    <div className="flex flex-col w-full">

      {/* ===== HERO ===== */}
      <section className="relative overflow-hidden bg-[hsl(228_57%_18%)] min-h-[520px] flex items-center">
        <div className="absolute inset-0 gov-pattern opacity-30 pointer-events-none" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[hsl(37_66%_47%/0.07)] rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[hsl(228_57%_40%/0.1)] rounded-full blur-[80px] pointer-events-none" />

        <div className="container mx-auto px-6 py-20 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 bg-white/[0.06] border border-white/[0.10] text-white/70 text-xs px-4 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-[hsl(37_66%_60%)]" />
            جمعية سعودية غير ربحية — مرخصة ومعتمدة
          </div>

          <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4 tracking-tight">
            جمعية ارتكاز لبناء
            <br />
            <span className="text-[hsl(37_66%_60%)]">مجتمع آمن ومرن</span>
          </h1>

          <p className="text-base text-white/60 mb-8 max-w-xl mx-auto leading-relaxed">
            نعمل على تمكين المجتمع السعودي من مواجهة المخاطر والأزمات من خلال البرامج التدريبية والأبحاث والمبادرات المجتمعية
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/projects" className="bg-white text-[hsl(228_57%_18%)] hover:bg-white/90 px-6 py-2.5 rounded-lg text-sm font-bold transition-all">
              برامجنا ومبادراتنا
            </Link>
            <Link href="/contact" className="bg-transparent border border-white/25 hover:bg-white/10 text-white px-6 py-2.5 rounded-lg text-sm font-bold transition-all">
              انضم إلينا
            </Link>
            <Link href="/governance" className="bg-transparent border border-white/25 hover:bg-white/10 text-white px-6 py-2.5 rounded-lg text-sm font-bold transition-all">
              التقارير السنوية
            </Link>
          </div>
        </div>
      </section>

      {/* ===== PROGRAM AREAS ===== */}
      <section className="bg-[hsl(220_20%_96%)] py-14">
        <div className="container mx-auto px-6">
          <div className="text-center mb-10">
            <p className="text-[hsl(37_66%_47%)] text-xs font-bold tracking-widest uppercase mb-1">ما نقدمه</p>
            <h2 className="text-2xl font-black text-[hsl(228_57%_18%)]">برامجنا ومجالات عملنا</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {PROGRAM_AREAS.map((area) => (
              <Link
                key={area.label}
                href="/projects"
                className="flex flex-col items-center gap-3 bg-white rounded-xl p-4 text-center hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer border border-transparent hover:border-[hsl(228_57%_22%/0.1)] group"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: area.color + "12" }}
                >
                  <area.icon className="w-6 h-6" style={{ color: area.color }} />
                </div>
                <span className="text-xs font-bold text-[hsl(228_57%_20%)] leading-tight group-hover:text-[hsl(37_66%_45%)] transition-colors">
                  {area.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== IMPACT APPROACH ===== */}
      <section className="bg-[hsl(228_57%_18%)] py-10">
        <div className="container mx-auto px-6">
          <h2 className="text-center text-white/80 text-sm font-bold mb-8 tracking-wide">منهجيتنا في تعزيز المرونة المجتمعية والمؤسسية</h2>
          <div className="flex flex-wrap items-center justify-center gap-0">
            {JOURNEY_STEPS.map((step, i) => (
              <div key={step.num} className="flex items-center">
                <div className="bg-white/[0.06] border border-white/[0.12] rounded-xl px-5 py-3 text-center min-w-[110px]">
                  <div className="text-[hsl(37_66%_60%)] font-black text-xl leading-none mb-1">{step.num}</div>
                  <div className="text-white font-bold text-sm">{step.label}</div>
                  <div className="text-white/40 text-[11px] mt-0.5">{step.sub}</div>
                </div>
                {i < JOURNEY_STEPS.length - 1 && (
                  <ChevronLeft className="w-4 h-4 text-[hsl(37_66%_47%)] mx-1 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== IMPACT STATS ===== */}
      <section className="bg-white border-b border-[hsl(220_18%_91%)]">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x-reverse md:divide-x divide-[hsl(220_18%_91%)]">
            {[
              { icon: Users, value: statsLoading ? null : stats?.totalBeneficiaries, label: "مستفيد ومستفيدة", sub: "من برامجنا وأنشطتنا التوعوية", color: "hsl(228_57%_22%)" },
              { icon: Briefcase, value: statsLoading ? null : stats?.totalProjects, label: "مشروع ومبادرة مجتمعية", sub: "في مجال المخاطر والأزمات", color: "hsl(37_66%_47%)" },
              { icon: GraduationCap, value: statsLoading ? null : stats?.totalTrainingSessions, label: "جلسة تدريبية", sub: "لبناء قدرات كوادر وطنية", color: "hsl(150_55%_32%)" },
            ].map((stat, i) => (
              <div key={i} className="flex items-center gap-5 px-10 py-8">
                <div
                  className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: `hsl(${stat.color.replace(/hsl\((.+)\)/, "$1")} / 0.08)` }}
                >
                  <stat.icon className="w-7 h-7" style={{ color: `hsl(${stat.color.replace(/hsl\((.+)\)/, "$1")})` }} />
                </div>
                <div>
                  <div className="text-3xl font-black stat-number" style={{ color: `hsl(${stat.color.replace(/hsl\((.+)\)/, "$1")})` }}>
                    {stat.value == null
                      ? <Skeleton className="h-9 w-24" />
                      : `+${stat.value.toLocaleString("ar-SA")}`}
                  </div>
                  <div className="text-sm font-bold text-[hsl(228_57%_18%)]">{stat.label}</div>
                  <div className="text-xs text-[hsl(220_10%_55%)] mt-0.5">{stat.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ACTIVE PROJECTS ===== */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <p className="text-[hsl(37_66%_47%)] text-xs font-bold tracking-widest uppercase mb-1">ما نعمل عليه</p>
              <h2 className="text-2xl font-black text-[hsl(228_57%_18%)]">المشاريع والمبادرات الجارية</h2>
            </div>
            <Link
              href="/projects"
              className="hidden md:flex items-center gap-1.5 text-[hsl(228_57%_22%)] hover:text-[hsl(37_66%_47%)] font-semibold text-sm transition-colors group"
            >
              عرض الكل
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projectsLoading
              ? Array(6).fill(0).map((_, i) => (
                  <div key={i} className="rounded-xl border border-[hsl(220_18%_92%)] p-5">
                    <Skeleton className="h-5 w-20 mb-3 rounded-full" />
                    <Skeleton className="h-6 w-full mb-2" />
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-4 w-3/4 mb-4" />
                    <Skeleton className="h-4 w-24" />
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
                    className="group flex flex-col border border-[hsl(220_18%_92%)] rounded-xl p-5 hover:shadow-md hover:border-[hsl(228_57%_22%/0.2)] transition-all bg-white"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[11px] font-bold bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] px-3 py-1 rounded-full">
                        {project.category}
                      </span>
                      <span className="text-[11px] font-bold bg-blue-50 text-blue-700 px-3 py-1 rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
                        جارٍ
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[hsl(228_57%_18%)] line-clamp-2 mb-2 group-hover:text-[hsl(37_66%_45%)] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[hsl(220_10%_52%)] line-clamp-2 flex-1 mb-4 leading-relaxed">
                      {project.description}
                    </p>

                    {project.completionPercentage != null && (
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
                  </Link>
                ))}
          </div>

          <div className="mt-6 md:hidden text-center">
            <Link href="/projects" className="inline-flex items-center gap-2 text-[hsl(228_57%_22%)] font-bold text-sm">
              عرض كل المشاريع <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== PARTNERS STRIP ===== */}
      <section className="bg-[hsl(220_20%_97%)] border-y border-[hsl(220_18%_91%)] py-8">
        <div className="container mx-auto px-6">
          <p className="text-center text-xs text-[hsl(220_10%_55%)] font-bold tracking-widest uppercase mb-6">شركاؤنا والجهات الداعمة</p>
          <div className="flex flex-wrap justify-center items-center gap-6 lg:gap-10">
            {PARTNERS.map(p => (
              <div key={p} className="bg-white border border-[hsl(220_18%_91%)] rounded-lg px-4 py-2.5 text-xs font-bold text-[hsl(228_57%_22%)] hover:border-[hsl(228_57%_22%/0.3)] transition-colors whitespace-nowrap shadow-sm">
                {p}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== JOIN US SECTION ===== */}
      <section className="py-16 bg-[hsl(220_20%_97%)]">
        <div className="container mx-auto px-6">
          <div className="text-center mb-10">
            <p className="text-[hsl(37_66%_47%)] text-xs font-bold tracking-widest uppercase mb-1">شارك في الأثر</p>
            <h2 className="text-2xl font-black text-[hsl(228_57%_18%)]">كيف تساهم معنا؟</h2>
            <p className="text-sm text-[hsl(220_10%_52%)] mt-2 max-w-md mx-auto">
              نُرحّب بجميع أشكال المشاركة المجتمعية في مسيرة بناء وطن أكثر أماناً وجاهزية
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {JOIN_WAYS.map(({ icon: Icon, title, desc, cta, color, bg }) => (
              <div
                key={title}
                className="bg-white rounded-2xl p-7 border border-[hsl(220_18%_91%)] hover:shadow-md hover:border-[hsl(228_57%_22%/0.15)] transition-all flex flex-col"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ background: bg }}
                >
                  <Icon className="w-6 h-6" style={{ color }} />
                </div>
                <h3 className="font-black text-[hsl(228_57%_18%)] text-lg mb-2">{title}</h3>
                <p className="text-sm text-[hsl(220_10%_52%)] leading-relaxed flex-1 mb-6">{desc}</p>
                <Link
                  href="/contact"
                  className="flex items-center gap-1.5 text-sm font-bold transition-colors"
                  style={{ color }}
                >
                  {cta}
                  <ArrowLeft className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== NEWS ===== */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-10">
            <div>
              <p className="text-[hsl(37_66%_47%)] text-xs font-bold tracking-widest uppercase mb-1">أخبار وفعاليات</p>
              <h2 className="text-2xl font-black text-[hsl(228_57%_18%)]">المركز الإعلامي</h2>
            </div>
            <Link
              href="/news"
              className="hidden md:flex items-center gap-1.5 text-[hsl(228_57%_22%)] hover:text-[hsl(37_66%_47%)] font-semibold text-sm transition-colors group"
            >
              جميع الأخبار
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>

          {newsLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3"><Skeleton className="h-80 w-full rounded-xl" /></div>
              <div className="lg:col-span-2 space-y-4">
                {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {featuredNews && (
                <Link
                  href={`/news/${featuredNews.id}`}
                  className="lg:col-span-3 group rounded-xl overflow-hidden border border-[hsl(220_18%_92%)] flex flex-col hover:shadow-lg transition-all"
                >
                  <div className="h-56 bg-[hsl(228_57%_22%/0.05)] relative overflow-hidden">
                    {featuredNews.imageUrl ? (
                      <img
                        src={featuredNews.imageUrl}
                        alt={featuredNews.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[hsl(228_57%_18%)] to-[hsl(228_57%_30%)]">
                        <Shield className="w-16 h-16 text-white/20" />
                      </div>
                    )}
                    {featuredNews.featured && (
                      <div className="absolute top-3 right-3 bg-[hsl(37_66%_47%)] text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Star className="w-3 h-3" /> مميز
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 text-xs text-[hsl(220_10%_55%)] mb-3">
                      <span className="bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] font-semibold px-2.5 py-0.5 rounded-full">
                        {featuredNews.category}
                      </span>
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>{format(new Date(featuredNews.publishedAt), "d MMM yyyy", { locale: arSA })}</span>
                    </div>
                    <h3 className="text-xl font-black text-[hsl(228_57%_18%)] line-clamp-2 mb-3 group-hover:text-[hsl(37_66%_45%)] transition-colors">
                      {featuredNews.title}
                    </h3>
                    <p className="text-sm text-[hsl(220_10%_55%)] line-clamp-3 flex-1 leading-relaxed">{featuredNews.summary}</p>
                    <div className="flex items-center gap-1 text-[hsl(228_57%_22%)] font-bold text-sm mt-4 group-hover:text-[hsl(37_66%_45%)] transition-colors">
                      اقرأ المزيد <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              )}

              <div className="lg:col-span-2 flex flex-col gap-4">
                {sideNews.map((article) => (
                  <Link
                    key={article.id}
                    href={`/news/${article.id}`}
                    className="group flex gap-4 border border-[hsl(220_18%_92%)] rounded-xl p-4 hover:shadow-md hover:border-[hsl(228_57%_22%/0.2)] transition-all bg-white"
                  >
                    {article.imageUrl && (
                      <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0">
                        <img src={article.imageUrl} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="text-[10px] font-bold text-[hsl(228_57%_22%)] bg-[hsl(228_57%_22%/0.07)] px-2 py-0.5 rounded-full">
                          {article.category}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[hsl(228_57%_18%)] line-clamp-2 mb-1 group-hover:text-[hsl(37_66%_45%)] transition-colors leading-snug">
                        {article.title}
                      </h4>
                      <div className="flex items-center gap-1 text-[10px] text-[hsl(220_10%_60%)]">
                        <Clock className="w-3 h-3" />
                        {format(new Date(article.publishedAt), "d MMM yyyy", { locale: arSA })}
                      </div>
                    </div>
                  </Link>
                ))}

                <Link
                  href="/news"
                  className="flex items-center justify-center gap-2 border border-dashed border-[hsl(228_57%_22%/0.3)] rounded-xl p-4 text-sm font-bold text-[hsl(228_57%_22%)] hover:bg-[hsl(228_57%_22%/0.04)] transition-colors"
                >
                  <BookOpen className="w-4 h-4" />
                  عرض كل الأخبار
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="relative overflow-hidden bg-[hsl(228_57%_18%)] py-20">
        <div className="absolute inset-0 gov-pattern opacity-20 pointer-events-none" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-2xl mx-auto text-center">
            <HeartHandshake className="w-12 h-12 text-[hsl(37_66%_60%)] mx-auto mb-5" />
            <h2 className="text-3xl font-black text-white mb-4">
              معاً نبني وطناً أكثر أماناً وجاهزية
            </h2>
            <p className="text-white/55 mb-8 leading-relaxed">
              جمعيتنا مفتوحة للجميع — أفراداً ومؤسسات وجهات حكومية. انضم إلى مجتمع ارتكاز وكن جزءاً من التغيير.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_66%_40%)] text-white px-7 py-3 rounded-lg text-sm font-bold transition-all shadow-lg">
                انضم إلينا الآن
              </Link>
              <Link href="/governance" className="bg-white/[0.06] border border-white/20 hover:bg-white/[0.12] text-white px-7 py-3 rounded-lg text-sm font-bold transition-all">
                تقارير الحوكمة
              </Link>
              <Link href="/projects" className="bg-white/[0.06] border border-white/20 hover:bg-white/[0.12] text-white px-7 py-3 rounded-lg text-sm font-bold transition-all">
                برامجنا ومشاريعنا
              </Link>
            </div>
          </div>
        </div>
      </section>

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
