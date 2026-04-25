import { useState } from "react";
import { Link } from "wouter";
import { Heart, Star, Users, BookOpen, Award, CheckCircle2, ChevronLeft, Clock, Send } from "lucide-react";
import HumanVerify from "@/components/HumanVerify";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useBreadcrumbs } from "@/hooks/useBreadcrumbs";
import { useToast } from "@/hooks/use-toast";

const API_BASE = import.meta.env.BASE_URL + "api";

const cities = ["الرياض","جدة","مكة المكرمة","المدينة المنورة","الدمام","الخبر","الأحساء","تبوك","بريدة","أبها","القصيم","حائل","جازان","نجران","الباحة"];
const qualifications = ["دبلوم","بكالوريوس","ماجستير","دكتوراه","ثانوية عامة","أخرى"];
const experienceOptions = ["بدون خبرة","أقل من سنة","1-3 سنوات","3-5 سنوات","أكثر من 5 سنوات"];
const hoursOptions = ["أقل من 5 ساعات","5-10 ساعات","10-20 ساعة","أكثر من 20 ساعة"];

const defaultAreaIcons = [BookOpen, Users, Heart, Star, Award, CheckCircle2];

export default function Volunteer() {
  const { settings } = useSiteSettings();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [humanVerified, setHumanVerified] = useState(false);

  const title = settings["volunteer_page_title"] || "تطوّع معنا";
  const intro = settings["volunteer_page_intro"] || "كن جزءاً من رحلتنا نحو مجتمع آمن واعٍ ومستدام.";

  useDocumentMeta({
    title,
    description: intro,
    image: "/images/og-volunteer.jpg",
    path: "/volunteer",
  });

  useBreadcrumbs([
    { name: "الرئيسية", path: "/" },
    { name: title, path: "/volunteer" },
  ]);
  const benefitsRaw = settings["volunteer_benefits"] || "شهادة تطوع معتمدة|تطوير المهارات المهنية|الانضمام لشبكة خبراء|المشاركة في فعاليات";
  const areasRaw = settings["volunteer_areas"] || "التدريب والتعليم|البحث والدراسات|التوعية المجتمعية|الإدارة والتنظيم|التقنية والرقمنة|الإعلام والتواصل";

  const benefits = benefitsRaw.split("|").filter(Boolean);
  const areas = areasRaw.split("|").filter(Boolean);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    qualification: "",
    specialization: "",
    experienceYears: "",
    availableDays: "",
    hoursPerWeek: "",
    motivation: "",
    skills: "",
    previousVolunteer: false,
    agreedArea: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!humanVerified) {
      toast({ title: "يرجى إتمام التحقق البشري أولاً", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/volunteer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: form.fullName,
          email: form.email,
          phone: form.phone,
          city: form.city,
          qualification: form.qualification,
          specialization: form.specialization,
          experienceYears: form.experienceYears,
          availableDays: form.agreedArea || form.availableDays,
          hoursPerWeek: form.hoursPerWeek,
          motivation: form.motivation,
          skills: form.skills,
          previousVolunteer: form.previousVolunteer,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error || "خطأ في الإرسال");
      }
      setSubmitted(true);
      toast({ title: "تم إرسال طلبك بنجاح!", description: "سنتواصل معك قريباً. شكراً لانضمامك إلينا." });
    } catch (err: any) {
      toast({ title: "حدث خطأ", description: err?.message || "يرجى المحاولة مرة أخرى.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(220_18%_97%)]" dir="rtl">

      {/* Hero */}
      <section className="relative bg-gradient-to-bl from-[hsl(228_57%_14%)] via-[hsl(228_57%_20%)] to-[hsl(228_57%_27%)] py-20 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 right-10 w-64 h-64 rounded-full bg-white" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <nav className="flex items-center gap-2 text-white/50 text-sm mb-8">
            <Link href="/" className="hover:text-white transition-colors">الرئيسية</Link>
            <ChevronLeft className="w-4 h-4" />
            <span className="text-white">تطوع معنا</span>
          </nav>
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-[hsl(37_66%_47%/0.15)] border border-[hsl(37_66%_47%/0.30)] rounded-full px-4 py-1.5 mb-6">
              <Heart className="w-3 h-3 text-[hsl(37_66%_70%)]" />
              <span className="text-[hsl(37_66%_70%)] text-xs font-semibold">التطوع والمشاركة المجتمعية</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">{title}</h1>
            <p className="text-white/65 text-lg leading-relaxed">{intro}</p>
          </div>
        </div>
      </section>

      {/* Benefits + Areas */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* Benefits */}
            <div>
              <h2 className="text-2xl font-black text-[hsl(228_57%_22%)] mb-2">مزايا التطوع</h2>
              <div className="w-10 h-1 bg-[hsl(37_66%_47%)] rounded-full mb-6" />
              <div className="space-y-3">
                {benefits.map((b, i) => (
                  <div key={i} className="flex items-center gap-3 p-4 bg-white rounded-xl border border-[hsl(220_18%_90%)] shadow-sm">
                    <div className="w-9 h-9 rounded-full bg-[hsl(37_66%_47%/0.10)] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-5 h-5 text-[hsl(37_66%_47%)]" />
                    </div>
                    <span className="text-[hsl(220_10%_30%)] font-medium">{b}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Areas */}
            <div>
              <h2 className="text-2xl font-black text-[hsl(228_57%_22%)] mb-2">مجالات التطوع</h2>
              <div className="w-10 h-1 bg-[hsl(37_66%_47%)] rounded-full mb-6" />
              <div className="grid grid-cols-2 gap-3">
                {areas.map((area, i) => {
                  const Icon = defaultAreaIcons[i % defaultAreaIcons.length];
                  return (
                    <div key={i} className="p-4 bg-[hsl(228_57%_22%)] rounded-xl text-center">
                      <Icon className="w-7 h-7 text-[hsl(37_66%_60%)] mx-auto mb-2" />
                      <p className="text-white text-sm font-bold">{area}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-[hsl(228_57%_22%)] mb-3">نموذج التطوع</h2>
              <div className="w-16 h-1 bg-[hsl(37_66%_47%)] mx-auto rounded-full mb-4" />
              <p className="text-[hsl(220_10%_45%)]">أكمل البيانات التالية وسيتم التواصل معك قريباً</p>
            </div>

            {submitted ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 rounded-full bg-green-50 border-2 border-green-200 flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-500" />
                </div>
                <h3 className="text-2xl font-black text-[hsl(228_57%_22%)] mb-3">شكراً لتطوعك!</h3>
                <p className="text-[hsl(220_10%_45%)] mb-8">تم استلام طلبك بنجاح، سنتواصل معك في أقرب وقت ممكن.</p>
                <Link href="/" className="inline-flex items-center bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_66%_40%)] text-white font-bold px-6 py-3 rounded-xl transition-colors">
                  العودة للرئيسية
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Personal Info */}
                <div className="bg-[hsl(220_18%_97%)] rounded-2xl p-6 border border-[hsl(220_18%_90%)]">
                  <h3 className="font-black text-[hsl(228_57%_22%)] mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-[hsl(37_66%_47%)]" />
                    البيانات الشخصية
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">الاسم الكامل *</label>
                      <input name="fullName" value={form.fullName} onChange={handleChange} required className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white" placeholder="أدخل اسمك الكامل" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">البريد الإلكتروني *</label>
                      <input name="email" type="email" value={form.email} onChange={handleChange} required className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white" placeholder="example@email.com" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">رقم الهاتف *</label>
                      <input name="phone" value={form.phone} onChange={handleChange} required className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white" placeholder="05XXXXXXXX" dir="ltr" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">المدينة</label>
                      <select name="city" value={form.city} onChange={handleChange} className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white">
                        <option value="">اختر المدينة</option>
                        {cities.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Academic & Experience */}
                <div className="bg-[hsl(220_18%_97%)] rounded-2xl p-6 border border-[hsl(220_18%_90%)]">
                  <h3 className="font-black text-[hsl(228_57%_22%)] mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[hsl(37_66%_47%)]" />
                    المؤهل والخبرة
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">المؤهل العلمي</label>
                      <select name="qualification" value={form.qualification} onChange={handleChange} className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white">
                        <option value="">اختر المؤهل</option>
                        {qualifications.map(q => <option key={q} value={q}>{q}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">التخصص</label>
                      <input name="specialization" value={form.specialization} onChange={handleChange} className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white" placeholder="مثل: إدارة مخاطر، هندسة، طب..." />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">سنوات الخبرة</label>
                      <select name="experienceYears" value={form.experienceYears} onChange={handleChange} className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white">
                        <option value="">اختر</option>
                        {experienceOptions.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">ساعات التطوع أسبوعياً</label>
                      <select name="hoursPerWeek" value={form.hoursPerWeek} onChange={handleChange} className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white">
                        <option value="">اختر</option>
                        {hoursOptions.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Volunteering Details */}
                <div className="bg-[hsl(220_18%_97%)] rounded-2xl p-6 border border-[hsl(220_18%_90%)]">
                  <h3 className="font-black text-[hsl(228_57%_22%)] mb-4 flex items-center gap-2">
                    <Heart className="w-5 h-5 text-[hsl(37_66%_47%)]" />
                    تفاصيل التطوع
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">مجال التطوع المفضّل</label>
                      <select name="agreedArea" value={form.agreedArea} onChange={handleChange} className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white">
                        <option value="">اختر المجال</option>
                        {areas.map(a => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">المهارات والقدرات</label>
                      <textarea name="skills" value={form.skills} onChange={handleChange} rows={3} className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white resize-none" placeholder="اذكر مهاراتك وقدراتك التي تودّ توظيفها في التطوع..." />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[hsl(228_40%_25%)] mb-2">سبب رغبتك في التطوع</label>
                      <textarea name="motivation" value={form.motivation} onChange={handleChange} rows={3} className="w-full border border-[hsl(220_18%_86%)] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[hsl(228_57%_40%)] bg-white resize-none" placeholder="أخبرنا لماذا تريد التطوع مع جمعية ارتكاز..." />
                    </div>
                    <label className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" name="previousVolunteer" checked={form.previousVolunteer} onChange={handleChange} className="w-4 h-4 rounded" />
                      <span className="text-sm text-[hsl(220_10%_35%)]">سبق لي التطوع في جمعيات أو مبادرات أخرى</span>
                    </label>
                  </div>
                </div>

                <HumanVerify onVerify={setHumanVerified} />

                <button
                  type="submit"
                  disabled={submitting || !humanVerified}
                  className="w-full bg-[hsl(228_57%_22%)] hover:bg-[hsl(228_57%_18%)] text-white font-black py-4 rounded-xl transition-colors flex items-center justify-center gap-3 disabled:opacity-60"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <Clock className="w-5 h-5 animate-spin" />
                      جارٍ الإرسال...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="w-5 h-5" />
                      إرسال طلب التطوع
                    </span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
