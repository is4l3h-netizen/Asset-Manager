import { Link } from "wouter";
import { Phone, Mail, MapPin, Twitter, Linkedin, Facebook, Youtube, ExternalLink } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

export function Footer() {
  const { settings } = useSiteSettings();

  const regNumber = settings["registration_number"] || "";
  const ncnpUrl = regNumber
    ? `https://es.ncnp.gov.sa/v5/nonprofits?number=${regNumber}`
    : "https://ncnp.gov.sa";

  const siteName = settings["site_name"] || "ارتكاز";
  const siteTagline = settings["site_tagline"] || "للمخاطر والأزمات";
  const contactPhone = settings["contact_phone"] || "";
  const contactEmail = settings["contact_email"] || "";
  const contactAddress = settings["contact_address"] || "";

  const socialTwitter = settings["social_twitter"] || "";
  const socialLinkedin = settings["social_linkedin"] || "";
  const socialFacebook = settings["social_facebook"] || "";
  const socialYoutube = settings["social_youtube"] || "";

  const socials = [
    { icon: Twitter, label: "X / Twitter", href: socialTwitter },
    { icon: Linkedin, label: "LinkedIn", href: socialLinkedin },
    { icon: Facebook, label: "Facebook", href: socialFacebook },
    { icon: Youtube, label: "YouTube", href: socialYoutube },
  ].filter(s => s.href);

  return (
    <footer className="bg-[hsl(228_57%_14%)] text-white">
      {/* Gold top accent */}
      <div className="h-1 bg-gradient-to-l from-[hsl(37_66%_47%)] via-[hsl(37_66%_55%)] to-transparent" />

      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">

          {/* Brand column */}
          <div className="md:col-span-4">
            <Link href="/" className="flex items-center gap-3 mb-5 group">
              <div className="w-12 h-12">
                <img src="/logo-nobg.png" alt="شعار ارتكاز" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col">
                <span className="font-black text-xl text-white">{siteName}</span>
                <span className="text-xs text-white/50 mt-0.5">{siteTagline}</span>
              </div>
            </Link>
            <p className="text-white/55 text-sm leading-relaxed mb-6 max-w-sm">
              {settings["site_description"] || "جمعية سعودية غير ربحية رائدة في مجال إدارة المخاطر والأزمات، تهدف إلى تعزيز المرونة المجتمعية والمؤسسية من خلال برامج نوعية واستشارات متخصصة."}
            </p>

            {/* Social Icons */}
            {socials.length > 0 && (
              <div className="flex items-center gap-2 mb-8">
                {socials.map(({ icon: Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-9 h-9 rounded-lg bg-white/[0.07] hover:bg-[hsl(37_66%_47%)] flex items-center justify-center text-white/60 hover:text-white transition-all duration-200"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            )}

            {/* NCNP Badge — clickable */}
            <a
              href={ncnpUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="التحقق من تسجيل الجمعية بالمركز الوطني"
              className="inline-flex items-center gap-3 border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.08] hover:border-white/25 rounded-xl px-4 py-3 transition-all group"
            >
              <img
                src="https://ncnp.gov.sa/Portals/0/Images/Logo/logo-ar.png"
                alt="المركز الوطني لتنمية القطاع غير الربحي"
                className="h-8 w-auto object-contain opacity-80 group-hover:opacity-100 transition-opacity"
                onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
              />
              <div className="flex flex-col text-right">
                <span className="text-white/50 text-[10px] leading-tight">مسجلة لدى المركز الوطني</span>
                {regNumber && (
                  <span className="text-[hsl(37_66%_65%)] text-xs font-bold tracking-wide" dir="ltr">
                    {regNumber}
                  </span>
                )}
              </div>
              <ExternalLink className="w-3 h-3 text-white/25 group-hover:text-[hsl(37_66%_60%)] transition-colors shrink-0" />
            </a>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h3 className="font-bold text-sm text-white mb-5 pb-3 border-b border-white/[0.10] flex items-center gap-2">
              <span className="w-1 h-4 bg-[hsl(37_66%_47%)] rounded-full" />
              روابط سريعة
            </h3>
            <ul className="space-y-3">
              {[
                { href: "/", label: "الرئيسية" },
                { href: "/projects", label: "المشاريع والمبادرات" },
                { href: "/news", label: "المركز الإعلامي" },
                { href: "/governance", label: "الحوكمة والشفافية" },
                { href: "/admin", label: "لوحة التحكم" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/55 hover:text-[hsl(37_66%_60%)] text-sm transition-colors flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 rounded-full bg-white/20 group-hover:bg-[hsl(37_66%_60%)] transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* External Links */}
          <div className="md:col-span-2">
            <h3 className="font-bold text-sm text-white mb-5 pb-3 border-b border-white/[0.10] flex items-center gap-2">
              <span className="w-1 h-4 bg-[hsl(37_66%_47%)] rounded-full" />
              روابط مفيدة
            </h3>
            <ul className="space-y-3">
              {[
                { label: "المركز الوطني للقطاع غير الربحي", href: "https://ncnp.gov.sa" },
                { label: "الدفاع المدني السعودي", href: "https://www.cd.gov.sa" },
                { label: "هيئة الهلال الأحمر السعودي", href: "https://www.srca.org.sa" },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/55 hover:text-[hsl(37_66%_60%)] text-sm transition-colors flex items-start gap-2 group"
                  >
                    <ExternalLink className="w-3 h-3 mt-0.5 shrink-0 text-white/30 group-hover:text-[hsl(37_66%_60%)] transition-colors" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3">
            <h3 className="font-bold text-sm text-white mb-5 pb-3 border-b border-white/[0.10] flex items-center gap-2">
              <span className="w-1 h-4 bg-[hsl(37_66%_47%)] rounded-full" />
              تواصل معنا
            </h3>
            <ul className="space-y-4">
              {contactAddress && (
                <li className="flex items-start gap-3 text-white/55 text-sm">
                  <MapPin className="w-4 h-4 text-[hsl(37_66%_55%)] shrink-0 mt-0.5" />
                  <span>{contactAddress}</span>
                </li>
              )}
              {contactPhone && (
                <li className="flex items-center gap-3 text-white/55 text-sm">
                  <Phone className="w-4 h-4 text-[hsl(37_66%_55%)] shrink-0" />
                  <a href={`tel:${contactPhone}`} className="hover:text-white transition-colors" dir="ltr">
                    {contactPhone}
                  </a>
                </li>
              )}
              {contactEmail && (
                <li className="flex items-center gap-3 text-white/55 text-sm">
                  <Mail className="w-4 h-4 text-[hsl(37_66%_55%)] shrink-0" />
                  <a href={`mailto:${contactEmail}`} className="hover:text-white transition-colors">
                    {contactEmail}
                  </a>
                </li>
              )}
            </ul>

            {(settings["working_hours"] || true) && (
              <div className="mt-6 p-4 bg-white/[0.04] rounded-lg border border-white/[0.08]">
                <p className="text-white/70 text-xs font-semibold mb-1">ساعات العمل</p>
                <p className="text-white/45 text-xs whitespace-pre-line">
                  {settings["working_hours"] || "الأحد – الخميس: ٨ص – ٥م"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/[0.08]">
        <div className="container mx-auto px-6 py-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-white/35 text-xs">
          <p>
            جميع الحقوق محفوظة © {new Date().getFullYear()} {siteName}
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-white/60 transition-colors">سياسة الخصوصية</a>
            <span>·</span>
            <a href="#" className="hover:text-white/60 transition-colors">شروط الاستخدام</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
