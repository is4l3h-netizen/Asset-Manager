import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import HumanVerify from "@/components/HumanVerify";

const API_BASE = import.meta.env.BASE_URL + "api";

const SUBJECTS = [
  "الاستفسار عن البرامج والمشاريع",
  "طلب تعاون مؤسسي",
  "طلب عضوية",
  "الإبلاغ عن مشكلة",
  "اقتراح",
  "أخرى",
];

export default function Contact() {
  const { settings } = useSiteSettings();
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: SUBJECTS[0], message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [humanVerified, setHumanVerified] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "الاسم مطلوب";
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = "بريد إلكتروني صحيح مطلوب";
    if (!form.message.trim()) e.message = "الرسالة مطلوبة";
    if (!humanVerified) e.captcha = "يرجى إتمام التحقق البشري";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSending(true);
    try {
      const r = await fetch(`${API_BASE}/contact/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error();
      setSent(true);
    } catch {
      toast({ title: "حدث خطأ. حاول مجدداً.", variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-primary mb-4">تواصل معنا</h1>
          <p className="text-lg text-muted-foreground">نحن هنا للإجابة على استفساراتكم وتقديم الدعم اللازم</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader><CardTitle className="text-base">معلومات التواصل</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {settings["contact_phone"] && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Phone size={16} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">الهاتف</p>
                      <a href={`tel:${settings["contact_phone"]}`} className="text-sm text-muted-foreground hover:text-primary" dir="ltr">
                        {settings["contact_phone"]}
                      </a>
                    </div>
                  </div>
                )}
                {settings["contact_email"] && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Mail size={16} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">البريد الإلكتروني</p>
                      <a href={`mailto:${settings["contact_email"]}`} className="text-sm text-muted-foreground hover:text-primary">
                        {settings["contact_email"]}
                      </a>
                    </div>
                  </div>
                )}
                {settings["contact_address"] && (
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <MapPin size={16} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">العنوان</p>
                      <p className="text-sm text-muted-foreground">{settings["contact_address"]}</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="bg-primary text-white border-0">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-2">أوقات الدوام</h3>
                <p className="text-sm opacity-90">الأحد - الخميس</p>
                <p className="text-sm opacity-90">08:00 ص - 04:00 م</p>
                <p className="text-xs opacity-70 mt-2">بتوقيت المملكة العربية السعودية</p>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-2">
            {sent ? (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="text-center py-16">
                  <CheckCircle2 size={64} className="text-green-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold mb-2">تم إرسال رسالتك بنجاح</h2>
                  <p className="text-muted-foreground mb-6">سنتواصل معك في أقرب وقت ممكن</p>
                  <Button onClick={() => { setSent(false); setForm({ name: "", email: "", phone: "", subject: SUBJECTS[0], message: "" }); }}>
                    إرسال رسالة أخرى
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader><CardTitle>أرسل رسالتك</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label>الاسم الكامل *</Label>
                        <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className={errors.name ? "border-red-500" : ""} />
                        {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
                      </div>
                      <div className="space-y-1">
                        <Label>البريد الإلكتروني *</Label>
                        <Input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} dir="ltr" className={errors.email ? "border-red-500" : ""} />
                        {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <Label>رقم الهاتف (اختياري)</Label>
                        <Input type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} dir="ltr" />
                      </div>
                      <div className="space-y-1">
                        <Label>موضوع الرسالة</Label>
                        <select
                          value={form.subject}
                          onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                          className="w-full border border-input bg-background rounded-md px-3 py-2 text-sm"
                        >
                          {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label>الرسالة *</Label>
                      <Textarea
                        value={form.message}
                        onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                        rows={5}
                        className={errors.message ? "border-red-500" : ""}
                        placeholder="اكتب رسالتك هنا..."
                      />
                      {errors.message && <p className="text-xs text-red-500">{errors.message}</p>}
                    </div>

                    <HumanVerify onVerify={setHumanVerified} />
                    {errors.captcha && <p className="text-xs text-red-500 -mt-2">{errors.captcha}</p>}

                    <Button type="submit" className="w-full" size="lg" disabled={sending || !humanVerified}>
                      <Send size={16} className="ml-2" />
                      {sending ? "جاري الإرسال..." : "إرسال الرسالة"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
