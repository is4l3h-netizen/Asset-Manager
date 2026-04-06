import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Phone, Mail, Twitter, Linkedin, Share2, Menu, X, Heart } from "lucide-react";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import DonationModal from "@/components/DonationModal";

const navLinks = [
  { href: "/",          label: "الرئيسية" },
  { href: "/about",     label: "عن الجمعية" },
  { href: "/projects",  label: "المبادرات" },
  { href: "/news",      label: "المركز الإعلامي" },
  { href: "/governance",label: "الحوكمة" },
  { href: "/contact",   label: "اتصل بنا" },
];

export function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [donationOpen, setDonationOpen] = useState(false);
  const { settings } = useSiteSettings();

  const contactPhone  = settings["contact_phone"]  || "+966 11 000 0000";
  const contactEmail  = settings["contact_email"]  || "info@ertikaz.org.sa";
  const socialTwitter = settings["social_twitter"] || "";
  const socialLinkedin = settings["social_linkedin"] || "";
  const siteName      = settings["site_name"]      || "ارتكاز";
  const siteTagline   = settings["site_tagline"]   || "للمخاطر والأزمات";

  return (
    <>
      {/* ── Top Utility Bar ─────────────────────────────────── */}
      <div className="bg-[#1B2B6B] text-white py-2.5 px-8 hidden md:block"
        style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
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
        className="sticky top-0 z-50 w-full bg-white/92 backdrop-blur-md"
        style={{
          fontFamily: "'IBM Plex Sans Arabic', sans-serif",
          boxShadow: "0 32px 64px -15px rgba(26,37,79,0.08)",
          borderBottom: "1px solid rgba(26,37,79,0.06)",
        }}
      >
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex justify-between items-center h-[72px]">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              <div className="w-10 h-10">
                <img src="/logo-nobg.png" alt="شعار جمعية ارتكاز" className="w-full h-full object-contain" />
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
                    className={`relative text-sm font-bold pb-0.5 transition-colors duration-200 ${
                      isActive
                        ? "text-[#C8973B] border-b-2 border-[#C8973B]"
                        : "text-[#1B2B6B] hover:text-[#C8973B]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-3">
              <Link
                href="/volunteer"
                className="border border-[#1B2B6B]/15 text-[#1B2B6B] px-5 py-2 text-sm font-bold hover:bg-[#1B2B6B]/5 transition-all"
                style={{ borderRadius: "0.25rem" }}
              >
                بوابة التطوع
              </Link>

              <button
                onClick={() => setDonationOpen(true)}
                className="bg-[#C8973B] text-white px-5 py-2 text-sm font-bold hover:bg-[#b8832a] active:scale-95 transition-all flex items-center gap-2"
                style={{ borderRadius: "0.25rem" }}
              >
                <Heart className="w-4 h-4" />
                ادعمنا
              </button>
            </div>

            {/* Mobile toggle */}
            <button
              className="md:hidden p-2 text-[#1B2B6B] hover:bg-slate-100 transition-colors"
              style={{ borderRadius: "0.25rem" }}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="القائمة"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-slate-100">
            <nav className="max-w-7xl mx-auto px-6 py-3 flex flex-col gap-0.5">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-3 text-sm font-bold transition-colors ${
                      isActive
                        ? "text-[#C8973B] bg-[#C8973B]/06"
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
                className="mt-2 flex items-center justify-center border border-[#1B2B6B]/15 text-[#1B2B6B] py-3 px-4 font-bold text-sm"
                style={{ borderRadius: "0.25rem" }}
              >
                بوابة التطوع
              </Link>
              <button
                onClick={() => { setDonationOpen(true); setMobileOpen(false); }}
                className="mt-1 flex items-center justify-center bg-[#C8973B] text-white py-3 px-4 font-bold text-sm gap-2"
                style={{ borderRadius: "0.25rem" }}
              >
                <Heart className="w-4 h-4" />
                ادعمنا
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Donation Modal */}
      {donationOpen && (
        <DonationModal
          open
          onClose={() => setDonationOpen(false)}
          project={{
            id: 0,
            title: "ادعم مشاريعنا",
            description: "تبرعك يساهم في استدامة مشاريع وبرامج جمعية ارتكاز للمخاطر والأزمات",
          }}
        />
      )}
    </>
  );
}
