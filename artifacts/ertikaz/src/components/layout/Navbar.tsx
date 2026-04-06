import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Phone, Mail, Twitter, Linkedin, Menu, X } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const navLinks = [
  { href: "/", label: "الرئيسية" },
  { href: "/about", label: "عن الجمعية" },
  { href: "/projects", label: "المبادرات" },
  { href: "/news", label: "الأخبار" },
  { href: "/governance", label: "الحوكمة" },
  { href: "/volunteer", label: "تطوع" },
  { href: "/contact", label: "تواصل معنا" },
];

export function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { settings } = useSiteSettings();

  const contactPhone = settings["contact_phone"] || "+966 11 234 5678";
  const contactEmail = settings["contact_email"] || "info@ertikaz.org.sa";
  const socialTwitter = settings["social_twitter"] || "#";
  const socialLinkedin = settings["social_linkedin"] || "#";

  return (
    <>
      {/* Top Utility Bar */}
      <div className="w-full bg-[hsl(228_57%_18%)] text-white/75 text-xs py-1.5 hidden md:block">
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-5">
            {contactPhone && (
              <a href={`tel:${contactPhone}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Phone className="w-3 h-3" />
                <span dir="ltr">{contactPhone}</span>
              </a>
            )}
            <div className="w-px h-3 bg-white/20" />
            {contactEmail && (
              <a href={`mailto:${contactEmail}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Mail className="w-3 h-3" />
                <span>{contactEmail}</span>
              </a>
            )}
          </div>
          <div className="flex items-center gap-3">
            {socialTwitter && socialTwitter !== "#" && (
              <a href={socialTwitter} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="X / Twitter">
                <Twitter className="w-3 h-3" />
              </a>
            )}
            {socialLinkedin && socialLinkedin !== "#" && (
              <a href={socialLinkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="LinkedIn">
                <Linkedin className="w-3 h-3" />
              </a>
            )}
            <div className="w-px h-3 bg-white/20" />
            <span className="text-white/70 text-[10px]">
              مسجلة بالمركز الوطني لتنمية القطاع غير الربحي
            </span>
          </div>
        </div>
      </div>

      {/* Main Header — Glassmorphism (Stitch Design System) */}
      <header className="sticky top-0 z-50 w-full glass-nav border-b border-white/40" style={{boxShadow:"0 4px 32px rgba(27,43,107,0.07)"}}>
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-[72px]">

            {/* Logo + Brand Identity */}
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              <div className="w-12 h-12 flex-shrink-0">
                <img
                  src="/logo-nobg.png"
                  alt="شعار جمعية ارتكاز"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-black text-[18px] text-[hsl(228_57%_20%)] group-hover:text-[hsl(37_66%_45%)] transition-colors tracking-tight">
                  ارتكاز
                </span>
                <span className="text-[11px] text-[hsl(220_10%_48%)] font-medium mt-0.5 tracking-wide">
                  للمخاطر والأزمات
                </span>
              </div>
            </Link>

            {/* Divider */}
            <div className="hidden md:block w-px h-10 bg-[hsl(220_18%_88%)] mx-3" />

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center flex-1 gap-0.5">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative px-3 py-2 text-[13px] font-semibold rounded-md transition-all duration-200 ${
                      isActive
                        ? "text-[hsl(37_66%_45%)]"
                        : "text-[hsl(228_40%_30%)] hover:text-[hsl(37_66%_45%)]"
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute bottom-[-1px] right-2 left-2 h-[2.5px] bg-[hsl(37_66%_45%)] rounded-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* CTA Button */}
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/volunteer"
                className="inline-flex items-center border border-[hsl(37_66%_47%)] text-[hsl(37_66%_47%)] hover:bg-[hsl(37_66%_47%)] hover:text-white text-[12px] font-bold px-4 py-2 rounded-lg transition-colors gap-2"
              >
                تطوع
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center bg-[hsl(37_66%_47%)] hover:bg-[hsl(37_66%_40%)] text-white text-[12px] font-bold px-4 py-2.5 rounded-lg transition-colors shadow-sm gap-2"
              >
                انضم إلينا
              </Link>
            </div>

            {/* Mobile Toggle */}
            <button
              className="md:hidden p-2 rounded-md text-[hsl(228_57%_22%)] hover:bg-muted transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="القائمة"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-white">
            <nav className="container mx-auto px-6 py-3 flex flex-col gap-0.5">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-3 text-sm font-semibold rounded-lg transition-colors ${
                      isActive
                        ? "text-[hsl(37_66%_45%)] bg-[hsl(37_66%_45%/0.07)]"
                        : "text-[hsl(228_40%_30%)] hover:bg-muted"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/contact"
                onClick={() => setMobileOpen(false)}
                className="mt-3 flex items-center justify-center bg-[hsl(37_66%_47%)] text-white py-3 px-4 rounded-lg font-bold text-sm"
              >
                انضم إلينا
              </Link>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
