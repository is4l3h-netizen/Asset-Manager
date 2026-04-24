import { Link, useParams } from "wouter";
import { useGetProgramAreaBySlug, useListProgramAreas } from "@workspace/api-client-react";
import type { ProgramArea } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Shield, Siren, GraduationCap, Brain, ClipboardList,
  HeartHandshake, FileSearch, Award, BookOpen, BarChart3,
  Users, Globe, Anchor, Network, ShieldCheck,
  ChevronLeft, ArrowLeft, Target, CheckCircle, Users2, Sparkles,
} from "lucide-react";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const ICON_MAP: Record<string, React.ElementType> = {
  Shield, Siren, GraduationCap, Brain, ClipboardList,
  HeartHandshake, FileSearch, Award, BookOpen, BarChart3,
  Users, Globe, Anchor, Network, ShieldCheck,
};

function BulletList({ text, color }: { text: string; color: string }) {
  const lines = text.split("\n").filter(Boolean);
  return (
    <ul className="space-y-2.5">
      {lines.map((line, i) => (
        <li key={i} className="flex items-start gap-3 text-sm text-slate-600 leading-relaxed">
          <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color }} />
          {line.trim()}
        </li>
      ))}
    </ul>
  );
}

function RelatedCard({ area }: { area: ProgramArea }) {
  const Icon = ICON_MAP[area.iconName] ?? Shield;
  return (
    <Link
      href={`/programs/${area.slug}`}
      className="group bg-white border border-slate-100 p-5 flex items-start gap-4 hover:-translate-y-1 hover:shadow-md transition-all"
      style={{ borderRadius: "0.25rem", borderBottom: `3px solid ${area.color}` }}
    >
      <div className="w-10 h-10 flex items-center justify-center shrink-0"
        style={{ background: "#EEF1FB", borderRadius: "0.25rem" }}>
        <Icon className="w-5 h-5" style={{ color: area.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-[#1B2B6B] text-sm leading-snug group-hover:text-[#C8973B] transition-colors">{area.title}</h4>
        <p className="text-slate-400 text-xs mt-1 line-clamp-2">{area.description}</p>
      </div>
      <ArrowLeft className="w-4 h-4 text-slate-300 group-hover:text-[#C8973B] shrink-0 mt-1 transition-colors" />
    </Link>
  );
}

export default function ProgramAreaDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { data: area, isLoading, isError } = useGetProgramAreaBySlug(slug ?? "");
  const { data: allAreas } = useListProgramAreas({ active: true });

  const Icon = area ? (ICON_MAP[area.iconName] ?? Shield) : Shield;
  const related = allAreas?.filter(a => a.slug !== slug).slice(0, 3) ?? [];

  useDocumentMeta({
    title: area?.title || "مجال عمل",
    description:
      area?.description ||
      "مجالات عمل جمعية ارتكاز في إدارة المخاطر والأزمات وبناء الجاهزية المجتمعية.",
    image: area?.imageUrl || "/images/hero-main.jpg",
    path: slug ? `/programs/${slug}` : "/programs",
  });

  if (isLoading) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#faf9fe]">
        <div className="bg-[#1B2B6B] py-24 px-5 sm:px-8 lg:px-16">
          <div className="max-w-7xl mx-auto space-y-4">
            <Skeleton className="h-4 w-48 bg-white/20" />
            <Skeleton className="h-12 w-2/3 bg-white/20" />
            <Skeleton className="h-6 w-1/2 bg-white/10" />
          </div>
        </div>
        <div className="py-16 px-5 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-6">
          {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-24 w-full" style={{ borderRadius: "0.25rem" }} />)}
        </div>
      </div>
    );
  }

  if (isError || !area) {
    return (
      <div dir="rtl" className="min-h-screen bg-[#faf9fe] flex items-center justify-center">
        <div className="text-center py-20">
          <Shield className="w-16 h-16 text-slate-200 mx-auto mb-4" />
          <h2 className="text-2xl font-extrabold text-[#1B2B6B] mb-2">المجال غير موجود</h2>
          <p className="text-slate-400 mb-6">لم يتم العثور على مجال العمل المطلوب.</p>
          <Link href="/programs"
            className="inline-flex items-center gap-2 bg-[#C8973B] text-white px-6 py-3 font-bold text-sm"
            style={{ borderRadius: "0.25rem" }}>
            عودة إلى البرامج <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#faf9fe]">
      {/* Hero */}
      <section className="bg-[#1B2B6B] py-16 sm:py-24 px-5 sm:px-8 lg:px-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle at 1.5px 1.5px, #C8973B 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        {area.imageUrl && (
          <div className="absolute inset-0">
            <img src={area.imageUrl} alt="" className="w-full h-full object-cover opacity-15" />
          </div>
        )}
        <div className="absolute bottom-0 left-0 w-1/3 h-48 pointer-events-none opacity-10"
          style={{ background: "linear-gradient(135deg, #C8973B 0%, transparent 70%)" }} />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-white/50 text-sm mb-6 flex-wrap">
            <Link href="/" className="hover:text-[#C8973B] transition-colors">الرئيسية</Link>
            <ChevronLeft className="w-4 h-4" />
            <Link href="/programs" className="hover:text-[#C8973B] transition-colors">البرامج</Link>
            <ChevronLeft className="w-4 h-4" />
            <span className="text-white/80">{area.title}</span>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="flex-1">
              <div className="flex items-center gap-4 mb-5">
                <div className="w-14 h-14 flex items-center justify-center"
                  style={{ background: "rgba(200,151,59,0.2)", borderRadius: "0.25rem" }}>
                  <Icon className="w-7 h-7 text-[#C8973B]" />
                </div>
                <div>
                  <p className="text-[#C8973B] text-xs font-bold tracking-widest uppercase">مجال العمل</p>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-3 leading-tight">
                {area.title}
              </h1>
              {area.subtitle && (
                <p className="text-[#C8973B] font-bold text-lg mb-4">{area.subtitle}</p>
              )}
              <p className="text-white/70 text-base sm:text-lg leading-relaxed max-w-3xl">
                {area.description}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-16 py-12 sm:py-16">
        <div className="flex flex-col lg:flex-row gap-10">

          {/* Main content */}
          <div className="flex-1 space-y-10">
            {/* Rich content */}
            {area.content && (
              <div className="bg-white p-8" style={{ borderRadius: "0.25rem", boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)" }}>
                <div
                  className="prose prose-lg max-w-none text-slate-700 leading-relaxed"
                  dir="rtl"
                  dangerouslySetInnerHTML={{ __html: area.content }}
                />
              </div>
            )}

            {/* Objectives */}
            {area.objectives && (
              <div className="bg-white p-8" style={{ borderRadius: "0.25rem", boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)", borderRight: `4px solid ${area.color}` }}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 flex items-center justify-center" style={{ background: "#EEF1FB", borderRadius: "0.25rem" }}>
                    <Target className="w-5 h-5 text-[#1B2B6B]" />
                  </div>
                  <h2 className="text-xl font-extrabold text-[#1B2B6B]">الأهداف</h2>
                </div>
                <BulletList text={area.objectives} color={area.color} />
              </div>
            )}

            {/* Outcomes */}
            {area.outcomes && (
              <div className="bg-white p-8" style={{ borderRadius: "0.25rem", boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)", borderRight: `4px solid #C8973B` }}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 flex items-center justify-center" style={{ background: "#FBF4E8", borderRadius: "0.25rem" }}>
                    <Sparkles className="w-5 h-5 text-[#C8973B]" />
                  </div>
                  <h2 className="text-xl font-extrabold text-[#1B2B6B]">المخرجات والنتائج</h2>
                </div>
                <BulletList text={area.outcomes} color="#C8973B" />
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:w-72 shrink-0 space-y-6">
            {/* Target audience */}
            {area.targetAudience && (
              <div className="bg-white p-6" style={{ borderRadius: "0.25rem", boxShadow: "0 32px 64px -15px rgba(26,37,79,0.06)" }}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 flex items-center justify-center" style={{ background: "#EEF1FB", borderRadius: "0.25rem" }}>
                    <Users2 className="w-4 h-4 text-[#1B2B6B]" />
                  </div>
                  <h3 className="font-extrabold text-[#1B2B6B] text-sm">الجمهور المستهدف</h3>
                </div>
                <BulletList text={area.targetAudience} color={area.color} />
              </div>
            )}

            {/* CTA */}
            <div className="bg-[#1B2B6B] p-6 text-white" style={{ borderRadius: "0.25rem" }}>
              <h3 className="font-extrabold text-lg mb-2">مهتم بهذا المجال؟</h3>
              <p className="text-white/65 text-sm mb-5 leading-relaxed">تواصل مع فريقنا المتخصص للحصول على استشارة مجانية</p>
              <Link href="/contact"
                className="block w-full text-center bg-[#C8973B] text-white py-3 font-bold text-sm hover:bg-[#b8832a] transition-all"
                style={{ borderRadius: "0.25rem" }}>
                اطلب استشارة
              </Link>
              <Link href="/volunteer"
                className="block w-full text-center mt-2 border border-white/20 text-white py-3 font-bold text-sm hover:bg-white/10 transition-all"
                style={{ borderRadius: "0.25rem" }}>
                تطوع معنا
              </Link>
            </div>

            {/* All programs link */}
            <Link
              href="/programs"
              className="flex items-center gap-2 text-[#C8973B] font-bold text-sm hover:opacity-80 transition-opacity"
            >
              <ArrowLeft className="w-4 h-4" />
              عرض جميع مجالات العمل
            </Link>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-16">
            <div className="flex items-end justify-between mb-6">
              <div>
                <p className="text-[#C8973B] text-xs font-bold tracking-widest uppercase mb-1">استكشف</p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1B2B6B]">مجالات أخرى</h2>
              </div>
              <Link href="/programs" className="text-[#C8973B] font-bold text-sm flex items-center gap-1 hover:opacity-80">
                كل المجالات <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map(a => <RelatedCard key={a.id} area={a} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
