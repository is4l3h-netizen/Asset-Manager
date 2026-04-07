import { useState } from "react";
import { Link } from "wouter";
import { useGetImpactStats, useListNews, useListProjects, useListPartners, useListProgramAreas } from "@workspace/api-client-react";
import DonationModal from "@/components/DonationModal";
import { Skeleton } from "@/components/ui/skeleton";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import {
  Shield, Users, GraduationCap, ArrowLeft, BookOpen,
  HeartHandshake, ClipboardList, Siren, Brain, Award,
  FileSearch, CalendarDays, Clock, Play,
  ShieldCheck, BarChart3, BookMarked, Network,
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

const BASE = import.meta.env.BASE_URL;

/* ── Saudi institutional SVG icons ─────────────────────────────────── */
function IconCrisisOps({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} style={style}>
      <rect x="4" y="8" width="32" height="24" rx="3" stroke="currentColor" strokeWidth="2.2"/>
      <rect x="10" y="14" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
      <rect x="22" y="14" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
      <path d="M10 26h20M16 32v-4M24 32v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      <circle cx="20" cy="4" r="2" fill="currentColor"/>
      <path d="M20 6v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}
function IconRiskAssess({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} style={style}>
      <path d="M20 4L34 12V20C34 28 27 34.5 20 37C13 34.5 6 28 6 20V12L20 4Z" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M14 20l4 4 8-8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconPalm({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} style={style}>
      <path d="M20 36V18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M20 18C20 18 14 16 10 10C14 10 18 14 20 18Z" fill="currentColor" opacity=".7"/>
      <path d="M20 18C20 18 26 16 30 10C26 10 22 14 20 18Z" fill="currentColor" opacity=".7"/>
      <path d="M20 22C20 22 12 20 8 14C12 14 17 18 20 22Z" fill="currentColor" opacity=".5"/>
      <path d="M20 22C20 22 28 20 32 14C28 14 23 18 20 22Z" fill="currentColor" opacity=".5"/>
      <path d="M17 36h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
  );
}
function IconPartners({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} style={style}>
      <circle cx="14" cy="14" r="6" stroke="currentColor" strokeWidth="2.2"/>
      <circle cx="26" cy="14" r="6" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M8 34c0-5.523 2.686-10 6-10h12c3.314 0 6 4.477 6 10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
  );
}
function IconResearch({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} style={style}>
      <circle cx="18" cy="18" r="10" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M25.5 25.5L34 34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M14 18h8M18 14v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}
function IconSafety({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} style={style}>
      <path d="M20 4L34 10V22C34 30 27 36 20 38C13 36 6 30 6 22V10L20 4Z" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M14 20h12M20 14v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

const PROGRAM_ICON_TEMPLATES = [
  { CustomIcon: IconRiskAssess,  icon: Shield,        color: "#1B2B6B", bg: "#EEF1FB" },
  { CustomIcon: IconCrisisOps,   icon: Siren,         color: "#C8973B", bg: "#FBF4E8" },
  { CustomIcon: null,            icon: GraduationCap, color: "#1B2B6B", bg: "#EEF1FB" },
  { CustomIcon: IconResearch,    icon: Brain,         color: "#C8973B", bg: "#FBF4E8" },
  { CustomIcon: null,            icon: ClipboardList, color: "#1B2B6B", bg: "#EEF1FB" },
  { CustomIcon: IconPartners,    icon: HeartHandshake,color: "#C8973B", bg: "#FBF4E8" },
  { CustomIcon: IconSafety,      icon: FileSearch,    color: "#1B2B6B", bg: "#EEF1FB" },
  { CustomIcon: null,            icon: Award,         color: "#C8973B", bg: "#FBF4E8" },
];

const STATIC_PARTNERS = [
  { id: -1, name: "المركز الوطني لتنمية القطاع غير الربحي", nameEn: "NCNP", logoUrl: null, websiteUrl: null, active: true },
  { id: -2, name: "الدفاع المدني السعودي",                   nameEn: "SRCD", logoUrl: null, websiteUrl: null, active: true },
  { id: -3, name: "وزارة الداخلية",                           nameEn: "MOI",  logoUrl: null, websiteUrl: null, active: true },
  { id: -4, name: "هيئة الهلال الأحمر السعودي",              nameEn: "SRCA", logoUrl: null, websiteUrl: null, active: true },
  { id: -5, name: "الشبكة الخليجية لإدارة الأزمات",           nameEn: "GNCM", logoUrl: null, websiteUrl: null, active: true },
];

const PROJECT_FALLBACK_IMAGES = [
  `${BASE}images/project-emergency.png`,
  `${BASE}images/project-assessment.png`,
  `${BASE}images/project-training.png`,
];

/* governance trust items */
const TRUST_ITEMS = [
  { icon: ShieldCheck, title: "إشراف مباشر", desc: "مجلس إدارة يضم نخبة من الكفاءات الوطنية وذوي الخبرة في إدارة الأزمات." },
  { icon: BarChart3,   title: "تقارير دورية", desc: "نشر سنوي للبيانات المالية المدققة وتقارير الأثر المجتمعي والمؤسسي." },
  { icon: BookMarked,  title: "الأنظمة واللوائح", desc: "التزام كامل بأنظمة المنظمات غير الربحية في المملكة العربية السعودية." },
  { icon: Network,     title: "شراكات استراتيجية", desc: "شبكة من الشراكات مع الجهات الحكومية والدولية المتخصصة." },
];

/* ═══════════════════════════════════════════════════════════════════ */
export default function Home() {
  const [donationProject, setDonationProject] = useState<any>(null);
  const { data: stats, isLoading: statsLoading } = useGetImpactStats();
  const { data: newsPage, isLoading: newsLoading } = useListNews({ limit: 4 });
  const { data: projectsPage, isLoading: projectsLoading } = useListProjects({ status: "active", limit: 6 });
  const { data: partnersData } = useListPartners({ active: true });
  const { data: programAreasData } = useListProgramAreas({ active: true });
  const displayPartners = (partnersData && partnersData.length > 0) ? partnersData : STATIC_PARTNERS;
  const { settings } = useSiteSettings();

  const workAreasRaw = settings["about_work_areas"] || "تقييم المخاطر المؤسسية|إدارة الأزمات والطوارئ|التدريب وبناء القدرات|البحث والدراسات المتخصصة|الشراكات المجتمعية والحكومية|خطط استمرارية الأعمال|أبحاث السلامة المجتمعية|معايير الجودة والأداء";
  const programLabels = workAreasRaw.split("|").filter(Boolean);
  const PROGRAM_AREAS = programLabels.map((label, i) => ({
    ...PROGRAM_ICON_TEMPLATES[i % PROGRAM_ICON_TEMPLATES.length],
    label,
  }));

  const heroStat1Num = settings["home_hero_stat1_number"] || "+١٢٠";
  const heroStat1Label = settings["home_hero_stat1_label"] || "دورة تدريبية";
  const heroStat2Num = settings["home_hero_stat2_number"] || "+٤٥";
  const heroStat2Label = settings["home_hero_stat2_label"] || "مشروع وطني";
  const stat1Label = settings["home_stat1_label"] || "مستفيد من البرامج التوعوية";
  const stat2Label = settings["home_stat2_label"] || "مشروع وطني منفذ";
  const stat3Label = settings["home_stat3_label"] || "دورة تدريبية متخصصة";
  const programsTitle = settings["home_programs_title"] || "برامجنا ومجالات عملنا";

  const featuredNews = newsPage?.items[0];
  const sideNews = newsPage?.items.slice(1, 4) ?? [];

  return (
    <div className="flex flex-col w-full" dir="rtl">


      {/* ═══════════════════════════════════════════════════════════
          HERO — "The Sovereign Monolith" full-bleed treatment
      ═══════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[580px] h-[60vh] sm:h-[700px] md:h-[820px] flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0 z-0">
          <img
            src={`${BASE}images/hero-main.png`}
            alt="فريق إدارة المخاطر والأزمات"
            className="w-full h-full object-cover object-center"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
          />
          {/* Deep RTL gradient overlay — dark right, fades left */}
          <div className="absolute inset-0 bg-gradient-to-l from-[#0a1428]/95 via-[#1B2B6B]/75 to-[#1B2B6B]/20" />
          {/* Subtle gold triangle accent bottom-left */}
          <div
            className="absolute bottom-0 left-0 w-1/3 h-72 pointer-events-none opacity-10"
            style={{ background: "linear-gradient(135deg, #C8973B 0%, transparent 70%)" }}
          />
          {/* Dot texture */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{ backgroundImage: "radial-gradient(circle at 1.5px 1.5px, #C8973B 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        </div>

        {/* Content — right-anchored (RTL) */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-16">
          <div className="max-w-2xl space-y-5 sm:space-y-7">
            {/* Vision badge */}
            <span className="inline-flex items-center gap-2 py-1.5 px-3 sm:px-4 border-r-4 border-[#C8973B] bg-white/5 backdrop-blur-sm text-[#C8973B] font-bold text-xs sm:text-sm tracking-wide">
              <IconPalm className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              رؤية ٢٠٣٠ — جمعية سعودية معتمدة
            </span>

            <h1 className="text-[2rem] sm:text-5xl md:text-[4.25rem] font-extrabold text-white leading-[1.15] sm:leading-[1.12] tracking-tight">
              ارتكاز لبناء<br />
              <span className="text-[#C8973B]">مجتمع آمن ومرن</span>
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-white/75 max-w-xl leading-relaxed">
              تعمل ارتكاز على تعزيز ثقافة إدارة المخاطر والأزمات في المجتمع السعودي وفق أحدث المعايير العالمية لضمان استدامة الأعمال وسلامة الإنسان.
            </p>

            <div className="flex flex-wrap gap-3 sm:gap-4 pt-1">
              <Link href="/projects"
                className="bg-[#C8973B] text-white px-7 sm:px-10 py-3 sm:py-4 font-bold text-sm sm:text-base hover:bg-[#b8832a] active:scale-95 transition-all"
                style={{ borderRadius: "0.25rem" }}>
                اكتشف البرامج
              </Link>
              <Link href="/governance"
                className="border border-white/25 text-white px-7 sm:px-10 py-3 sm:py-4 font-bold text-sm sm:text-base hover:bg-white/10 transition-all"
                style={{ borderRadius: "0.25rem" }}>
                التقرير السنوي
              </Link>
              <Link href="/about"
                className="text-white/80 flex items-center gap-2 px-3 sm:px-4 py-3 sm:py-4 font-bold text-sm sm:text-base hover:text-[#C8973B] transition-colors">
                <Play className="w-4 h-4" />
                تعرف علينا
              </Link>
            </div>
          </div>
        </div>

        {/* Floating stat badges — bottom right */}
        <div className="absolute bottom-10 left-8 hidden md:flex gap-4 z-10">
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 px-6 py-4 text-white"
            style={{ borderRadius: "0.25rem" }}>
            <div className="text-2xl font-black text-[#C8973B]">{heroStat1Num}</div>
            <div className="text-xs text-white/60 mt-0.5">{heroStat1Label}</div>
          </div>
          <div className="bg-black/40 backdrop-blur-xl border border-white/10 px-6 py-4 text-white"
            style={{ borderRadius: "0.25rem" }}>
            <div className="text-2xl font-black text-white">{heroStat2Num}</div>
            <div className="text-xs text-white/60 mt-0.5">{heroStat2Label}</div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          IMPACT KPI — Monolith cards
      ═══════════════════════════════════════════════════════════ */}
      <section className="py-10 sm:py-14 md:py-20 bg-[#faf9fe] px-5 sm:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              { value: stats?.totalBeneficiaries ?? 15000, label: stat1Label,  suffix: "+", featured: true },
              { value: stats?.totalProjects ?? 45,          label: stat2Label,  suffix: "+", featured: false },
              { value: stats?.totalTrainingSessions ?? 120, label: stat3Label,  suffix: "+", featured: false },
            ].map((s, i) => (
              <div
                key={i}
                className="bg-white p-6 sm:p-8 md:p-9"
                style={{
                  boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)",
                  borderRight: s.featured ? "4px solid #C8973B" : undefined,
                  borderRadius: "0.25rem",
                }}
              >
                <p className="text-slate-500 font-medium mb-2 sm:mb-3 text-xs sm:text-sm">{s.label}</p>
                {statsLoading
                  ? <Skeleton className="h-10 sm:h-12 w-32 sm:w-36 mb-1" />
                  : <h3 className="text-4xl sm:text-5xl font-extrabold text-[#1B2B6B]">
                      {s.value.toLocaleString("en-US")}{s.suffix}
                    </h3>
                }
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          PROGRAM AREAS — Institutional tag strip
      ═══════════════════════════════════════════════════════════ */}
      <section className="py-10 sm:py-14 md:py-20 bg-[#eeedf2] px-5 sm:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-between items-end gap-3 mb-8 sm:mb-12">
            <div>
              <p className="text-[#C8973B] text-xs font-bold tracking-widest uppercase mb-1.5 sm:mb-2">مجالات العمل</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1B2B6B]">{programsTitle}</h2>
            </div>
            <Link href="/programs" className="text-[#C8973B] font-bold text-sm flex items-center gap-1.5 hover:opacity-80 transition-opacity">
              استعرض الكل <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            {programAreasData && programAreasData.length > 0
              ? programAreasData.map((area, idx) => (
                  <Link
                    key={area.id}
                    href={`/programs/${area.slug}`}
                    className="group bg-white p-5 sm:p-7 flex flex-col gap-3 sm:gap-4 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                    style={{
                      boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)",
                      borderRadius: "0.25rem",
                      borderBottom: `3px solid ${area.color}`,
                    }}
                  >
                    <div
                      className="w-12 h-12 flex items-center justify-center"
                      style={{ background: idx % 2 === 0 ? "#EEF1FB" : "#FBF4E8", borderRadius: "0.25rem" }}
                    >
                      <Shield className="w-6 h-6" style={{ color: area.color }} />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-[#1B2B6B] leading-snug group-hover:text-[#C8973B] transition-colors block">
                        {area.title}
                      </span>
                      {area.subtitle && (
                        <span className="text-xs text-slate-400 mt-0.5 block line-clamp-1">{area.subtitle}</span>
                      )}
                    </div>
                  </Link>
                ))
              : PROGRAM_AREAS.map((area, idx) => (
                  <Link
                    key={area.label}
                    href="/programs"
                    className="group bg-white p-5 sm:p-7 flex flex-col gap-3 sm:gap-4 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer"
                    style={{
                      boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)",
                      borderRadius: "0.25rem",
                      borderBottom: idx % 2 === 0 ? "3px solid #C8973B" : "3px solid #1B2B6B",
                    }}
                  >
                    <div
                      className="w-12 h-12 flex items-center justify-center"
                      style={{ background: area.bg, borderRadius: "0.25rem" }}
                    >
                      {area.CustomIcon
                        ? <area.CustomIcon className="w-6 h-6" style={{ color: area.color }} />
                        : <area.icon className="w-6 h-6" style={{ color: area.color }} />
                      }
                    </div>
                    <span className="text-sm font-bold text-[#1B2B6B] leading-snug group-hover:text-[#C8973B] transition-colors">
                      {area.label}
                    </span>
                  </Link>
                ))
            }
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          ACTIVE PROJECTS — Editorial monolith cards
      ═══════════════════════════════════════════════════════════ */}
      <section className="py-10 sm:py-14 md:py-20 bg-[#faf9fe] px-5 sm:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-between items-end gap-3 mb-8 sm:mb-12">
            <div>
              <p className="text-[#C8973B] text-xs font-bold tracking-widest uppercase mb-1.5 sm:mb-2">مشاريعنا الحالية</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1B2B6B]">المبادرات القائمة</h2>
            </div>
            <Link href="/projects"
              className="flex items-center gap-2 text-sm font-bold text-[#1B2B6B] hover:text-[#C8973B] transition-colors">
              عرض الكل <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projectsLoading
              ? Array(6).fill(0).map((_, i) => (
                  <div key={i} className="bg-white overflow-hidden" style={{ borderRadius: "0.25rem", boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)" }}>
                    <Skeleton className="h-52 w-full" />
                    <div className="p-7">
                      <Skeleton className="h-5 w-28 mb-4" style={{ borderRadius: "0.25rem" }} />
                      <Skeleton className="h-6 w-full mb-2" />
                      <Skeleton className="h-2 w-full mt-4" style={{ borderRadius: "0.25rem" }} />
                    </div>
                  </div>
                ))
              : projectsPage?.items.length === 0
              ? (
                <div className="col-span-full text-center py-20 bg-white" style={{ borderRadius: "0.25rem" }}>
                  <p className="text-slate-400 font-medium">لا توجد مشاريع جارية حالياً</p>
                </div>
              )
              : projectsPage?.items.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="group bg-white overflow-hidden flex flex-col hover:-translate-y-1 transition-all duration-300"
                    style={{ borderRadius: "0.25rem", boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)" }}
                  >
                    {/* Image with overlay */}
                    <div className="h-52 relative overflow-hidden">
                      <img
                        src={(project as any).imageUrl || PROJECT_FALLBACK_IMAGES[(project.id - 1) % 3]}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = PROJECT_FALLBACK_IMAGES[(project.id - 1) % 3];
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1B2B6B]/60 to-transparent" />
                      <span className="absolute top-4 right-4 bg-[#C8973B] text-white px-3 py-1 text-xs font-bold"
                        style={{ borderRadius: "0.25rem" }}>
                        {project.category || "مبادرة"}
                      </span>
                    </div>

                    <div className="p-7 flex flex-col flex-1 border-r-4 border-transparent group-hover:border-[#C8973B] transition-all">
                      <h3 className="text-base font-bold text-[#1B2B6B] mb-4 leading-snug group-hover:text-[#C8973B] transition-colors line-clamp-2">
                        {project.title}
                      </h3>

                      {project.completionPercentage != null && (
                        <div className="mb-5">
                          <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-slate-400">نسبة الإنجاز</span>
                            <span className="font-bold text-[#1B2B6B]">{project.completionPercentage}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 overflow-hidden" style={{ borderRadius: "0.25rem" }}>
                            <div className="h-full bg-[#C8973B]" style={{ width: `${project.completionPercentage}%`, borderRadius: "0.25rem" }} />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-auto pt-4" style={{ borderTop: "1px solid rgba(26,37,79,0.06)" }}>
                        {project.beneficiariesCount != null ? (
                          <div className="flex items-center gap-2 text-slate-400 text-xs">
                            <Users className="w-3.5 h-3.5" />
                            <span>{project.beneficiariesCount.toLocaleString("en-US")} مستفيد</span>
                          </div>
                        ) : <div />}
                        <span className="text-[#C8973B] font-bold text-xs flex items-center gap-1">
                          اقرأ المزيد <ArrowLeft className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      {(project as any).donationEnabled && (
                        <button
                          type="button"
                          onClick={e => { e.preventDefault(); e.stopPropagation(); setDonationProject(project); }}
                          className="mt-5 w-full py-3 bg-[#C8973B] hover:bg-[#b8832a] text-white text-sm font-bold transition-colors active:scale-95"
                          style={{ borderRadius: "0.25rem" }}
                        >
                          ادعم المبادرة
                        </button>
                      )}
                    </div>
                  </Link>
                ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          TRUST & GOVERNANCE — Dark navy institutional section
      ═══════════════════════════════════════════════════════════ */}
      <section className="py-12 sm:py-16 md:py-24 bg-[#1B2B6B] px-5 sm:px-8 lg:px-16 relative overflow-hidden">
        {/* Gold triangle accent */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
            <path d="M100 100 L0 0 V100 H100" fill="#C8973B" />
          </svg>
        </div>
        {/* Dot texture */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 1.5px 1.5px, #C8973B 1px, transparent 0)", backgroundSize: "32px 32px" }} />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row gap-10 md:gap-16 items-start">

            {/* Left text block */}
            <div className="lg:w-5/12">
              <p className="text-[#C8973B] text-xs font-bold tracking-widest uppercase mb-3 sm:mb-4">الحوكمة والشفافية</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-4 sm:mb-6 leading-tight">
                ثقة راسخة وحوكمة مؤسسية معتمدة
              </h2>
              <p className="text-white/65 text-sm sm:text-base leading-relaxed mb-7 sm:mb-10">
                تلتزم جمعية ارتكاز بأعلى معايير الحوكمة والشفافية المالية والإدارية، وفق متطلبات المركز الوطني لتنمية القطاع غير الربحي ورؤية المملكة ٢٠٣٠.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/governance"
                  className="bg-[#C8973B] text-white px-8 py-3.5 font-bold text-sm hover:bg-[#b8832a] transition-all"
                  style={{ borderRadius: "0.25rem" }}>
                  وثائق الحوكمة
                </Link>
                <Link href="/about"
                  className="border border-white/20 text-white px-8 py-3.5 font-bold text-sm hover:bg-white/10 transition-all"
                  style={{ borderRadius: "0.25rem" }}>
                  عن الجمعية
                </Link>
              </div>
            </div>

            {/* Right grid */}
            <div className="lg:w-7/12 grid grid-cols-2 gap-3 sm:gap-5">
              {TRUST_ITEMS.map(({ icon: Icon, title, desc }) => (
                <div
                  key={title}
                  className="bg-white/5 backdrop-blur-sm border border-white/10 p-4 sm:p-7 hover:bg-white/10 transition-all"
                  style={{ borderRadius: "0.25rem" }}
                >
                  <div
                    className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center mb-3 sm:mb-5"
                    style={{ background: "rgba(200,151,59,0.15)", borderRadius: "0.25rem" }}
                  >
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#C8973B]" />
                  </div>
                  <h4 className="text-white font-bold mb-1.5 sm:mb-2 text-xs sm:text-sm">{title}</h4>
                  <p className="text-white/55 text-[10px] sm:text-xs leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          PARTNERS — Greyscale institutional strip
      ═══════════════════════════════════════════════════════════ */}
      <section className="py-10 sm:py-14 md:py-20 bg-[#faf9fe] px-5 sm:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <p className="text-center text-xs font-bold tracking-widest text-slate-400 uppercase mb-8 sm:mb-12">شركاؤنا والجهات الداعمة</p>
          <div className="flex flex-wrap justify-center items-center gap-5">
            {displayPartners.map(p => (
              <a
                key={p.id}
                href={p.websiteUrl ?? undefined}
                target={p.websiteUrl ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="group flex items-center gap-3 bg-[#eeedf2] hover:bg-[#e3e2e7] px-6 py-4 transition-all"
                style={{ borderRadius: "0.25rem", cursor: p.websiteUrl ? "pointer" : "default" }}
              >
                {p.logoUrl ? (
                  <img
                    src={p.logoUrl}
                    alt={p.name}
                    className="w-10 h-8 object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                  />
                ) : (
                  <div
                    className="w-9 h-9 bg-[#1B2B6B] group-hover:bg-[#C8973B] flex items-center justify-center text-white text-[8px] font-black shrink-0 transition-colors"
                    style={{ borderRadius: "0.25rem" }}
                  >
                    {(p.nameEn ?? p.name).slice(0, 4)}
                  </div>
                )}
                <span className="text-xs font-bold text-slate-600 group-hover:text-[#1B2B6B] transition-colors whitespace-nowrap">
                  {p.name}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          NEWS — Editorial asymmetric layout
      ═══════════════════════════════════════════════════════════ */}
      <section className="py-10 sm:py-14 md:py-20 bg-[#eeedf2] px-5 sm:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap justify-between items-end gap-3 mb-8 sm:mb-12">
            <div>
              <p className="text-[#C8973B] text-xs font-bold tracking-widest uppercase mb-1.5 sm:mb-2">آخر المستجدات</p>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1B2B6B]">المركز الإعلامي</h2>
            </div>
            <Link href="/news"
              className="flex items-center gap-1.5 text-[#1B2B6B] hover:text-[#C8973B] font-bold text-sm transition-colors">
              جميع الأخبار <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          {newsLoading ? (
            <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
              <div className="lg:col-span-6"><Skeleton className="h-[280px] sm:h-[380px] md:h-[460px] w-full" style={{ borderRadius: "0.25rem" }} /></div>
              <div className="lg:col-span-4 space-y-4">
                {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-28 w-full" style={{ borderRadius: "0.25rem" }} />)}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-10 gap-4 sm:gap-6">
              {/* Featured story */}
              {featuredNews && (
                <Link href={`/news/${featuredNews.id}`}
                  className="lg:col-span-6 relative h-[280px] sm:h-[380px] md:h-[460px] overflow-hidden group"
                  style={{ boxShadow: "0 32px 64px -15px rgba(26,37,79,0.12)", borderRadius: "0.25rem" }}>
                  <img
                    src={featuredNews.imageUrl || `${BASE}images/news-conference.png`}
                    alt={featuredNews.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = `${BASE}images/news-conference.png`; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a1428] via-[#1B2B6B]/50 to-transparent" />
                  <div className="absolute bottom-0 p-5 sm:p-8 text-white">
                    <span className="bg-[#C8973B] text-white px-3 py-1 text-xs font-bold mb-3 sm:mb-4 inline-block"
                      style={{ borderRadius: "0.25rem" }}>
                      {featuredNews.featured ? "خبر رئيسي" : featuredNews.category}
                    </span>
                    <h3 className="text-lg sm:text-2xl font-bold mb-2 sm:mb-3 leading-tight group-hover:text-[#C8973B] transition-colors">
                      {featuredNews.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-white/60">
                      <CalendarDays className="w-3.5 h-3.5" />
                      {format(new Date(featuredNews.publishedAt), "d MMM yyyy", { locale: arSA })}
                    </div>
                  </div>
                </Link>
              )}

              {/* Side news list */}
              <div className="lg:col-span-4 flex flex-col gap-3">
                {sideNews.map((article) => (
                  <Link key={article.id} href={`/news/${article.id}`}
                    className="group flex gap-3 sm:gap-4 items-start bg-white p-3 sm:p-4 hover:bg-[#1B2B6B] transition-all duration-300"
                    style={{ borderRadius: "0.25rem", boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)" }}>
                    <div className="w-20 sm:w-24 h-16 sm:h-20 overflow-hidden shrink-0" style={{ borderRadius: "0.25rem" }}>
                      <img
                        src={article.imageUrl || `${BASE}images/news-conference.png`}
                        alt={article.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => { (e.currentTarget as HTMLImageElement).src = `${BASE}images/news-conference.png`; }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[#C8973B] text-[10px] font-bold uppercase tracking-wider">{article.category}</span>
                      <h4 className="text-[#1B2B6B] group-hover:text-[#C8973B] font-bold leading-snug text-sm mt-1 line-clamp-2 transition-colors">
                        {article.title}
                      </h4>
                      <span className="text-slate-400 group-hover:text-white/50 text-xs flex items-center gap-1 mt-2 transition-colors">
                        <Clock className="w-3 h-3" />
                        {format(new Date(article.publishedAt), "d MMM yyyy", { locale: arSA })}
                      </span>
                    </div>
                  </Link>
                ))}

                <Link href="/news"
                  className="mt-1 w-full py-4 bg-white text-[#1B2B6B] font-bold text-sm text-center hover:bg-[#1B2B6B] hover:text-white transition-all"
                  style={{ borderRadius: "0.25rem", boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)" }}>
                  جميع الأخبار →
                </Link>
              </div>
            </div>
          )}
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
