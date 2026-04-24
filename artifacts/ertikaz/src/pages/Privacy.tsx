import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, CalendarDays, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Privacy() {
  const { settings, loaded } = useSiteSettings();

  const content = settings["privacy_policy_content"] || "";
  const updatedAt = settings["privacy_policy_updated"] || "";
  const siteName = settings["site_name"] || "ارتكاز لإدارة المخاطر والأزمات";

  useDocumentMeta({
    title: "سياسة الخصوصية",
    description: `سياسة الخصوصية وحماية البيانات الشخصية في ${siteName}.`,
    image: "/images/og-privacy.jpg",
    path: "/privacy",
  });

  return (
    <div className="min-h-screen bg-[#F2F3F6]" dir="rtl">
      {/* Hero */}
      <div className="bg-[#1B2B6B] text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(circle at 2px 2px, #C8973B 1px, transparent 0)", backgroundSize: "40px 40px" }} />
        <div className="max-w-4xl mx-auto px-8 py-16 relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-[#C8973B] text-sm mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            العودة للرئيسية
          </Link>
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-[#C8973B]/20 rounded-2xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-[#C8973B]" />
            </div>
            <div>
              <p className="text-white/50 text-xs tracking-widest uppercase font-bold">وثيقة قانونية</p>
              <h1 className="text-2xl font-black text-white">سياسة الخصوصية</h1>
            </div>
          </div>
          {updatedAt && (
            <div className="flex items-center gap-2 text-white/40 text-xs mt-3">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>آخر تحديث: {updatedAt}</span>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-8 py-12">
        <div className="bg-white rounded-2xl shadow-[0_2px_20px_rgba(27,43,107,0.06)] overflow-hidden">
          {!loaded ? (
            <div className="p-10 space-y-4">
              {Array(8).fill(0).map((_, i) => <Skeleton key={i} className={`h-4 ${i % 3 === 2 ? "w-2/3" : "w-full"}`} />)}
            </div>
          ) : content ? (
            <div
              className="p-10 prose prose-slate max-w-none text-right leading-loose"
              dir="rtl"
              dangerouslySetInnerHTML={{ __html: content }}
              style={{
                "--tw-prose-headings": "#1B2B6B",
                "--tw-prose-links": "#C8973B",
                "--tw-prose-bold": "#1B2B6B",
              } as React.CSSProperties}
            />
          ) : (
            <div className="p-10 text-center">
              <Shield className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-400 font-bold text-lg">سياسة الخصوصية</p>
              <p className="text-slate-400 text-sm mt-2">
                لم يتم نشر سياسة الخصوصية بعد. يمكن للمشرف إضافة المحتوى من لوحة التحكم.
              </p>
            </div>
          )}
        </div>

        {/* Footer note */}
        <div className="mt-8 p-5 bg-white rounded-2xl border border-[#C8973B]/20 flex items-start gap-4">
          <Shield className="w-5 h-5 text-[#C8973B] shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-[#1B2B6B]">التزامنا بحماية خصوصيتك</p>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              تلتزم {siteName} بحماية بياناتك الشخصية وضمان خصوصيتك وفقاً للأنظمة واللوائح المعمول بها في المملكة العربية السعودية.
              لأي استفسار تواصل معنا عبر صفحة <Link href="/contact" className="text-[#C8973B] hover:underline">التواصل</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
