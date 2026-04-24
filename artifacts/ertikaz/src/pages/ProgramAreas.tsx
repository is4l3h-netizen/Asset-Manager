import { Link } from "wouter";
import { useListProgramAreas } from "@workspace/api-client-react";
import type { ProgramArea } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Shield, Siren, GraduationCap, Brain, ClipboardList, HeartHandshake, FileSearch, Award, BookOpen, BarChart3, Users, Globe, Anchor, Network, ShieldCheck, ChevronLeft } from "lucide-react";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

const BASE = import.meta.env.BASE_URL;

const ICON_MAP: Record<string, React.ElementType> = {
  Shield, Siren, GraduationCap, Brain, ClipboardList,
  HeartHandshake, FileSearch, Award, BookOpen, BarChart3,
  Users, Globe, Anchor, Network, ShieldCheck,
};

function ProgramCard({ area, index }: { area: ProgramArea; index: number }) {
  const Icon = ICON_MAP[area.iconName] ?? Shield;
  const bg = index % 2 === 0 ? "#EEF1FB" : "#FBF4E8";

  return (
    <Link
      href={`/programs/${area.slug}`}
      className="group bg-white flex flex-col overflow-hidden hover:-translate-y-1.5 transition-all duration-300"
      style={{
        borderRadius: "0.25rem",
        boxShadow: "0 32px 64px -15px rgba(26,37,79,0.07)",
        borderBottom: `3px solid ${area.color}`,
      }}
    >
      {/* Image */}
      {area.imageUrl ? (
        <div className="h-44 overflow-hidden">
          <img
            src={area.imageUrl}
            alt={area.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>
      ) : (
        <div className="h-44 flex items-center justify-center" style={{ background: bg }}>
          <Icon className="w-16 h-16 opacity-40" style={{ color: area.color }} />
        </div>
      )}

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 flex items-center justify-center shrink-0" style={{ background: bg, borderRadius: "0.25rem" }}>
            <Icon className="w-5 h-5" style={{ color: area.color }} />
          </div>
          <div>
            <h3 className="font-extrabold text-[#1B2B6B] leading-snug group-hover:text-[#C8973B] transition-colors text-base">
              {area.title}
            </h3>
            {area.subtitle && <p className="text-xs text-[#C8973B] font-bold mt-0.5">{area.subtitle}</p>}
          </div>
        </div>

        <p className="text-sm text-slate-500 leading-relaxed flex-1 line-clamp-3">{area.description}</p>

        <div className="flex items-center gap-1 mt-4 text-[#C8973B] font-bold text-sm group-hover:gap-2 transition-all">
          اقرأ المزيد
          <ArrowLeft className="w-4 h-4" />
        </div>
      </div>
    </Link>
  );
}

export default function ProgramAreas() {
  const { data: areas, isLoading } = useListProgramAreas({ active: true });

  useDocumentMeta({
    title: "مجالات العمل والبرامج",
    description:
      "مجالات عمل جمعية ارتكاز: تقييم المخاطر، إدارة الأزمات والطوارئ، التدريب وبناء القدرات، البحث والدراسات، والشراكات الاستراتيجية.",
    image: "/images/og-programs.jpg",
    path: "/programs",
  });

  return (
    <div dir="rtl" className="min-h-screen bg-[#faf9fe]">
      {/* Hero */}
      <section className="bg-[#1B2B6B] py-16 sm:py-24 px-5 sm:px-8 lg:px-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: "radial-gradient(circle at 1.5px 1.5px, #C8973B 1px, transparent 0)", backgroundSize: "32px 32px" }} />
        <div className="absolute bottom-0 left-0 w-1/3 h-48 pointer-events-none opacity-10"
          style={{ background: "linear-gradient(135deg, #C8973B 0%, transparent 70%)" }} />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-2 text-white/50 text-sm mb-6">
            <Link href="/" className="hover:text-[#C8973B] transition-colors">الرئيسية</Link>
            <ChevronLeft className="w-4 h-4" />
            <span className="text-white/80">برامجنا ومجالات العمل</span>
          </div>

          <p className="text-[#C8973B] text-xs font-bold tracking-widest uppercase mb-3">مجالات التخصص</p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
            برامجنا ومجالات عملنا
          </h1>
          <p className="text-white/65 text-base sm:text-lg max-w-2xl leading-relaxed">
            تعمل جمعية ارتكاز عبر مجالات متخصصة متعددة لبناء مجتمع قادر على مواجهة المخاطر والتعامل مع الأزمات وفق أرقى المعايير العالمية.
          </p>
        </div>
      </section>

      {/* Grid */}
      <section className="py-12 sm:py-16 px-5 sm:px-8 lg:px-16">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(6).fill(0).map((_, i) => (
                <div key={i} className="bg-white overflow-hidden" style={{ borderRadius: "0.25rem" }}>
                  <Skeleton className="h-44 w-full" />
                  <div className="p-6 space-y-3">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-4/5" />
                  </div>
                </div>
              ))}
            </div>
          ) : areas && areas.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {areas.map((area, i) => <ProgramCard key={area.id} area={area} index={i} />)}
            </div>
          ) : (
            <div className="py-24 text-center bg-white" style={{ borderRadius: "0.25rem" }}>
              <Shield className="w-16 h-16 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400 font-medium">لم تُضف مجالات العمل بعد</p>
              <p className="text-slate-300 text-sm mt-1">يمكن إضافتها من لوحة التحكم الإدارية</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-5 sm:px-8 bg-[#eeedf2]">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-2xl font-extrabold text-[#1B2B6B] mb-3">هل تحتاج إلى استشارة متخصصة؟</h2>
          <p className="text-slate-500 mb-6 text-sm">فريق ارتكاز جاهز لمساعدتك في تقييم مخاطر مؤسستك ووضع خطط الاستجابة</p>
          <Link href="/contact"
            className="inline-flex items-center gap-2 bg-[#C8973B] text-white px-8 py-3.5 font-bold text-sm hover:bg-[#b8832a] transition-all"
            style={{ borderRadius: "0.25rem" }}>
            تواصل معنا <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
