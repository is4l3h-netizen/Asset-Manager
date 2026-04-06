import { useState } from "react";
import { Link } from "wouter";
import { useGetImpactStats, useListNews, useListProjects } from "@workspace/api-client-react";
import DonationModal from "@/components/DonationModal";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Shield, Users, Briefcase, GraduationCap, ArrowLeft,
  BookOpen, HeartHandshake, ClipboardList, Siren, Brain, Award,
  FileSearch, Star, CalendarDays, Clock, UserPlus, Handshake,
  Heart, Play, ChevronLeft
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

const PROGRAM_AREAS = [
  { icon: Shield,        label: "تقييم المخاطر",       color: "#1B2B6B", bg: "#EEF1FB" },
  { icon: Siren,         label: "إدارة الأزمات",        color: "#C8973B", bg: "#FBF4E8" },
  { icon: GraduationCap, label: "التدريب والتأهيل",     color: "#1B2B6B", bg: "#EEF1FB" },
  { icon: Brain,         label: "البحث والدراسات",      color: "#C8973B", bg: "#FBF4E8" },
  { icon: ClipboardList, label: "خطط الطوارئ",          color: "#1B2B6B", bg: "#EEF1FB" },
  { icon: HeartHandshake,label: "الشراكات المجتمعية",  color: "#C8973B", bg: "#FBF4E8" },
  { icon: FileSearch,    label: "أبحاث السلامة",        color: "#1B2B6B", bg: "#EEF1FB" },
  { icon: Award,         label: "معايير الجودة",        color: "#C8973B", bg: "#FBF4E8" },
];

const BASE = import.meta.env.BASE_URL;

const PROJECT_FALLBACK_IMAGES = [
  `${BASE}images/project-emergency.png`,
  `${BASE}images/project-assessment.png`,
  `${BASE}images/project-training.png`,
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
    title: "العضوية",
    desc: "انضم لنخبة الخبراء والممارسين في مجال إدارة المخاطر واستفد من مزايا حصرية.",
    cta: "سجّل عضويتك",
    href: "/contact",
    border: "#1B2B6B",
    btnBg: "#1B2B6B",
    btnText: "white",
  },
  {
    icon: Heart,
    title: "التطوع",
    desc: "كن جزءاً من فرقنا الميدانية وساهم بمهاراتك في نشر الوعي المجتمعي.",
    cta: "بادر بالتطوع",
    href: "/volunteer",
    border: "#C8973B",
    btnBg: "#C8973B",
    btnText: "white",
  },
  {
    icon: Handshake,
    title: "التبرع",
    desc: "دعمك المادي يساهم في استدامة المشاريع البحثية والتوعوية للجمعية.",
    cta: "ساهم بالتبرع",
    href: "/contact",
    border: "#e2e8f0",
    btnBg: "transparent",
    btnText: "#1B2B6B",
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
    <div className="flex flex-col w-full" dir="rtl">

      {/* ===== HERO ===== */}
      <section className="relative bg-[#1B2B6B] min-h-[680px] flex items-center overflow-hidden">
        {/* Dot-grid pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 2px 2px, #C8973B 1px, transparent 0)", backgroundSize: "40px 40px" }} />

        <div className="max-w-7xl mx-auto px-8 w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center z-10 py-20">

          {/* Left — Text */}
          <div className="text-white space-y-7">
            <div className="inline-flex items-center gap-2 bg-white/[0.07] border border-white/[0.12] text-white/70 text-xs px-4 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8973B]" />
              جمعية سعودية غير ربحية — مرخصة ومعتمدة
            </div>
            <h1 className="text-5xl md:text-6xl font-black leading-tight">
              جمعية ارتكاز لبناء<br />
              <span className="text-[#C8973B]">مجتمع آمن ومرن</span>
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
              تعمل ارتكاز على تعزيز ثقافة إدارة المخاطر والأزمات في المجتمع السعودي وفق أحدث المعايير العالمية لضمان استدامة الأعمال وسلامة الإنسان.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/projects"
                className="bg-[#C8973B] text-[#1B2B6B] px-8 py-4 rounded-lg font-bold text-base hover:bg-white transition-all">
                اكتشف برامجنا
              </Link>
              <Link href="/governance"
                className="border border-white/30 bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-lg font-bold text-base hover:bg-white/20 transition-all">
                التقرير السنوي
              </Link>
              <Link href="/about"
                className="text-white flex items-center gap-2 px-4 py-4 font-bold text-base hover:text-[#C8973B] transition-colors">
                <Play className="w-5 h-5" />
                تعرف علينا
              </Link>
            </div>
          </div>

          {/* Right — Rotated card with photo */}
          <div className="hidden md:block relative">
            <div className="w-full h-[480px] rounded-2xl overflow-hidden shadow-2xl rotate-2 relative">
              <img
                src={`${BASE}images/hero-main.png`}
                alt="فريق إدارة المخاطر"
                className="w-full h-full object-cover"
              />
              {/* Gradient overlay for depth */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B2B6B]/80 via-transparent to-transparent" />
              {/* Corner stats */}
              <div className="absolute top-5 left-5 bg-black/30 backdrop-blur-md border border-white/20 rounded-xl p-3 text-white text-center">
                <div className="text-2xl font-black text-[#C8973B]">+١٢٠</div>
                <div className="text-[11px] opacity-80">دورة تدريبية</div>
              </div>
              <div className="absolute top-5 right-5 bg-black/30 backdrop-blur-md border border-white/20 rounded-xl p-3 text-white text-center">
                <div className="text-2xl font-black">+٤٥</div>
                <div className="text-[11px] opacity-80">مشروع وطني</div>
              </div>
              {/* Bottom label */}
              <div className="absolute bottom-5 right-5 left-5">
                <div className="flex items-center gap-3">
                  <img src="/logo-nobg.png" alt="ارتكاز" className="w-10 h-10 object-contain opacity-90" />
                  <span className="text-white font-bold text-sm">ارتكاز للمخاطر والأزمات</span>
                </div>
              </div>
            </div>
            {/* 2030 overlay card */}
            <div className="absolute -bottom-6 -left-6 w-60 bg-[#1B2B6B]/80 backdrop-blur-xl rounded-xl p-5 border border-white/10 shadow-xl">
              <div className="text-white space-y-1">
                <span className="text-4xl font-black text-[#C8973B]">2030</span>
                <p className="text-xs text-white/60 leading-relaxed mt-1">نساهم في تحقيق مستهدفات رؤية المملكة في تعزيز التطوع وجودة الحياة.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== PROGRAM AREAS ===== */}
      <section className="py-16 bg-[#F2F3F6]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {PROGRAM_AREAS.map((area) => (
              <Link
                key={area.label}
                href="/projects"
                className="bg-white p-5 rounded-2xl text-center shadow-[0_2px_20px_rgba(27,43,107,0.05)] hover:shadow-[0_6px_32px_rgba(27,43,107,0.14)] hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:bg-[#C8973B] transition-all duration-300 shadow-sm"
                  style={{ background: area.bg }}
                >
                  <area.icon className="w-6 h-6 group-hover:text-white transition-colors duration-300" style={{ color: area.color }} />
                </div>
                <span className="text-xs font-bold text-[#1B2B6B] block leading-tight group-hover:text-[#C8973B] transition-colors">
                  {area.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== IMPACT STATS ===== */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              {statsLoading
                ? <Skeleton className="h-12 w-40 mx-auto mb-2" />
                : <div className="text-5xl font-black text-[#C8973B] mb-2">+{(stats?.totalBeneficiaries ?? 15000).toLocaleString("ar-SA")}</div>
              }
              <div className="text-slate-500 font-medium">مستفيد من البرامج التوعوية</div>
            </div>
            <div className="text-center md:border-x border-slate-100">
              {statsLoading
                ? <Skeleton className="h-12 w-24 mx-auto mb-2" />
                : <div className="text-5xl font-black text-[#C8973B] mb-2">+{(stats?.totalProjects ?? 45).toLocaleString("ar-SA")}</div>
              }
              <div className="text-slate-500 font-medium">مشروع وطني منفذ</div>
            </div>
            <div className="text-center">
              {statsLoading
                ? <Skeleton className="h-12 w-32 mx-auto mb-2" />
                : <div className="text-5xl font-black text-[#C8973B] mb-2">+{(stats?.totalTrainingSessions ?? 120).toLocaleString("ar-SA")}</div>
              }
              <div className="text-slate-500 font-medium">دورة تدريبية متخصصة</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== ACTIVE PROJECTS ===== */}
      <section className="py-24 bg-[#F2F3F6]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex justify-between items-end mb-12">
            <div className="space-y-2">
              <span className="text-[#C8973B] font-bold tracking-widest uppercase text-sm">مشاريعنا الحالية</span>
              <h2 className="text-4xl font-black text-[#1B2B6B]">المبادرات القائمة</h2>
            </div>
            <Link href="/projects"
              className="text-[#1B2B6B] font-bold flex items-center gap-2 hover:text-[#C8973B] transition-colors text-sm">
              عرض الكل
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {projectsLoading
              ? Array(6).fill(0).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_20px_rgba(27,43,107,0.06)]">
                    <Skeleton className="h-52 w-full" />
                    <div className="p-7">
                      <Skeleton className="h-5 w-24 mb-4 rounded-full" />
                      <Skeleton className="h-6 w-full mb-2" />
                      <Skeleton className="h-4 w-3/4 mb-4" />
                      <Skeleton className="h-2 w-full rounded-full" />
                    </div>
                  </div>
                ))
              : projectsPage?.items.length === 0
              ? (
                <div className="col-span-full text-center py-16 bg-white rounded-2xl">
                  <p className="text-slate-400">لا توجد مشاريع جارية حالياً</p>
                </div>
              )
              : projectsPage?.items.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="group bg-white rounded-2xl overflow-hidden shadow-[0_2px_20px_rgba(27,43,107,0.06)] hover:shadow-[0_8px_48px_rgba(27,43,107,0.14)] transition-all flex flex-col"
                  >
                    {/* Image / Fallback photo */}
                    <div className="h-52 relative overflow-hidden">
                      {(() => {
                        const imgSrc = (project as any).imageUrl || PROJECT_FALLBACK_IMAGES[(project.id - 1) % 3];
                        return (
                          <img
                            src={imgSrc}
                            alt={project.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = PROJECT_FALLBACK_IMAGES[(project.id - 1) % 3];
                            }}
                          />
                        );
                      })()}
                      <span className="absolute top-4 right-4 bg-[#C8973B] text-white px-3 py-1 rounded-full text-xs font-bold">
                        {project.category || "مبادرة"}
                      </span>
                    </div>

                    <div className="p-7 flex flex-col flex-1">
                      <h3 className="text-lg font-black text-[#1B2B6B] mb-4 leading-snug group-hover:text-[#C8973B] transition-colors line-clamp-2">
                        {project.title}
                      </h3>

                      {project.completionPercentage != null && (
                        <div className="mb-4">
                          <div className="flex justify-between text-xs mb-2">
                            <span className="text-slate-400">نسبة الإنجاز</span>
                            <span className="font-bold text-[#1B2B6B]">{project.completionPercentage}٪</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#C8973B] rounded-full transition-all" style={{ width: `${project.completionPercentage}%` }} />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-auto pt-4">
                        {project.beneficiariesCount != null ? (
                          <div className="flex items-center gap-2 text-slate-400 text-sm">
                            <Users className="w-4 h-4" />
                            <span>{project.beneficiariesCount.toLocaleString("ar-SA")} مستفيد</span>
                          </div>
                        ) : <div />}
                        <div className="flex items-center gap-1 text-[#C8973B] font-bold text-sm">
                          اقرأ المزيد
                        </div>
                      </div>

                      {(project as any).donationEnabled && (
                        <button
                          type="button"
                          onClick={e => { e.preventDefault(); e.stopPropagation(); setDonationProject(project); }}
                          className="mt-4 w-full py-2.5 bg-[#C8973B] hover:bg-[#b8832a] text-white text-sm font-bold rounded-xl transition-colors"
                        >
                          💛 ادعم المبادرة
                        </button>
                      )}
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* ===== PARTNERS STRIP ===== */}
      <section className="py-12 bg-[#F2F3F6] grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
        <div className="max-w-7xl mx-auto px-8 overflow-hidden">
          <div className="flex flex-wrap justify-center items-center gap-10 md:gap-20">
            {PARTNERS.map(p => (
              <div key={p} className="text-lg font-bold text-[#1B2B6B]">{p}</div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CONTRIBUTION SECTION ===== */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black text-[#1B2B6B] mb-4">ساهم معنا في بناء المجتمع</h2>
            <p className="text-slate-500 max-w-2xl mx-auto leading-relaxed">
              نُرحّب بجميع أشكال المشاركة المجتمعية في مسيرة بناء وطن أكثر أماناً وجاهزية
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {JOIN_WAYS.map(({ icon: Icon, title, desc, cta, href, border, btnBg, btnText }) => (
              <div
                key={title}
                className="bg-white p-10 rounded-2xl text-center shadow-[0_2px_20px_rgba(27,43,107,0.06)] hover:-translate-y-2 transition-all duration-300 flex flex-col"
                style={{ borderTop: `4px solid ${border}` }}
              >
                <Icon className="w-12 h-12 mx-auto mb-6" style={{ color: border === "#e2e8f0" ? "#94a3b8" : border }} />
                <h3 className="text-2xl font-black text-[#1B2B6B] mb-4">{title}</h3>
                <p className="text-slate-500 mb-8 leading-relaxed flex-1">{desc}</p>
                <Link
                  href={href}
                  className="w-full py-3 rounded-xl font-bold text-sm transition-all hover:opacity-90 inline-block"
                  style={{
                    background: btnBg === "transparent" ? "transparent" : btnBg,
                    color: btnText,
                    border: btnBg === "transparent" ? `2px solid #1B2B6B` : "none",
                  }}
                >
                  {cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== NEWS SECTION ===== */}
      <section className="py-24 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex items-center gap-4 mb-12">
            <div className="h-10 w-1.5 bg-[#C8973B] rounded-full" />
            <h2 className="text-4xl font-black text-[#1B2B6B]">المركز الإعلامي</h2>
            <div className="flex-1" />
            <Link href="/news"
              className="hidden md:flex items-center gap-1.5 text-[#1B2B6B] hover:text-[#C8973B] font-bold text-sm transition-colors">
              جميع الأخبار <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          {newsLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-10 gap-8">
              <div className="lg:col-span-6"><Skeleton className="h-[480px] w-full rounded-2xl" /></div>
              <div className="lg:col-span-4 space-y-5">
                {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-28 w-full rounded-2xl" />)}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-10 gap-8">
              {/* Featured */}
              {featuredNews && (
                <Link href={`/news/${featuredNews.id}`}
                  className="lg:col-span-6 relative h-[480px] rounded-2xl overflow-hidden group shadow-[0_4px_40px_rgba(27,43,107,0.12)]">
                  <img
                    src={featuredNews.imageUrl || `${BASE}images/news-conference.png`}
                    alt={featuredNews.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = `${BASE}images/news-conference.png`; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B2B6B] via-[#1B2B6B]/40 to-transparent" />
                  <div className="absolute bottom-0 p-8 text-white">
                    <span className="bg-[#C8973B] px-3 py-1 rounded-full text-xs font-bold mb-4 inline-block">
                      {featuredNews.featured ? "خبر رئيسي" : featuredNews.category}
                    </span>
                    <h3 className="text-2xl font-black mb-3 leading-tight group-hover:text-[#C8973B] transition-colors">
                      {featuredNews.title}
                    </h3>
                    <div className="flex items-center gap-4 text-sm opacity-70">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5" />
                        {format(new Date(featuredNews.publishedAt), "d MMM yyyy", { locale: arSA })}
                      </span>
                    </div>
                  </div>
                </Link>
              )}

              {/* Side list */}
              <div className="lg:col-span-4 flex flex-col gap-5">
                {sideNews.map((article) => (
                  <Link key={article.id} href={`/news/${article.id}`}
                    className="flex gap-4 items-start group cursor-pointer p-3 rounded-2xl hover:bg-[#F2F3F6] transition-colors">
                    <div className="w-28 h-24 rounded-xl overflow-hidden flex-shrink-0">
                      <img
                        src={article.imageUrl || `${BASE}images/news-conference.png`}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = `${BASE}images/news-conference.png`; }}
                      />
                    </div>
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <span className="text-[#C8973B] text-[10px] font-black uppercase tracking-wider">{article.category}</span>
                      <h4 className="text-[#1B2B6B] font-bold leading-snug group-hover:text-[#C8973B] transition-colors text-sm line-clamp-2">
                        {article.title}
                      </h4>
                      <span className="text-slate-400 text-xs flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {format(new Date(article.publishedAt), "d MMM yyyy", { locale: arSA })}
                      </span>
                    </div>
                  </Link>
                ))}

                <Link href="/news"
                  className="mt-2 w-full py-4 bg-[#F2F3F6] text-[#1B2B6B] font-bold rounded-xl hover:bg-[#1B2B6B] hover:text-white transition-all text-center text-sm">
                  كل الأخبار
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===== FINAL CTA ===== */}
      <section className="py-24 bg-[#1B2B6B] relative overflow-hidden">
        {/* Diagonal gold stripe */}
        <div className="absolute top-0 left-0 w-1/3 h-full bg-[#C8973B] opacity-5 -skew-x-12 -translate-x-1/4 pointer-events-none" />
        <div className="absolute top-0 right-0 w-1/4 h-full bg-[#C8973B] opacity-5 -skew-x-12 translate-x-1/4 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-8 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            هل أنت مستعد لتكون جزءاً من التغيير؟
          </h2>
          <p className="text-slate-300 text-xl max-w-2xl mx-auto mb-12 leading-relaxed">
            انضم إلينا اليوم وساهم في بناء مجتمع أكثر أماناً ومرونة وقدرة على مواجهة التحديات المستقبلية.
          </p>
          <div className="flex flex-wrap justify-center gap-5">
            <Link href="/contact"
              className="bg-[#C8973B] text-[#1B2B6B] px-10 py-4 rounded-xl font-black text-base hover:bg-white transition-all shadow-lg">
              انضم إلينا الآن
            </Link>
            <Link href="/projects"
              className="border border-white/30 text-white px-10 py-4 rounded-xl font-bold text-base hover:bg-white/10 transition-all">
              التحق بالبرامج
            </Link>
            <Link href="/contact"
              className="bg-white text-[#1B2B6B] px-10 py-4 rounded-xl font-bold text-base hover:bg-[#C8973B] hover:text-white transition-all">
              تواصل معنا
            </Link>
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
