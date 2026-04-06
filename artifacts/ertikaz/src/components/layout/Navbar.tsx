import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Phone, Mail, Twitter, Linkedin, Share2, Menu, X, ChevronDown, Heart } from "lucide-react";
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

const DONATE_AMOUNTS = [50, 100, 200, 500, 1000];

export function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [donationOpen, setDonationOpen] = useState(false);
  const [donationAmount, setDonationAmount] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { settings } = useSiteSettings();

  const contactPhone = settings["contact_phone"] || "+966 11 000 0000";
  const contactEmail = settings["contact_email"] || "info@ertikaz.org.sa";
  const socialTwitter = settings["social_twitter"] || "";
  const socialLinkedin = settings["social_linkedin"] || "";
  const siteName = settings["site_name"] || "ارتكاز";
  const siteTagline = settings["site_tagline"] || "للمخاطر والأزمات";

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDonationOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDonateSelect = (amount: number) => {
    setDonationAmount(amount);
    setDonationOpen(false);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Top Utility Bar */}
      <div className="bg-[#1B2B6B] text-white py-2 px-8 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-white/80 hover:text-white transition-colors">
              <Mail className="w-4 h-4" />
              <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
            </div>
            <div className="flex items-center gap-2 text-white/80 hover:text-white transition-colors">
              <Phone className="w-4 h-4" />
              <a href={`tel:${contactPhone}`} dir="ltr">{contactPhone}</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {socialTwitter && (
              <a href={socialTwitter} target="_blank" rel="noopener noreferrer"
                className="text-white/70 hover:text-white transition-colors" aria-label="X / Twitter">
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {socialLinkedin && (
              <a href={socialLinkedin} target="_blank" rel="noopener noreferrer"
                className="text-white/70 hover:text-white transition-colors" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            <a href="#" className="text-white/70 hover:text-white transition-colors">
              <Share2 className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Sticky Glassmorphism Header */}
      <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md shadow-sm border-b border-white/50">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex justify-between items-center h-20">

            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group shrink-0">
              <div className="w-11 h-11">
                <img src="/logo-nobg.png" alt="شعار جمعية ارتكاز" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="font-black text-[18px] text-[#1B2B6B] group-hover:text-[#C8973B] transition-colors">
                  {siteName.split(" ")[0] || "ارتكاز"}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">{siteTagline}</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`relative text-sm font-bold pb-1 transition-colors duration-300 ${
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
                className="border border-[#1B2B6B]/20 text-[#1B2B6B] px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-[#1B2B6B]/5 transition-all"
              >
                بوابة التطوع
              </Link>

              {/* ادعمنا Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDonationOpen(!donationOpen)}
                  className="bg-[#C8973B] text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-[#b8832a] active:scale-95 transition-all shadow-sm flex items-center gap-1.5"
                >
                  <Heart className="w-4 h-4" />
                  ادعمنا
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${donationOpen ? "rotate-180" : ""}`} />
                </button>

                {donationOpen && (
                  <div className="absolute top-full mt-2 left-0 w-52 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="p-1.5">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-3 py-2">اختر مبلغ التبرع</p>
                      {DONATE_AMOUNTS.map(amount => (
                        <button
                          key={amount}
                          onClick={() => handleDonateSelect(amount)}
                          className="w-full text-right px-3 py-2.5 text-sm font-bold text-[#1B2B6B] hover:bg-[#C8973B]/10 hover:text-[#C8973B] rounded-xl transition-colors flex items-center justify-between group"
                        >
                          <span>{amount.toLocaleString("ar-SA")} ريال</span>
                          <ChevronDown className="w-3 h-3 -rotate-90 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </button>
                      ))}
                      <div className="border-t border-slate-100 mt-1 pt-1">
                        <button
                          onClick={() => handleDonateSelect(0)}
                          className="w-full text-right px-3 py-2.5 text-sm font-bold text-[#C8973B] hover:bg-[#C8973B]/10 rounded-xl transition-colors"
                        >
                          مبلغ مخصص ✦
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Mobile toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-[#1B2B6B] hover:bg-slate-100 transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="القائمة"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white">
            <nav className="max-w-7xl mx-auto px-6 py-3 flex flex-col gap-1">
              {navLinks.map((link) => {
                const isActive = location === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-4 py-3 text-sm font-bold rounded-xl transition-colors ${
                      isActive
                        ? "text-[#C8973B] bg-[#C8973B]/08"
                        : "text-[#1B2B6B] hover:bg-slate-50"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link
                href="/volunteer"
                onClick={() => setMobileOpen(false)}
                className="mt-2 flex items-center justify-center border border-[#1B2B6B]/20 text-[#1B2B6B] py-3 px-4 rounded-xl font-bold text-sm"
              >
                بوابة التطوع
              </Link>
              <button
                onClick={() => { setDonationOpen(!donationOpen); }}
                className="mt-1 flex items-center justify-center bg-[#C8973B] text-white py-3 px-4 rounded-xl font-bold text-sm gap-2"
              >
                <Heart className="w-4 h-4" />
                ادعمنا
                <ChevronDown className={`w-4 h-4 transition-transform ${donationOpen ? "rotate-180" : ""}`} />
              </button>
              {donationOpen && (
                <div className="bg-[#F2F3F6] rounded-xl p-2 space-y-1">
                  {DONATE_AMOUNTS.map(amount => (
                    <button
                      key={amount}
                      onClick={() => handleDonateSelect(amount)}
                      className="w-full text-right px-3 py-2 text-sm font-bold text-[#1B2B6B] hover:bg-white rounded-lg transition-colors"
                    >
                      {amount.toLocaleString("ar-SA")} ريال
                    </button>
                  ))}
                  <button
                    onClick={() => handleDonateSelect(0)}
                    className="w-full text-right px-3 py-2 text-sm font-bold text-[#C8973B] hover:bg-white rounded-lg transition-colors"
                  >
                    مبلغ مخصص
                  </button>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      {/* Donation Modal */}
      {donationAmount !== null && (
        <DonationModal
          open
          onClose={() => setDonationAmount(null)}
          project={{
            id: 0,
            title: "دعم الجمعية",
            description: "تبرع عام لدعم أنشطة وبرامج جمعية ارتكاز للمخاطر والأزمات",
            donationAmount: donationAmount || undefined,
          }}
        />
      )}
    </>
  );
}
