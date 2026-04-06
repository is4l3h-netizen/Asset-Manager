import { useState } from "react";
import { Link } from "wouter";
import { useGetImpactStats, useListNews, useListProjects, useListPartners } from "@workspace/api-client-react";
import DonationModal from "@/components/DonationModal";
import { Skeleton } from "@/components/ui/skeleton";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import {
  Shield, Users, GraduationCap, ArrowLeft, BookOpen,
  HeartHandshake, ClipboardList, Siren, Brain, Award,
  FileSearch, CalendarDays, Clock, UserPlus, Heart, Handshake, Play,
} from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

const BASE = import.meta.env.BASE_URL;

/* ── Saudi institutional SVG icons ─────────────────────────────────── */
function IconCrisisOps({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className}>
      <rect x="4" y="8" width="32" height="24" rx="3" stroke="currentColor" strokeWidth="2.2"/>
      <rect x="10" y="14" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
      <rect x="22" y="14" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
      <path d="M10 26h20M16 32v-4M24 32v-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      <circle cx="20" cy="4" r="2" fill="currentColor"/>
      <path d="M20 6v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}
function IconRiskAssess({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className}>
      <path d="M20 4L34 12V20C34 28 27 34.5 20 37C13 34.5 6 28 6 20V12L20 4Z" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M14 20l4 4 8-8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconPalm({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className}>
      <path d="M20 36V18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M20 18C20 18 14 16 10 10C14 10 18 14 20 18Z" fill="currentColor" opacity=".7"/>
      <path d="M20 18C20 18 26 16 30 10C26 10 22 14 20 18Z" fill="currentColor" opacity=".7"/>
      <path d="M20 22C20 22 12 20 8 14C12 14 17 18 20 22Z" fill="currentColor" opacity=".5"/>
      <path d="M20 22C20 22 28 20 32 14C28 14 23 18 20 22Z" fill="currentColor" opacity=".5"/>
      <path d="M17 36h6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
  );
}
function IconPartners({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className}>
      <circle cx="14" cy="14" r="6" stroke="currentColor" strokeWidth="2.2"/>
      <circle cx="26" cy="14" r="6" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M8 34c0-5.523 2.686-10 6-10h12c3.314 0 6 4.477 6 10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/>
    </svg>
  );
}
function IconResearch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className}>
      <circle cx="18" cy="18" r="10" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M25.5 25.5L34 34" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
      <path d="M14 18h8M18 14v8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}
function IconSafety({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className}>
      <path d="M20 4L34 10V22C34 30 27 36 20 38C13 36 6 30 6 22V10L20 4Z" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M14 20h12M20 14v12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

/* ── Program icon templates (style cycles) ───────────────────────── */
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

/* ── Partners (static fallback when DB is empty) ───────────────────── */
const STATIC_PARTNERS = [
  { id: -1, name: "المركز الوطني لتنمية القطاع غير الربحي", nameEn: "NCNP", logoUrl: null, websiteUrl: null, active: true },
  { id: -2, name: "الدفاع المدني السعودي",                   nameEn: "SRCD", logoUrl: null, websiteUrl: null, active: true },
  { id: -3, name: "وزارة الداخلية",                           nameEn: "MOI",  logoUrl: null, websiteUrl: null, active: true },
  { id: -4, name: "هيئة الهلال الأحمر السعودي",              nameEn: "SRCA", logoUrl: null, websiteUrl: null, active: true },
  { id: -5, name: "الشبكة الخليجية لإدارة الأزمات",           nameEn: "GNCM", logoUrl: null, websiteUrl: null, active: true },
];

/* ── Contribution ways ─────────────────────────────────────────────── */
const JOIN_WAYS = [
  {
    CustomIcon: UserPlus,
    title: "العضوية",
    desc: "انضم لنخبة الخبراء والممارسين في مجال إدارة المخاطر واستفد من مزايا حصرية.",
    cta: "سجّل عضويتك",
    href: "/contact",
    border: "#1B2B6B",
    btnBg: "#1B2B6B",
    btnText: "white",
  },
  {
    CustomIcon: Heart,
    title: "التطوع",
    desc: "كن جزءاً من فرقنا الميدانية وساهم بمهاراتك في نشر الوعي المجتمعي.",
    cta: "بادر بالتطوع",
    href: "/volunteer",
    border: "#C8973B",
    btnBg: "#C8973B",
    btnText: "white",
  },
  {
    CustomIcon: Handshake,
    title: "التبرع",
    desc: "دعمك المادي يساهم في استدامة المشاريع البحثية والتوعوية للجمعية.",
    cta: "ساهم بالتبرع",
    href: "/contact",
    border: "#e2e8f0",
    btnBg: "transparent",
    btnText: "#1B2B6B",
  },
];

const PROJECT_FALLBACK_IMAGES = [
  `${BASE}images/project-emergency.png`,
  `${BASE}images/project-assessment.png`,
  `${BASE}images/project-training.png`,
];

/* ═══════════════════════════════════════════════════════════════════ */
export default function Home() {
  const [donationProject, setDonationProject] = useState<any>(null);
  const { data: stats, isLoading: statsLoading } = useGetImpactStats();
  const { data: newsPage, isLoading: newsLoading } = useListNews({ limit: 4 });
  const { data: projectsPage, isLoading: projectsLoading } = useListProjects({ status: "active", limit: 6 });
  const { data: partnersData } = useListPartners({ active: true });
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

      {/* ── Vision 2030 Affiliation Strip ── */}
      <div className="bg-gradient-to-l from-[#006C35] via-[#005629] to-[#003D1F] text-white py-2 text-center text-xs font-bold tracking-wider hidden md:flex items-center justify-center gap-6">
        <span className="opacity-60">|</span>
        <span className="flex items-center gap-2">
          <IconPalm className="w-4 h-4 text-white" />
          نحقق مستهدفات رؤية المملكة ٢٠٣٠ في تعزيز التطوع والمرونة الوطنية
        </span>
        <span className="opacity-60">|</span>
        <span className="text-[#C8973B]">جمعية مرخصة لدى المركز الوطني لتنمية القطاع غير الربحي</span>
        <span className="opacity-60">|</span>
      </div>

      {/* ═══ HERO ═══════════════════════════════════════════════════ */}
      <section className="relative bg-[#1B2B6B] min-h-[680px] flex items-center overflow-hidden">
        {/* Islamic geometric pattern overlay */}
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: `url(${BASE}images/pattern-islamic.png)`,
            backgroundSize: "320px 320px",
          }} />
        {/* Dot grid fallback */}
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 2px 2px, #C8973B 1px, transparent 0)", backgroundSize: "40px 40px" }} />
        {/* Gold glow top-right */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-[#C8973B]/10 rounded-full blur-[80px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-8 w-full grid grid-cols-1 md:grid-cols-2 gap-12 items-center z-10 py-20">

          {/* Text side */}
          <div className="text-white space-y-7">
            {/* Official badge */}
            <div className="inline-flex items-center gap-3 bg-white/[0.07] border border-[#C8973B]/30 text-white/80 text-xs px-4 py-2 rounded-full">
              <span className="flex items-center gap-1.5">
                <IconPalm className="w-4 h-4 text-[#C8973B]" />
                <span className="text-[#C8973B] font-bold">جمعية سعودية غير ربحية</span>
              </span>
              <span className="w-px h-3 bg-white/20" />
              <span>مرخصة ومعتمدة</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-black leading-tight">
              جمعية ارتكاز لبناء<br />
              <span className="text-[#C8973B]">مجتمع آمن ومرن</span>
            </h1>

            <p className="text-lg text-slate-300 leading-relaxed max-w-xl">
              تعمل ارتكاز على تعزيز ثقافة إدارة المخاطر والأزمات في المجتمع السعودي وفق أحدث المعايير العالمية لضمان استدامة الأعمال وسلامة الإنسان.
            </p>

            {/* Vision 2030 badge */}
            <div className="flex items-center gap-3 bg-[#006C35]/30 border border-[#006C35]/50 rounded-xl px-4 py-3 w-fit">
              <div className="w-8 h-8 bg-[#006C35] rounded-lg flex items-center justify-center">
                <IconPalm className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-xs text-white/50">نساهم في تحقيق</div>
                <div className="text-sm font-black text-white">رؤية المملكة ٢٠٣٠</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 pt-1">
              <Link href="/projects"
                className="bg-[#C8973B] text-[#1B2B6B] px-8 py-4 rounded-xl font-black text-base hover:bg-white transition-all shadow-lg shadow-[#C8973B]/30">
                اكتشف برامجنا
              </Link>
              <Link href="/governance"
                className="border border-white/30 bg-white/10 backdrop-blur-md text-white px-8 py-4 rounded-xl font-bold text-base hover:bg-white/20 transition-all">
                التقرير السنوي
              </Link>
              <Link href="/about"
                className="text-white flex items-center gap-2 px-4 py-4 font-bold text-base hover:text-[#C8973B] transition-colors">
                <Play className="w-5 h-5" />
                تعرف علينا
              </Link>
            </div>
          </div>

          {/* Image card */}
          <div className="hidden md:block relative">
            <div className="w-full h-[480px] rounded-2xl overflow-hidden shadow-2xl rotate-2 relative border border-white/10">
              <img
                src={`${BASE}images/hero-main.png`}
                alt="فريق إدارة المخاطر السعودي"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B2B6B]/80 via-transparent to-transparent" />
              {/* Stat badges */}
              <div className="absolute top-5 left-5 bg-black/40 backdrop-blur-md border border-white/20 rounded-xl p-3 text-white text-center">
                <div className="text-2xl font-black text-[#C8973B]">{heroStat1Num}</div>
                <div className="text-[11px] opacity-80">{heroStat1Label}</div>
              </div>
              <div className="absolute top-5 right-5 bg-black/40 backdrop-blur-md border border-white/20 rounded-xl p-3 text-white text-center">
                <div className="text-2xl font-black">{heroStat2Num}</div>
                <div className="text-[11px] opacity-80">{heroStat2Label}</div>
              </div>
              {/* Bottom brand bar */}
              <div className="absolute bottom-5 right-5 left-5 flex items-center gap-3">
                <img src="/logo-nobg.png" alt="ارتكاز" className="w-10 h-10 object-contain opacity-90" />
                <span className="text-white font-bold text-sm">ارتكاز للمخاطر والأزمات</span>
              </div>
            </div>
            {/* 2030 floating card */}
            <div className="absolute -bottom-8 -left-6 bg-[#006C35]/90 backdrop-blur-xl rounded-xl p-5 border border-white/10 shadow-xl w-56">
              <div className="flex items-center gap-2 mb-2">
                <IconPalm className="w-5 h-5 text-white" />
                <span className="text-white/70 text-xs">مستهدفات رؤية</span>
              </div>
              <span className="text-3xl font-black text-white">2030</span>
              <p className="text-xs text-white/60 leading-relaxed mt-1">تعزيز التطوع وجودة الحياة وديمومة المؤسسات.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ PROGRAM AREAS ══════════════════════════════════════════ */}
      <section className="py-16 bg-[#F2F3F6]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="h-px flex-1 bg-[#C8973B]/30 max-w-20" />
              <p className="text-[#C8973B] text-xs font-black tracking-widest uppercase">مجالات العمل</p>
              <div className="h-px flex-1 bg-[#C8973B]/30 max-w-20" />
            </div>
            <h2 className="text-3xl font-black text-[#1B2B6B]">{programsTitle}</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {PROGRAM_AREAS.map((area) => {
              const IconCmp = area.CustomIcon || area.icon;
              return (
                <Link
                  key={area.label}
                  href="/projects"
                  className="bg-white p-5 rounded-2xl text-center shadow-[0_2px_20px_rgba(27,43,107,0.06)] hover:shadow-[0_6px_32px_rgba(27,43,107,0.14)] hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer border border-transparent hover:border-[#C8973B]/20"
                >
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:bg-[#C8973B] transition-all duration-300"
                    style={{ background: area.bg }}
                  >
                    {area.CustomIcon
                      ? <area.CustomIcon className="w-7 h-7 group-hover:text-white transition-colors duration-300" style={{ color: area.color }} />
                      : <area.icon className="w-7 h-7 group-hover:text-white transition-colors duration-300" style={{ color: area.color }} />
                    }
                  </div>
                  <span className="text-xs font-bold text-[#1B2B6B] block leading-snug group-hover:text-[#C8973B] transition-colors">
                    {area.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ IMPACT STATS ═══════════════════════════════════════════ */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { value: stats?.totalBeneficiaries ?? 15000, label: stat1Label, suffix: "+" },
              { value: stats?.totalProjects ?? 45,          label: stat2Label, suffix: "+" },
              { value: stats?.totalTrainingSessions ?? 120, label: stat3Label, suffix: "+" },
            ].map((s, i) => (
              <div key={i} className={`text-center ${i === 1 ? "md:border-x border-slate-100" : ""}`}>
                {statsLoading
                  ? <Skeleton className="h-12 w-36 mx-auto mb-2" />
                  : <div className="text-5xl font-black text-[#C8973B] mb-2">
                      {s.suffix}{s.value.toLocaleString("ar-SA")}
                    </div>
                }
                <div className="text-slate-500 font-bold">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ ACTIVE PROJECTS ════════════════════════════════════════ */}
      <section className="py-24 bg-[#F2F3F6]">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex justify-between items-end mb-12">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-1 h-5 bg-[#C8973B] rounded-full" />
                <span className="text-[#C8973B] font-black tracking-widest uppercase text-xs">مشاريعنا الحالية</span>
              </div>
              <h2 className="text-4xl font-black text-[#1B2B6B]">المبادرات القائمة</h2>
            </div>
            <Link href="/projects"
              className="flex items-center gap-2 text-sm font-bold text-[#1B2B6B] hover:text-[#C8973B] transition-colors">
              عرض الكل <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {projectsLoading
              ? Array(6).fill(0).map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-[0_2px_20px_rgba(27,43,107,0.06)]">
                    <Skeleton className="h-52 w-full" />
                    <div className="p-7">
                      <Skeleton className="h-5 w-28 mb-4 rounded-full" />
                      <Skeleton className="h-6 w-full mb-2" />
                      <Skeleton className="h-2 w-full rounded-full mt-4" />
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
                    className="group bg-white rounded-2xl overflow-hidden shadow-[0_2px_20px_rgba(27,43,107,0.06)] hover:shadow-[0_8px_48px_rgba(27,43,107,0.15)] transition-all flex flex-col"
                  >
                    <div className="h-52 relative overflow-hidden">
                      <img
                        src={(project as any).imageUrl || PROJECT_FALLBACK_IMAGES[(project.id - 1) % 3]}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = PROJECT_FALLBACK_IMAGES[(project.id - 1) % 3];
                        }}
                      />
                      {/* Gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1B2B6B]/50 to-transparent" />
                      {/* Category badge */}
                      <span className="absolute top-4 right-4 bg-[#C8973B] text-white px-3 py-1 rounded-full text-xs font-bold shadow">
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
                            <span className="font-black text-[#1B2B6B]">{project.completionPercentage}٪</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-[#C8973B] rounded-full" style={{ width: `${project.completionPercentage}%` }} />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-50">
                        {project.beneficiariesCount != null ? (
                          <div className="flex items-center gap-2 text-slate-400 text-xs">
                            <Users className="w-3.5 h-3.5" />
                            <span>{project.beneficiariesCount.toLocaleString("ar-SA")} مستفيد</span>
                          </div>
                        ) : <div />}
                        <span className="text-[#C8973B] font-bold text-sm flex items-center gap-1">
                          اقرأ المزيد <ArrowLeft className="w-3.5 h-3.5" />
                        </span>
                      </div>

                      {(project as any).donationEnabled && (
                        <button
                          type="button"
                          onClick={e => { e.preventDefault(); e.stopPropagation(); setDonationProject(project); }}
                          className="mt-4 w-full py-2.5 bg-[#C8973B] hover:bg-[#b8832a] text-white text-sm font-bold rounded-xl transition-colors"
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

      {/* ═══ PARTNERS STRIP ══════════════════════════════════════════ */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex items-center justify-center gap-3 mb-10">
            <div className="h-px flex-1 bg-[#C8973B]/20 max-w-24" />
            <p className="text-center text-xs text-slate-400 font-black tracking-widest uppercase">شركاؤنا والجهات الداعمة</p>
            <div className="h-px flex-1 bg-[#C8973B]/20 max-w-24" />
          </div>
          <div className="flex flex-wrap justify-center items-stretch gap-4">
            {displayPartners.map(p => (
              <a
                key={p.id}
                href={p.websiteUrl ?? undefined}
                target={p.websiteUrl ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={`flex items-center gap-3 bg-[#F2F3F6] hover:bg-[#EEF1FB] border border-transparent hover:border-[#1B2B6B]/10 px-5 py-4 rounded-2xl transition-all group ${p.websiteUrl ? "cursor-pointer" : "cursor-default"}`}
              >
                {/* Logo or monogram */}
                {p.logoUrl ? (
                  <div className="w-12 h-10 flex items-center justify-center shrink-0">
                    <img
                      src={p.logoUrl}
                      alt={p.name}
                      className="max-w-full max-h-full object-contain filter grayscale group-hover:grayscale-0 transition-all duration-300"
                      onError={e => {
                        const wrapper = (e.currentTarget as HTMLImageElement).parentElement;
                        if (wrapper) {
                          wrapper.innerHTML = `<div class="w-10 h-10 rounded-xl bg-[#1B2B6B] flex items-center justify-center text-white text-[9px] font-black">${(p.nameEn ?? p.name.slice(0, 4)).slice(0, 4)}</div>`;
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-xl bg-[#1B2B6B] flex items-center justify-center text-white text-[9px] font-black shrink-0 group-hover:bg-[#C8973B] transition-colors">
                    {(p.nameEn ?? p.name).slice(0, 4)}
                  </div>
                )}
                <span className="text-xs font-bold text-[#1B2B6B] group-hover:text-[#C8973B] transition-colors whitespace-nowrap">
                  {p.name}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CONTRIBUTION SECTION ═══════════════════════════════════ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-8">
          <div className="text-center mb-16">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="h-px flex-1 bg-[#C8973B]/30 max-w-20" />
              <p className="text-[#C8973B] text-xs font-black tracking-widest uppercase">شارك في الأثر</p>
              <div className="h-px flex-1 bg-[#C8973B]/30 max-w-20" />
            </div>
            <h2 className="text-4xl font-black text-[#1B2B6B] mb-4">ساهم معنا في بناء المجتمع</h2>
            <p className="text-slate-500 max-w-2xl mx-auto leading-relaxed">
              نُرحّب بجميع أشكال المشاركة المجتمعية في مسيرة بناء وطن أكثر أماناً وجاهزية
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {JOIN_WAYS.map(({ CustomIcon, title, desc, cta, href, border, btnBg, btnText }) => (
              <div
                key={title}
                className="bg-white p-10 rounded-2xl text-center shadow-[0_2px_20px_rgba(27,43,107,0.06)] hover:-translate-y-2 transition-all duration-300 flex flex-col"
                style={{ borderTop: `4px solid ${border}` }}
              >
                <div
                  className="w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center"
                  style={{ background: border === "#e2e8f0" ? "#F2F3F6" : border + "15" }}
                >
                  <CustomIcon className="w-8 h-8" style={{ color: border === "#e2e8f0" ? "#94a3b8" : border }} />
                </div>
                <h3 className="text-2xl font-black text-[#1B2B6B] mb-4">{title}</h3>
                <p className="text-slate-500 mb-8 leading-relaxed flex-1 text-sm">{desc}</p>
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

      {/* ═══ NEWS SECTION ════════════════════════════════════════════ */}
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
                      <CalendarDays className="w-3.5 h-3.5" />
                      {format(new Date(featuredNews.publishedAt), "d MMM yyyy", { locale: arSA })}
                    </div>
                  </div>
                </Link>
              )}

              {/* Side news */}
              <div className="lg:col-span-4 flex flex-col gap-4">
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

      {/* ═══ FINAL CTA ═══════════════════════════════════════════════ */}
      <section className="py-24 bg-[#1B2B6B] relative overflow-hidden">
        {/* Islamic pattern bg */}
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{ backgroundImage: `url(${BASE}images/pattern-islamic.png)`, backgroundSize: "280px 280px" }} />
        {/* Riyadh skyline silhouette */}
        <div className="absolute bottom-0 left-0 right-0 h-48 opacity-10 pointer-events-none overflow-hidden">
          <img src={`${BASE}images/hero-riyadh.png`} alt="" className="w-full h-full object-cover object-bottom" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B2B6B] to-transparent" />
        </div>
        {/* Gold diagonal stripe */}
        <div className="absolute top-0 left-0 w-1/3 h-full bg-[#C8973B] opacity-[0.04] -skew-x-12 -translate-x-1/4 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-8 text-center relative z-10">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="h-px w-20 bg-[#C8973B]/40" />
            <IconPalm className="w-8 h-8 text-[#C8973B]" />
            <div className="h-px w-20 bg-[#C8973B]/40" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            هل أنت مستعد لتكون<br />جزءاً من التغيير؟
          </h2>
          <p className="text-slate-300 text-lg max-w-2xl mx-auto mb-12 leading-relaxed">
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
