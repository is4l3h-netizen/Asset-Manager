import { Link } from "wouter";
import { Phone, Mail, MapPin, Twitter, Linkedin, Facebook, Youtube, ExternalLink, QrCode, Clock } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

type DaySchedule = { day: string; open: boolean; from: string; to: string };

function formatTime(t: string) {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  const h = parseInt(hStr, 10);
  const suffix = h < 12 ? "ص" : "م";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return mStr && mStr !== "00" ? `${h12}:${mStr}${suffix}` : `${h12}${suffix}`;
}

function WorkingHoursTable({ scheduleJson }: { scheduleJson: string }) {
  if (!scheduleJson) return null;
  let schedule: DaySchedule[] = [];
  try { schedule = JSON.parse(scheduleJson); } catch { return null; }
  if (!schedule.length) return null;

  return (
    <div dir="rtl" className="mt-3 overflow-hidden" style={{ borderRadius: "0.375rem", border: "1px solid rgba(255,255,255,0.07)" }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-white/[0.06]"
        style={{ background: "rgba(200,151,59,0.10)" }}>
        <Clock className="w-3 h-3 text-[#C8973B] shrink-0" />
        <span className="text-[#C8973B] text-[11px] font-black tracking-wide">أيام وساعات العمل</span>
      </div>
      {/* Rows */}
      <div className="divide-y divide-white/[0.06]">
        {schedule.map((d, i) => (
          <div
            key={i}
            className="flex items-center justify-between px-3 py-2"
          >
            {/* Day name — start (right in RTL) */}
            <span className={`text-[12px] font-semibold ${d.open ? "text-white/90" : "text-white/70"}`}>
              {d.day}
            </span>
            {/* Time / closed — end (left in RTL) */}
            {d.open ? (
              <span className="text-[12px] font-bold text-[#C8973B] tabular-nums">
                {formatTime(d.from)} – {formatTime(d.to)}
              </span>
            ) : (
              <span
                className="text-[11px] font-bold px-2 py-0.5 rounded"
                style={{ background: "rgba(200,80,80,0.20)", color: "rgba(255,160,160,0.90)", border: "1px solid rgba(200,80,80,0.30)" }}
              >
                مغلق
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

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

  const donationLicenseNumber  = settings["donation_license_number"] || "";
  const donationLicenseShow    = settings["donation_license_show"] !== "false";
  const donationLicenseUrl     = settings["donation_license_verify_url"] || "https://ncnco.org.sa";

  const showLicense = donationLicenseShow && !!donationLicenseNumber;

  const qrUrl = showLicense
    ? `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(donationLicenseUrl)}&bgcolor=FFFFFF&color=1B2B6B&margin=8`
    : "";

  const siteName = settings["site_name"] || "ارتكاز";
  const siteTagline = settings["site_tagline"] || "لإدارة المخاطر والأزمات";
  const logoNobgUrl = settings["logo_nobg_url"] || "/logo-nobg.png";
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
    { icon: Twitter,  label: "X / Twitter", href: socialTwitter },
    { icon: Linkedin, label: "LinkedIn",     href: socialLinkedin },
    { icon: Facebook, label: "Facebook",     href: socialFacebook },
    { icon: Youtube,  label: "YouTube",      href: socialYoutube },
    { CustomIcon: TikTokIcon,    label: "TikTok",    href: socialTiktok },
    { CustomIcon: SnapchatIcon,  label: "Snapchat",  href: socialSnapchat },
  ].filter(s => s.href);

  return (
    <footer
      dir="rtl"
      style={{ background: "#1e2435" }}
      className="text-gray-400 w-full border-t border-white/5"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-16">
        <div className="flex flex-col md:flex-row justify-between items-start py-10 md:py-16 gap-8 md:gap-12">

          {/* Brand block */}
          <div className="space-y-6 max-w-sm">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11">
                <img src={logoNobgUrl} alt="شعار ارتكاز" className="w-full h-full object-contain" style={{ filter: "brightness(0) invert(1) opacity(0.85)" }} />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-[#C8973B]">{siteName}</span>
                <span className="text-xs text-white/40 mt-0.5">{siteTagline}</span>
              </div>
            </Link>

            <p className="text-sm leading-relaxed text-gray-500">
              {settings["site_description"] || "جمعية سعودية غير ربحية رائدة في مجال إدارة المخاطر والأزمات، تهدف إلى تعزيز المرونة المجتمعية والمؤسسية من خلال برامج نوعية واستشارات متخصصة."}
            </p>

            {/* Social */}
            {socials.length > 0 && (
              <div className="flex gap-3">
                {socials.map(({ icon: Icon, CustomIcon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="w-9 h-9 bg-white/5 hover:bg-[#C8973B] flex items-center justify-center text-gray-500 hover:text-white transition-all duration-200"
                    style={{ borderRadius: "0.25rem" }}
                  >
                    {CustomIcon
                      ? <CustomIcon className="w-4 h-4" />
                      : Icon ? <Icon className="w-4 h-4" /> : null
                    }
                  </a>
                ))}
              </div>
            )}

            {/* Trust seals block */}
            <div className="space-y-3">

              {/* NCNP Registration Badge */}
              <a
                href={ncnpUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="التحقق من تسجيل الجمعية بالمركز الوطني"
                className="inline-flex items-center gap-3 border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] px-4 py-3 transition-all group w-full"
                style={{ borderRadius: "0.25rem" }}
              >
                <img
                  src="https://ncnp.gov.sa/Portals/0/Images/Logo/logo-ar.png"
                  alt="المركز الوطني لتنمية القطاع غير الربحي"
                  className="h-7 w-auto object-contain opacity-60 group-hover:opacity-90 transition-opacity"
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                />
                <div className="flex flex-col text-right flex-1">
                  <span className="text-white/40 text-[10px] leading-tight">مسجلة لدى المركز الوطني برقم :</span>
                  {regNumber && (
                    <span className="text-[#C8973B] text-xs font-bold tracking-wide" dir="ltr">
                      {regNumber}
                    </span>
                  )}
                </div>
                <ExternalLink className="w-3 h-3 text-white/20 group-hover:text-[#C8973B] transition-colors shrink-0" />
              </a>

              {/* Donation License Badge */}
              {showLicense && (
                <a
                  href={donationLicenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="استعراض ترخيص جمع التبرعات"
                  className="block border border-[#C8973B]/30 bg-white/[0.03] hover:bg-white/[0.06] transition-all group w-full overflow-hidden"
                  style={{ borderRadius: "0.25rem" }}
                >
                  {/* Header strip */}
                  <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-[#C8973B]/20"
                    style={{ background: "rgba(200,151,59,0.10)" }}>
                    <div className="flex items-center gap-1.5">
                      <QrCode className="w-3 h-3 text-[#C8973B]" />
                      <span className="text-[#C8973B] text-[10px] font-black tracking-widest">رخصة جمع التبرعات</span>
                    </div>
                    <ExternalLink className="w-2.5 h-2.5 text-white/20 group-hover:text-[#C8973B] transition-colors" />
                  </div>

                  {/* Body: QR + table */}
                  <div className="flex items-stretch gap-0">
                    {/* QR code — white card */}
                    <div className="shrink-0 bg-white flex items-center justify-center p-1.5 border-l border-[#C8973B]/20"
                      style={{ minWidth: "72px" }}>
                      <img
                        src={qrUrl}
                        alt={`QR ترخيص جمع التبرعات`}
                        width={60}
                        height={60}
                        className="block"
                        style={{ imageRendering: "pixelated" }}
                        onError={e => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>

                    {/* Info table */}
                    <div className="flex-1 divide-y divide-white/5 text-right">
                      <div className="flex items-center justify-between px-3 py-1.5 gap-2">
                        <span className="text-white/30 text-[9px] whitespace-nowrap">رقم الترخيص</span>
                        <span className="text-white/85 text-xs font-bold tracking-wide" dir="ltr">{donationLicenseNumber}</span>
                      </div>
                      <div className="flex items-center justify-between px-3 py-1.5 gap-2">
                        <span className="text-white/30 text-[9px] whitespace-nowrap">جهة الإصدار</span>
                        <span className="text-white/60 text-[10px] leading-tight text-left">المركز الوطني<br />لتنمية القطاع غير الربحي</span>
                      </div>
                      <div className="flex items-center justify-between px-3 py-1.5 gap-2">
                        <span className="text-white/30 text-[9px] whitespace-nowrap">التحقق</span>
                        <span className="text-[#C8973B]/80 text-[9px] group-hover:text-[#C8973B] transition-colors flex items-center gap-1">
                          امسح الرمز أو اضغط هنا
                        </span>
                      </div>
                    </div>
                  </div>
                </a>
              )}
            </div>
          </div>

          {/* Links grid */}
          <div className="grid grid-cols-2 gap-8 sm:gap-12 lg:gap-20 w-full md:w-auto">
            {/* Quick links */}
            <div className="space-y-4">
              <h5 className="text-white font-bold text-sm">روابط سريعة</h5>
              <ul className="space-y-3">
                {[
                  { href: "/",           label: "الرئيسية" },
                  { href: "/about",      label: "عن الجمعية" },
                  { href: "/projects",   label: "المشاريع والمبادرات" },
                  { href: "/news",       label: "المركز الإعلامي" },
                  { href: "/governance", label: "الحوكمة والشفافية" },
                  { href: "/volunteer",  label: "تطوع معنا" },
                  { href: "/contact",    label: "تواصل معنا" },
                ].map(link => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm hover:text-[#C8973B] transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-4">
              <h5 className="text-white font-bold text-sm">تواصل معنا</h5>
              <ul className="space-y-4">
                {contactAddress && (
                  <li className="flex items-start gap-3 text-sm">
                    <MapPin className="w-4 h-4 text-[#C8973B] shrink-0 mt-0.5" />
                    <span>{contactAddress}</span>
                  </li>
                )}
                {contactPhone && (
                  <li className="flex items-center gap-3 text-sm">
                    <Phone className="w-4 h-4 text-[#C8973B] shrink-0" />
                    <a href={`tel:${contactPhone}`} className="hover:text-[#C8973B] transition-colors" dir="ltr">
                      {contactPhone}
                    </a>
                  </li>
                )}
                {contactEmail && (
                  <li className="flex items-center gap-3 text-sm">
                    <Mail className="w-4 h-4 text-[#C8973B] shrink-0" />
                    <a href={`mailto:${contactEmail}`} className="hover:text-[#C8973B] transition-colors">
                      {contactEmail}
                    </a>
                  </li>
                )}
              </ul>

              {settings["footer_show_working_hours"] !== "false" && (
                <WorkingHoursTable scheduleJson={settings["working_hours_schedule"] || ""} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-16 py-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-600">
          <div className="flex flex-wrap justify-center sm:flex-row-reverse gap-4 sm:gap-6">
            <Link href="/privacy" className="hover:text-[#C8973B] transition-colors">سياسة الخصوصية</Link>
            <Link href="/terms"   className="hover:text-[#C8973B] transition-colors">شروط الاستخدام</Link>
            {settings["show_footer_credit"] !== "false" && (
              <a href="https://goc.sa" target="_blank" rel="noopener noreferrer"
                className="hover:text-[#C8973B] transition-colors flex items-center gap-1">
                صُنع بـ
                <svg className="w-3 h-3 text-red-400 mx-0.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
                من خبراء منافذ النمو
              </a>
            )}
          </div>
          <p>جميع الحقوق محفوظة © {new Date().getFullYear()} {siteName}</p>
        </div>
      </div>
    </footer>
  );
}
