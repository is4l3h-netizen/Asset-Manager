import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Phone, Mail, Twitter, Linkedin, Share2, Menu, X, Heart } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import DonationModal from "@/components/DonationModal";

const navLinks = [
  { href: "/",          label: "الرئيسية" },
  { href: "/about",     label: "عن الجمعية" },
  { href: "/programs",  label: "برامجنا" },
  { href: "/projects",  label: "المبادرات" },
  { href: "/news",      label: "المركز الإعلامي" },
  { href: "/governance",label: "الحوكمة" },
  { href: "/contact",   label: "اتصل بنا" },
];

export function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [donationOpen, setDonationOpen] = useState(false);
  const [scrolled, setScrolled]       = useState(false);
  const { settings } = useSiteSettings();

  const contactPhone   = settings["contact_phone"]   || "+966 11 000 0000";
  const contactEmail   = settings["contact_email"]   || "info@ertikaz.org.sa";
  const socialTwitter  = settings["social_twitter"]  || "";
  const socialLinkedin = settings["social_linkedin"] || "";
  const siteName       = settings["site_name"]       || "ارتكاز";
  const siteTagline    = settings["site_tagline"]    || "للمخاطر والأزمات";
  const logoNobgUrl    = settings["logo_nobg_url"]   || "/logo-nobg.png";

  // Track scroll for dynamic header
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location]);

  return (
    <>
      {/* ── Top Utility Bar ─────────────────────────────────── */}
      <div className="bg-[#1B2B6B] text-white py-2.5 px-8 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-xs">
          <div className="flex items-center gap-6">
            <a href={`mailto:${contactEmail}`} className="flex items-center gap-2 text-white/70 hover:text-white transition-colors">
              <Mail className="w-3.5 h-3.5" />
              {contactEmail}
            </a>
            <a href={`tel:${contactPhone}`} dir="ltr" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors">
              <Phone className="w-3.5 h-3.5" />
              {contactPhone}
            </a>
          </div>
          <div className="flex items-center gap-3">
            {socialTwitter && (
              <a href={socialTwitter} target="_blank" rel="noopener noreferrer"
                className="text-white/50 hover:text-white transition-colors p-1.5 hover:bg-white/5"
                style={{ borderRadius: "0.25rem" }} aria-label="X / Twitter">
                <Twitter className="w-3.5 h-3.5" />
              </a>
            )}
            {socialLinkedin && (
              <a href={socialLinkedin} target="_blank" rel="noopener noreferrer"
                className="text-white/50 hover:text-white transition-colors p-1.5 hover:bg-white/5"
                style={{ borderRadius: "0.25rem" }} aria-label="LinkedIn">
                <Linkedin className="w-3.5 h-3.5" />
              </a>
            )}
            <button className="text-white/50 hover:text-white transition-colors p-1.5 hover:bg-white/5"
              style={{ borderRadius: "0.25rem" }}>
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Sticky Header ───────────────────────────────────── */}
      <header
        className="sticky top-0 z-50 w-full transition-all duration-300"
        style={{
          background: scrolled ? "rgba(255,255,255,0.97)" : "rgba(255,255,255,0.92)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          boxShadow: scrolled
            ? "0 4px 24px rgba(27,43,107,0.12), 0 1px 4px rgba(27,43,107,0.06)"
            : "0 32px 64px -15px rgba(26,37,79,0.06)",
          borderBottom: "1px solid rgba(26,37,79,0.06)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div
            className="flex justify-between items-center transition-all duration-300"
            style={{ height: scrolled ? "58px" : "72px" }}
          >
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              <div
                className="transition-all duration-300 overflow-hidden"
                style={{ width: scrolled ? "34px" : "40px", height: scrolled ? "34px" : "40px" }}
              >
                <img src={logoNobgUrl} alt="شعار جمعية ارتكاز" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-extrabold text-[17px] text-[#1B2B6B] group-hover:text-[#C8973B] transition-colors tracking-tight">
                  {siteName.split(" ")[0] || "ارتكاز"}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 font-medium">{siteTagline}</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-7">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative text-sm font-bold transition-colors duration-200 group ${
                      isActive ? "text-[#C8973B]" : "text-[#1B2B6B] hover:text-[#C8973B]"
                    }`}
                  >
                    {link.label}
                    {/* Animated underline */}
                    <span
                      className="absolute -bottom-1 right-0 h-0.5 bg-[#C8973B] transition-all duration-300 rounded-full"
                      style={{ width: isActive ? "100%" : "0", opacity: isActive ? 1 : 0 }}
                    />
                    <span className="absolute -bottom-1 right-0 h-0.5 bg-[#C8973B] rounded-full transition-all duration-300 w-0 group-hover:w-full opacity-0 group-hover:opacity-100" />
                  </Link>
                );
              })}
            </nav>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/volunteer"
                className="border border-[#1B2B6B]/15 text-[#1B2B6B] px-5 py-2 text-sm font-bold hover:bg-[#1B2B6B]/5 hover:border-[#1B2B6B]/30 transition-all"
                style={{ borderRadius: "0.25rem" }}
              >
                بوابة التطوع
              </Link>

              <button
                onClick={() => setDonationOpen(true)}
                className="gold-shimmer text-white px-5 py-2 text-sm font-bold active:scale-[0.97] transition-transform flex items-center gap-2"
                style={{ borderRadius: "0.25rem" }}
              >
                <Heart className="w-4 h-4" />
                ادعمنا
              </button>
            </div>

            {/* Mobile toggle */}
            <button
              className="md:hidden p-2 text-[#1B2B6B] hover:bg-slate-100 transition-all"
              style={{ borderRadius: "0.25rem" }}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="القائمة"
            >
              <div className="transition-transform duration-200" style={{ transform: mobileOpen ? "rotate(90deg)" : "rotate(0deg)" }}>
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </div>
            </button>
          </div>
        </div>

        {/* Mobile Menu — animated */}
        <div
          className="md:hidden bg-white border-t border-slate-100 overflow-hidden transition-all duration-300"
          style={{ maxHeight: mobileOpen ? "600px" : "0px", opacity: mobileOpen ? 1 : 0 }}
        >
          <nav className="max-w-7xl mx-auto px-6 py-3 flex flex-col gap-0.5">
            {navLinks.map((link) => {
              const isActive = location === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`px-4 py-3 text-sm font-bold transition-colors flex items-center gap-2 ${
                    isActive
                      ? "text-[#C8973B] bg-[#C8973B]/05 border-r-2 border-[#C8973B]"
                      : "text-[#1B2B6B] hover:bg-slate-50"
                  }`}
                  style={{ borderRadius: "0.25rem" }}
                >
                  {link.label}
                </Link>
              );
            })}
            <Link
              href="/volunteer"
              onClick={() => setMobileOpen(false)}
              className="mt-2 flex items-center justify-center border border-[#1B2B6B]/15 text-[#1B2B6B] py-3 px-4 font-bold text-sm hover:bg-[#1B2B6B]/05 transition-colors"
              style={{ borderRadius: "0.25rem" }}
            >
              بوابة التطوع
            </Link>
            <button
              onClick={() => { setDonationOpen(true); setMobileOpen(false); }}
              className="mt-1 flex items-center justify-center gold-shimmer text-white py-3 px-4 font-bold text-sm gap-2"
              style={{ borderRadius: "0.25rem" }}
            >
              <Heart className="w-4 h-4" />
              ادعمنا
            </button>
          </nav>
        </div>
      </header>

      {/* Donation Modal */}
      {donationOpen && (
        <DonationModal
          open
          onClose={() => setDonationOpen(false)}
          project={{
            id: 0,
            title: "ادعم مشاريعنا",
            description: `تبرعك يساهم في استدامة مشاريع وبرامج ${settings["org_name"] || "جمعية ارتكاز لإدارة المخاطر والأزمات"}`,
          }}
        />
      )}
    </>
  );
}
