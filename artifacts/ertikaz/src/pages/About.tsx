import { Link } from "wouter";
import { Target, Eye, Heart, BookOpen, Users, Star, ChevronLeft, CheckCircle2, Building2, Award, Linkedin, Twitter } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useBreadcrumbs } from "@/hooks/useBreadcrumbs";
import { useQuery } from "@tanstack/react-query";

const API_BASE = import.meta.env.BASE_URL + "api";

interface BoardMember {
  id: number;
  name: string;
  nameEn?: string | null;
  title: string;
  titleEn?: string | null;
  bio?: string | null;
  imageUrl?: string | null;
  email?: string | null;
  linkedin?: string | null;
  twitter?: string | null;
  category: string;
  sortOrder: number;
  active: boolean;
}

export default function About() {
  const { settings } = useSiteSettings();

  const vision = settings["about_vision"] || "أن نكون المرجع الوطني الأول في مجال إدارة المخاطر والأزمات.";
  const mission = settings["about_mission"] || "تمكين القطاعات الحكومية والخاصة والمجتمعية من بناء قدرات وطنية متخصصة في إدارة المخاطر والأزمات.";
  const valuesRaw = settings["about_values"] || "المسؤولية المجتمعية|الشفافية والنزاهة|التميز والابتكار|الشراكة والتعاون|الاستدامة";
  const goalsRaw = settings["about_goals"] || "تطوير الكوادر الوطنية|نشر ثقافة الوعي|إعداد الأبحاث والدراسات|تعزيز الشراكات";
  const strategicRaw = settings["about_strategic_objectives"] || "بناء شبكة وطنية من الخبراء|تطوير إطار وطني لتقييم المخاطر|إطلاق منصة رقمية متكاملة";
  const workAreasRaw = settings["about_work_areas"] || "تقييم المخاطر المؤسسية|إدارة الأزمات والطوارئ|التدريب وبناء القدرات|البحث والدراسات المتخصصة";

  const stats = [
    { number: settings["about_stat1_number"] || "١٥٬٠٠٠+", label: settings["about_stat1_label"] || "مستفيد" },
    { number: settings["about_stat2_number"] || "٤٥+",     label: settings["about_stat2_label"] || "مشروع وطني" },
    { number: settings["about_stat3_number"] || "١٢٠+",    label: settings["about_stat3_label"] || "دورة تدريبية" },
    { number: settings["about_stat4_number"] || "٢٠+",     label: settings["about_stat4_label"] || "شريك استراتيجي" },
  ];
  const chairmanName = settings["about_chairman_name"] || "دارين محمد خليل بن ابراهيم بخارى";
  const chairmanTitle = settings["about_chairman_title"] || "رئيس مجلس إدارة جمعية ارتكاز";
  const chairmanMessage = settings["about_chairman_message"] || "بسم الله الرحمن الرحيم، والصلاة والسلام على أشرف الأنبياء والمرسلين،\n\nإن الوقوف على مفترق الطريق بين الخطر والأمان، هو المكان الذي تختار فيه الأمم مصيرها؛ فالمجتمعات التي تُدرك طبيعة المخاطر وتُحسن التعامل معها، هي وحدها القادرة على تحويل الأزمات إلى فرص، والتحديات إلى منطلقات للنهوض.\n\nفي ظل ما تشهده المملكة العربية السعودية من مسيرة تحوّل نوعية في إطار رؤية 2030، التي تستهدف بناء مجتمع آمن واعٍ ومتماسك، وتنويع الاقتصاد الوطني وتعزيز جودة حياة المواطن — جاءت جمعية ارتكاز لإدارة المخاطر والأزمات امتداداً طبيعياً لهذا التوجه الوطني الاستراتيجي، ورافداً أصيلاً للمنظومة الوطنية لتحقيق الأمن المجتمعي والمؤسسي.\n\nإننا في ارتكاز نؤمن أن إدارة المخاطر ليست استجابةً للطوارئ بقدر ما هي منهجية تفكير وثقافة مؤسسية متجذّرة. من هذا الإيمان، نعمل على تأهيل الكوادر الوطنية، ونشر الوعي المعرفي في القطاعين العام والخاص، وبناء شراكات استراتيجية تُعزّز قدرات الوطن في مواجهة المتغيرات.\n\nنحن هنا لأن المستقبل يستحق الاستعداد.";
  const chairmanImage = settings["about_chairman_image"] || "";

  const { data: allMembers = [] } = useQuery<BoardMember[]>({
    queryKey: ["/api/board-members", "active"],
    queryFn: async () => {
      const r = await fetch(`${API_BASE}/board-members?active=true`);
      if (!r.ok) return [];
      return r.json();
    },
  });

  const boardMembers = allMembers.filter(m => m.category === "board");
  const teamMembers = allMembers.filter(m => m.category === "executive");

  const values = valuesRaw.split("|").filter(Boolean);
  const goals = goalsRaw.split("|").filter(Boolean);
  const strategic = strategicRaw.split("|").filter(Boolean);
  const workAreas = workAreasRaw.split("|").filter(Boolean);

  const valueIcons = [Heart, Star, Target, Users, BookOpen, Award];
  const workAreaIcons = [Target, Building2, BookOpen, Award, Users, Star];

  useDocumentMeta({
    title: "عن الجمعية",
    description:
      "تعرف على جمعية ارتكاز: رؤيتنا، رسالتنا، أهدافنا الاستراتيجية، ومجلس الإدارة. نحن مرجع وطني سعودي لإدارة المخاطر والأزمات وتطوير الكوادر الوطنية المتخصصة.",
    image: "/images/og-about.jpg",
    path: "/about",
  });

  useBreadcrumbs([
    { name: "الرئيسية", path: "/" },
    { name: "عن الجمعية", path: "/about" },
  ]);

  return (
    <div className="min-h-screen bg-[hsl(220_18%_97%)]" dir="rtl">

      {/* Hero Banner */}
      <section className="relative bg-gradient-to-bl from-[hsl(228_57%_14%)] via-[hsl(228_57%_20%)] to-[hsl(228_57%_27%)] py-20 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/about-hero.jpg)` }}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-bl from-[hsl(228_57%_14%/0.85)] via-[hsl(228_57%_20%/0.75)] to-[hsl(228_57%_27%/0.70)]" aria-hidden="true" />
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-white" />
          <div className="absolute bottom-10 left-10 w-40 h-40 rounded-full bg-[hsl(37_66%_47%)]" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-white/50 text-sm mb-8">
            <Link href="/" className="hover:text-white transition-colors">الرئيسية</Link>
            <ChevronLeft className="w-4 h-4" />
            <span className="text-white">عن الجمعية</span>
          </nav>
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[hsl(37_66%_47%/0.15)] border border-[hsl(37_66%_47%/0.30)] rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 rounded-full bg-[hsl(37_66%_60%)]" />
              <span className="text-[hsl(37_66%_70%)] text-xs font-semibold">من نحن</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">
              عن جمعية <span className="text-[hsl(37_66%_60%)]">ارتكاز</span>
            </h1>
            <p className="text-white/65 text-lg leading-relaxed">
              جمعية سعودية غير ربحية رائدة في مجال إدارة المخاطر والأزمات، تسعى إلى بناء مجتمع آمن واعي.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white border-b border-[hsl(220_18%_90%)]">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-x-reverse divide-[hsl(220_18%_90%)]">
            {stats.map((s, i) => (
              <div key={i} className="py-8 px-6 text-center">
                <p className="text-3xl font-black text-[hsl(228_57%_22%)] mb-1" dir="ltr">{s.number}</p>
                <p className="text-sm text-[hsl(220_10%_45%)] font-medium">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Vision */}
            <div className="bg-white rounded-2xl p-8 border border-[hsl(220_18%_90%)] shadow-sm">
              <div className="w-14 h-14 rounded-xl bg-[hsl(228_57%_22%)] flex items-center justify-center mb-6">
                <Eye className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-2xl font-black text-[hsl(228_57%_22%)] mb-4">رؤيتنا</h2>
              <p className="text-[hsl(220_10%_38%)] text-base leading-relaxed">{vision}</p>
            </div>
            {/* Mission */}
            <div className="bg-[hsl(228_57%_22%)] rounded-2xl p-8 shadow-sm">
              <div className="w-14 h-14 rounded-xl bg-white/[0.12] flex items-center justify-center mb-6">
                <Target className="w-7 h-7 text-[hsl(37_66%_60%)]" />
              </div>
              <h2 className="text-2xl font-black text-white mb-4">رسالتنا</h2>
              <p className="text-white/70 text-base leading-relaxed">{mission}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-[hsl(228_57%_22%)] mb-3">قيمنا</h2>
            <div className="w-16 h-1 bg-[hsl(37_66%_47%)] mx-auto rounded-full" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5">
            {values.map((value, i) => {
              const Icon = valueIcons[i % valueIcons.length];
              return (
                <div key={i} className="text-center p-6 rounded-2xl bg-[hsl(220_18%_97%)] border border-[hsl(220_18%_90%)] hover:border-[hsl(37_66%_47%)] hover:shadow-md transition-all group">
                  <div className="w-12 h-12 rounded-full bg-[hsl(37_66%_47%/0.10)] group-hover:bg-[hsl(37_66%_47%)] flex items-center justify-center mx-auto mb-3 transition-colors">
                    <Icon className="w-6 h-6 text-[hsl(37_66%_47%)] group-hover:text-white transition-colors" />
                  </div>
                  <p className="text-sm font-bold text-[hsl(228_40%_25%)]">{value}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Goals */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
            <div>
              <h2 className="text-3xl font-black text-[hsl(228_57%_22%)] mb-3">أهدافنا</h2>
              <div className="w-12 h-1 bg-[hsl(37_66%_47%)] rounded-full mb-8" />
              <ul className="space-y-4">
                {goals.map((goal, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[hsl(37_66%_47%)] shrink-0 mt-0.5" />
                    <span className="text-[hsl(220_10%_35%)] leading-relaxed">{goal}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-3xl font-black text-[hsl(228_57%_22%)] mb-3">أهدافنا الاستراتيجية</h2>
              <div className="w-12 h-1 bg-[hsl(37_66%_47%)] rounded-full mb-8" />
              <ul className="space-y-4">
                {strategic.map((item, i) => (
                  <li key={i} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-[hsl(220_18%_90%)]">
                    <span className="w-7 h-7 rounded-full bg-[hsl(228_57%_22%)] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="text-[hsl(220_10%_35%)] leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Work Areas */}
      <section className="py-16 bg-[hsl(228_57%_22%)]">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-white mb-3">مجالات عملنا</h2>
            <div className="w-16 h-1 bg-[hsl(37_66%_47%)] mx-auto rounded-full" />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {workAreas.map((area, i) => {
              const Icon = workAreaIcons[i % workAreaIcons.length];
              return (
                <div key={i} className="bg-white/[0.06] border border-white/10 rounded-2xl p-6 hover:bg-white/[0.10] hover:border-[hsl(37_66%_47%/0.50)] transition-all">
                  <Icon className="w-8 h-8 text-[hsl(37_66%_60%)] mb-3" />
                  <p className="text-white font-bold">{area}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chairman's Message */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-[hsl(228_57%_22%)] mb-3">كلمة رئيس مجلس الإدارة</h2>
              <div className="w-16 h-1 bg-[hsl(37_66%_47%)] mx-auto rounded-full" />
            </div>
            <div className="bg-[hsl(220_18%_97%)] rounded-2xl p-8 md:p-12 border border-[hsl(220_18%_90%)] flex flex-col md:flex-row gap-10 items-start">
              <div className="shrink-0 text-center md:text-right">
                <div className="w-28 h-28 rounded-full overflow-hidden bg-[hsl(220_18%_88%)] mx-auto md:mx-0 mb-4 border-4 border-[hsl(37_66%_47%)]">
                  <img
                    src={chairmanImage || `${import.meta.env.BASE_URL}images/chairman-placeholder.png`}
                    alt={chairmanName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement;
                      const fallback = `${import.meta.env.BASE_URL}images/chairman-placeholder.png`;
                      if (img.src !== window.location.origin + fallback && !img.src.endsWith(fallback)) {
                        img.src = fallback;
                      }
                    }}
                  />
                </div>
                <p className="font-black text-[hsl(228_57%_22%)] text-sm">{chairmanName}</p>
                <p className="text-[hsl(220_10%_45%)] text-xs mt-1">{chairmanTitle}</p>
              </div>
              <div className="flex-1">
                <div className="text-[hsl(37_66%_47%)] text-6xl font-black leading-none mb-2 opacity-30">"</div>
                <p className="text-[hsl(220_10%_30%)] leading-loose text-base whitespace-pre-line">{chairmanMessage}</p>
                <div className="text-[hsl(37_66%_47%)] text-6xl font-black leading-none text-left mt-2 opacity-30">"</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Board of Directors */}
      {boardMembers.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-[hsl(228_57%_22%)] mb-3">مجلس الإدارة</h2>
              <div className="w-16 h-1 bg-[hsl(37_66%_47%)] mx-auto rounded-full" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {boardMembers.map((member, i) => (
                <MemberCard key={i} member={member} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Executive Team */}
      {teamMembers.length > 0 && (
        <section className={`py-16 ${boardMembers.length > 0 ? "bg-white" : ""}`}>
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-black text-[hsl(228_57%_22%)] mb-3">الفريق التنفيذي</h2>
              <div className="w-16 h-1 bg-[hsl(37_66%_47%)] mx-auto rounded-full" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {teamMembers.map((member, i) => (
                <MemberCard key={i} member={member} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-16 bg-gradient-to-bl from-[hsl(228_57%_14%)] to-[hsl(228_57%_22%)]">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl font-black text-white mb-4">كن جزءاً من رحلتنا</h2>
          <p className="text-white/65 text-lg mb-8 max-w-xl mx-auto">
            انضم إلى شبكتنا من المتطوعين والشركاء وساهم في بناء مجتمع آمن واعٍ.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/volunteer"
              className="inline-flex items-center bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_66%_40%)] text-white font-bold px-7 py-3 rounded-xl transition-colors"
            >
              تطوع معنا
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center border border-white/30 hover:border-white/60 text-white font-bold px-7 py-3 rounded-xl transition-colors"
            >
              تواصل معنا
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function MemberCard({ member }: { member: BoardMember }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-[hsl(220_18%_90%)] shadow-sm text-center hover:shadow-md hover:border-[hsl(37_66%_47%/0.35)] hover:-translate-y-0.5 transition-all duration-200">
      <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-4 ring-2 ring-[hsl(37_66%_47%/0.25)] ring-offset-2">
        {member.imageUrl ? (
          <img src={member.imageUrl} alt={member.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[hsl(228_57%_22%)] text-white">
            <Users className="w-8 h-8 opacity-50" />
          </div>
        )}
      </div>
      <p className="font-black text-[hsl(228_57%_22%)] text-sm mb-1 leading-snug">{member.name}</p>
      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-[hsl(37_66%_47%/0.12)] text-[hsl(37_66%_35%)]">
        {member.title}
      </span>
      {member.bio && (
        <p className="text-[11px] text-slate-500 mt-2 line-clamp-2 leading-relaxed">{member.bio}</p>
      )}
      {(member.linkedin || member.twitter) && (
        <div className="flex items-center justify-center gap-2 mt-3">
          {member.linkedin && (
            <a href={member.linkedin} target="_blank" rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-600 transition-colors">
              <Linkedin className="w-3.5 h-3.5" />
            </a>
          )}
          {member.twitter && (
            <a href={member.twitter} target="_blank" rel="noopener noreferrer"
              className="text-sky-400 hover:text-sky-600 transition-colors">
              <Twitter className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
