import { Link } from "wouter";
import { Phone, Mail, MapPin, Twitter, Linkedin, Facebook, Youtube, ExternalLink } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.3 6.3 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V9.09a8.16 8.16 0 0 0 4.77 1.52V7.17a4.85 4.85 0 0 1-1.01-.48z" />
    </svg>
  );
}

function SnapchatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12.166 2c1.731 0 4.087.534 5.604 2.818.531.797.58 1.617.58 2.24 0 .478-.038.957-.038 1.45.237.118.504.171.77.157.386-.024.769-.148 1.075-.4.128-.108.276-.152.418-.152.3 0 .582.2.582.495 0 .482-.635.91-1.303 1.133-.136.044-.273.08-.41.112.112.474.238.902.413 1.302.358.829.884 1.373 1.418 1.88.143.133.213.327.213.51 0 .557-.5 1.03-1.12 1.03-.12 0-.245-.02-.372-.06-1.26-.42-2.295-.547-2.964-.547-.085 0-.167.003-.247.008-.295.02-.534.086-.737.2l.009.092c.031.417-.048.842-.245 1.208-.434.813-1.28 1.267-2.205 1.267-.168 0-.339-.016-.51-.048a2.32 2.32 0 0 1-1.51 1.012c-.128.038-.26.057-.39.057-.453 0-.888-.22-1.17-.582l-.017-.02a2.32 2.32 0 0 1-1.483-.98 2.53 2.53 0 0 1-.514.057c-.925 0-1.77-.454-2.204-1.267a2.384 2.384 0 0 1-.237-1.3c-.2-.114-.44-.18-.735-.2a5.04 5.04 0 0 0-.247-.007c-.67 0-1.706.127-2.965.547a1.25 1.25 0 0 1-.371.06c-.62 0-1.12-.473-1.12-1.03 0-.183.07-.377.213-.51.533-.507 1.06-1.05 1.418-1.88.175-.4.301-.828.413-1.302-.138-.032-.274-.068-.41-.112C2.135 9.96 1.5 9.532 1.5 9.05c0-.295.283-.495.582-.495.142 0 .29.044.418.152.306.252.689.376 1.075.4.266.014.533-.039.77-.157 0-.493-.038-.972-.038-1.45 0-.623.049-1.443.58-2.24C6.404 2.534 8.76 2 12.166 2z"/>
    </svg>
  );
}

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
  const socialTiktok = settings["social_tiktok"] || "";
  const socialSnapchat = settings["social_snapchat"] || "";

  const socials = [
    { icon: Twitter, label: "X / Twitter", href: socialTwitter },
    { icon: Linkedin, label: "LinkedIn", href: socialLinkedin },
    { icon: Facebook, label: "Facebook", href: socialFacebook },
    { icon: Youtube, label: "YouTube", href: socialYoutube },
    { CustomIcon: TikTokIcon, label: "TikTok", href: socialTiktok },
    { CustomIcon: SnapchatIcon, label: "Snapchat", href: socialSnapchat },
  ].filter(s => s.href);

  return (
    <footer className="bg-[#1B2B6B] text-white border-t-4 border-[#C8973B]">

      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">

          {/* Brand column */}
          <div className="md:col-span-4">
            <Link href="/" className="flex items-center gap-3 mb-5 group">
              <div className="w-12 h-12">
                <img src="/logo-nobg.png" alt="شعار ارتكاز" className="w-full h-full object-contain" style={{ filter: "brightness(0) invert(1)" }} />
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
                {socials.map(({ icon: Icon, CustomIcon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-9 h-9 rounded-lg bg-white/[0.07] hover:bg-[hsl(37_66%_47%)] flex items-center justify-center text-white/60 hover:text-white transition-all duration-200"
                  >
                    {CustomIcon
                      ? <CustomIcon className="w-4 h-4" />
                      : Icon ? <Icon className="w-4 h-4" /> : null
                    }
                  </a>
                ))}
              </div>
            )}

            {/* NCNP Badge */}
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
          <div className="md:col-span-4">
            <h3 className="font-bold text-sm text-white mb-5 pb-3 border-b border-white/[0.10] flex items-center gap-2">
              <span className="w-1 h-4 bg-[hsl(37_66%_47%)] rounded-full" />
              روابط سريعة
            </h3>
            <ul className="space-y-3">
              {[
                { href: "/", label: "الرئيسية" },
                { href: "/about", label: "عن الجمعية" },
                { href: "/projects", label: "المشاريع والمبادرات" },
                { href: "/news", label: "المركز الإعلامي" },
                { href: "/governance", label: "الحوكمة والشفافية" },
                { href: "/volunteer", label: "تطوع معنا" },
                { href: "/contact", label: "تواصل معنا" },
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

          {/* Contact */}
          <div className="md:col-span-4">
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
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <Link href="/privacy" className="hover:text-white/60 transition-colors">سياسة الخصوصية</Link>
            <span>·</span>
            <Link href="/terms" className="hover:text-white/60 transition-colors">شروط الاستخدام</Link>
            {settings["show_footer_credit"] !== "false" && (
              <>
                <span>·</span>
                <a
                  href="https://goc.sa"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white/60 transition-colors flex items-center gap-1"
                >
                  صُنع بـ
                  <svg className="w-3 h-3 text-red-400 mx-0.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                  من خبراء منافذ النمو
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
