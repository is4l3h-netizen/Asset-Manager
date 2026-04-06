import { ReactNode, useState } from "react";
import {
  LayoutDashboard, Briefcase, FileText, FolderOpen,
  Mail, Users, Settings,
  Shield, ExternalLink, Menu, X, LogOut,
  HeartHandshake, HandCoins, Bell, HelpCircle,
  Sun, Search, Anchor, Building2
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
      { icon: Building2, label: "الشركاء والداعمون", value: "partners" },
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
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="p-6 pb-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#C8973B] rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-[#C8973B]/30">
            <Anchor className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-lg font-black text-white tracking-tight leading-tight">ارتكاز</h1>
            <p className="text-[10px] text-slate-400 leading-tight">نظام إدارة المحتوى</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="space-y-5">
          {NAV_GROUPS.map((group, gi) => (
            <div key={gi}>
              {group.label && (
                <p className="text-white/25 text-[9px] font-bold uppercase tracking-[0.15em] px-3 mb-2">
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
                        "w-full flex items-center gap-3 px-4 py-3 mx-0 rounded-xl text-sm font-bold transition-all duration-200 text-right",
                        isActive
                          ? "bg-[#C8973B] text-white shadow-lg shadow-[#C8973B]/25"
                          : "text-slate-300 hover:text-white hover:bg-white/[0.07]"
                      )}
                    >
                      <item.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-white" : "text-white/40")} />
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
      </div>

      {/* Footer */}
      <div className="mt-auto px-4 py-4 border-t border-white/[0.07] space-y-0.5">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.07] text-sm font-medium transition-all"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span>عرض الموقع العام</span>
        </a>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/[0.08] text-sm font-medium transition-all text-right"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F5F8] flex" dir="rtl">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#1B2B6B] fixed right-0 top-0 bottom-0 z-30 shadow-2xl shadow-[#1B2B6B]/20">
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
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-white/60 shadow-sm shadow-slate-200/50 h-16 flex items-center justify-between px-6 lg:px-8">
          {/* Left: Mobile toggle + Search */}
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 text-slate-500 hover:text-[#1B2B6B] hover:bg-slate-100 rounded-lg transition-colors"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            {/* Search — desktop only */}
            <div className="relative hidden md:block">
              <input
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
                placeholder="البحث في لوحة التحكم..."
                className="bg-[#F2F3F6] border-0 rounded-full pr-10 pl-4 py-2 text-sm text-[#1B2B6B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C8973B]/20 focus:bg-white w-60 transition-all"
                dir="rtl"
              />
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>
          </div>

          {/* Right: Page label + actions + user */}
          <div className="flex items-center gap-4">
            {/* Current page label — mobile */}
            <div className="flex items-center gap-2 md:hidden">
              <Shield className="w-4 h-4 text-[#C8973B]" />
              <span className="text-sm font-bold text-[#1B2B6B]">{currentLabel}</span>
            </div>

            {/* Action buttons */}
            <div className="hidden sm:flex items-center gap-1">
              <button className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all text-[#1B2B6B] relative">
                <Bell className="w-4 h-4" />
                {unreadMessages > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
                )}
              </button>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all text-[#1B2B6B]">
                <Sun className="w-4 h-4" />
              </button>
              <button className="w-9 h-9 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all text-[#1B2B6B]">
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>

            {/* Divider */}
            <div className="hidden sm:block h-7 w-px bg-slate-200" />

            {/* User profile */}
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-[#1B2B6B] leading-tight">المدير العام</p>
                <p className="text-[10px] text-slate-400 leading-tight">admin@ertikaz.org.sa</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#1B2B6B] flex items-center justify-center text-white text-xs font-black group-hover:bg-[#C8973B] transition-colors">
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
export function AdminPageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <h2 className="text-3xl font-black text-[#1B2B6B] mb-1">{title}</h2>
      {subtitle && <p className="text-slate-400 text-sm">{subtitle}</p>}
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
    <section className={cn("bg-white rounded-2xl p-7 shadow-[0_2px_24px_rgba(27,43,107,0.06)]", className)}>
      {title && (
        <div className="flex items-center gap-2.5 mb-6">
          {icon && <span className="text-[#C8973B]">{icon}</span>}
          <h3 className="text-lg font-black text-[#1B2B6B]">{title}</h3>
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
  "w-full bg-[#F2F3F6] border-0 rounded-xl px-4 py-3 text-sm text-[#1B2B6B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C8973B]/20 focus:bg-white transition-all";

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
    <div className="flex items-center gap-1 mb-8 bg-[#F2F3F6] p-1.5 rounded-xl w-fit flex-wrap">
      {tabs.map(t => (
        <button
          key={t.value}
          onClick={() => onChange(t.value)}
          className={cn(
            "px-5 py-2.5 rounded-lg text-sm font-bold transition-all",
            active === t.value
              ? "bg-white shadow-sm text-[#C8973B]"
              : "text-slate-500 hover:text-[#1B2B6B]"
          )}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
