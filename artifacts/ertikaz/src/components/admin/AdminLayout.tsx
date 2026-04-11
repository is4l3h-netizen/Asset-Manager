import { ReactNode, useState } from "react";
import {
  LayoutDashboard, Briefcase, FileText, FolderOpen,
  Mail, Users, Settings,
  Shield, ExternalLink, Menu, X, LogOut,
  HeartHandshake, HandCoins, Bell,
  Search, Anchor, LifeBuoy, Building2, UserCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface NavItem {
  icon: React.ElementType;
  label: string;
  value: string;
  badge?: number;
}

const NAV_GROUPS: { label?: string; items: NavItem[] }[] = [
  {
    items: [
      { icon: LayoutDashboard, label: "نظرة عامة", value: "dashboard" },
    ],
  },
  {
    label: "إدارة المحتوى",
    items: [
      { icon: Briefcase, label: "المشاريع والمبادرات", value: "projects" },
      { icon: FileText, label: "المركز الإعلامي", value: "news" },
      { icon: FolderOpen, label: "الحوكمة والشفافية", value: "governance" },
      { icon: UserCheck, label: "أعضاء مجلس الإدارة", value: "board-members" },
      { icon: Building2, label: "الشركاء والداعمون", value: "partners" },
      { icon: Anchor, label: "مجالات العمل", value: "program-areas" },
    ],
  },
  {
    label: "العمليات",
    items: [
      { icon: Mail, label: "صندوق الرسائل", value: "contact" },
      { icon: HandCoins, label: "التبرعات", value: "donations" },
      { icon: HeartHandshake, label: "المتطوعون", value: "volunteers" },
      { icon: Users, label: "المستخدمون", value: "users" },
    ],
  },
  {
    label: "النظام",
    items: [
      { icon: Settings, label: "الإعدادات", value: "settings" },
    ],
  },
];

interface AdminLayoutProps {
  children: ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  unreadMessages?: number;
  onLogout: () => void;
}

export function AdminLayout({
  children, activeTab, onTabChange, unreadMessages = 0, onLogout
}: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");

  const currentLabel = NAV_GROUPS.flatMap(g => g.items).find(i => i.value === activeTab)?.label || "لوحة التحكم";

  const SidebarContent = () => (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Brand — fixed top */}
      <div className="px-6 pt-6 pb-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#ffdeaa] rounded-lg flex items-center justify-center shrink-0">
            <Anchor className="w-5 h-5 text-[#1B2B6B]" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-lg font-black text-white tracking-tight leading-tight">ارتكاز</h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest leading-tight">الإدارة المؤسسية</p>
          </div>
        </div>
      </div>

      {/* Nav — scrollable */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {NAV_GROUPS.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <p className="text-white/25 text-[9px] font-bold uppercase tracking-[0.15em] px-3 mb-2 pt-1">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map(item => {
                const isActive = activeTab === item.value;
                const badge = item.value === "contact" ? unreadMessages : 0;
                return (
                  <button
                    key={item.value}
                    onClick={() => { onTabChange(item.value); setSidebarOpen(false); }}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-2.5 text-sm font-bold transition-all duration-200 text-right rounded-lg",
                      isActive
                        ? "bg-white/10 text-[#ffdeaa] border-r-4 border-[#ffdeaa]"
                        : "text-slate-300 hover:text-white hover:bg-white/[0.05] border-r-4 border-transparent"
                    )}
                  >
                    <item.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-[#ffdeaa]" : "text-white/40")} />
                    <span className="flex-1 text-right">{item.label}</span>
                    {badge > 0 && (
                      <Badge className="h-5 min-w-5 px-1.5 text-[10px] bg-red-500 text-white border-0">
                        {badge}
                      </Badge>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* CTA Button — fixed bottom */}
      <div className="px-4 pt-2 pb-3 shrink-0">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#ffdeaa] text-[#1B2B6B] rounded-lg font-black text-sm active:scale-95 transition-transform"
        >
          <ExternalLink className="w-4 h-4" />
          <span>عرض الموقع العام</span>
        </a>
      </div>

      {/* Logout — fixed bottom */}
      <div className="px-4 pb-4 shrink-0 border-t border-white/[0.07] pt-3">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:text-red-400 hover:bg-red-500/[0.08] rounded-lg text-sm font-medium transition-all text-right"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="min-h-screen flex"
      dir="rtl"
      style={{
        backgroundColor: "#f2f3f6",
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l2.5 7.5L40 10l-7.5 2.5L30 20l-2.5-7.5L20 10l7.5-2.5L30 0z' fill='%231b2b6b' fill-opacity='0.03' fill-rule='evenodd'/%3E%3C/svg%3E")`,
      }}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#1B2B6B] fixed right-0 top-0 bottom-0 z-30 shadow-xl">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 bg-[#1B2B6B] h-full mr-0 ml-auto z-50 shadow-2xl overflow-y-auto">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 left-4 text-white/40 hover:text-white z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:mr-64 flex flex-col min-h-screen">
        {/* Topbar — Glassmorphism */}
        <header
          className="sticky top-0 z-20 h-16 flex items-center justify-between px-6 lg:px-8 border-b border-white/60 shadow-sm"
          style={{
            backgroundColor: "rgba(248,249,252,0.85)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
          }}
        >
          {/* Right: Mobile toggle + Search */}
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 text-slate-500 hover:text-[#1B2B6B] hover:bg-slate-100 rounded-lg transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            {/* Search */}
            <div className="relative hidden md:block">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
                placeholder="البحث في لوحة التحكم..."
                className="bg-[#f2f3f6] border-0 rounded-lg pr-10 pl-4 py-2 text-sm text-[#1B2B6B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B2B6B]/20 focus:bg-white w-72 transition-all"
                dir="rtl"
              />
            </div>
          </div>

          {/* Left: actions + user */}
          <div className="flex items-center gap-4">
            {/* Current page label — mobile */}
            <div className="flex items-center gap-2 md:hidden">
              <Shield className="w-4 h-4 text-[#C8973B]" />
              <span className="text-sm font-bold text-[#1B2B6B]">{currentLabel}</span>
            </div>

            {/* View website button */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#f2f3f6] rounded-lg hover:bg-[#1B2B6B] hover:text-white text-slate-600 transition-all group"
              title="استعراض الموقع العام"
            >
              <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
              <span className="text-sm font-medium">استعراض الموقع</span>
            </a>

            {/* Support button — desktop */}
            <a
              href="mailto:info@goc.sa"
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#f2f3f6] rounded-lg hover:bg-[#1B2B6B] hover:text-white text-slate-600 transition-all group"
              title="تواصل مع فريق الدعم الفني"
            >
              <LifeBuoy className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
              <span className="text-sm font-medium">الدعم الفني</span>
            </a>

            {/* Bell */}
            <button className="relative w-9 h-9 flex items-center justify-center hover:bg-[#f2f3f6] rounded-lg transition-all text-[#1B2B6B]">
              <Bell className="w-4 h-4" />
              {unreadMessages > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
              )}
            </button>

            {/* Divider */}
            <div className="hidden sm:block h-7 w-px bg-slate-200" />

            {/* User */}
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-[#1B2B6B] leading-none">المدير العام</p>
                <p className="text-[10px] text-slate-400 mt-0.5">admin@ertikaz.org.sa</p>
              </div>
              <div className="w-9 h-9 rounded-lg bg-[#1B2B6B] flex items-center justify-center text-white text-sm font-black group-hover:bg-[#C8973B] transition-colors border-2 border-[#f2f3f6]">
                م
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

/* ─── Shared page-header component ──────────────────────────────── */
export function AdminPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between mb-8">
      <div>
        <h2 className="text-3xl font-black text-[#001356] mb-1">{title}</h2>
        {subtitle && <p className="text-slate-500 text-sm font-medium">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 mt-1">{action}</div>}
    </div>
  );
}

/* ─── Shared section card ────────────────────────────────────────── */
export function AdminCard({
  children,
  icon,
  title,
  className,
}: {
  children: ReactNode;
  icon?: ReactNode;
  title?: string;
  className?: string;
}) {
  return (
    <section className={cn("bg-white rounded-2xl p-7 border border-slate-200/60 shadow-[0_2px_20px_rgba(25,28,30,0.06)]", className)}>
      {title && (
        <div className="flex items-center gap-2.5 mb-6 pb-5 border-b border-[#f2f3f6]">
          {icon && <span className="text-[#C8973B]">{icon}</span>}
          <h3 className="text-lg font-black text-[#001356]">{title}</h3>
        </div>
      )}
      {children}
    </section>
  );
}

/* ─── Stitch-style field wrapper ─────────────────────────────────── */
export function StitchField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-bold text-[#1B2B6B] block">{label}</label>
      {children}
    </div>
  );
}

/* ─── Stitch input className helper ─────────────────────────────── */
export const stitchInputCls =
  "w-full bg-[#f2f3f6] border-0 rounded-xl px-4 py-3 text-sm text-[#1B2B6B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1B2B6B]/20 focus:bg-white transition-all";

/* ─── Pill tab bar ───────────────────────────────────────────────── */
export function StitchTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: { value: string; label: string }[];
  active: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 mb-8 bg-[#f2f3f6] p-1.5 rounded-xl w-fit flex-wrap">
      {tabs.map(t => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "px-5 py-2.5 rounded-lg text-sm font-bold transition-all",
            active === t.value
              ? "bg-white shadow-sm text-[#001356]"
              : "text-slate-500 hover:text-[#1B2B6B]"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
