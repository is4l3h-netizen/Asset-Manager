import { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Briefcase, FileText, FolderOpen,
  Mail, Users, Settings, ChevronLeft,
  Shield, ExternalLink, Menu, X, LogOut,
  HeartHandshake, HandCoins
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
    ],
  },
  {
    label: "التشغيل",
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

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="w-9 h-9 shrink-0">
          <img src="/logo-nobg.png" alt="" className="w-full h-full object-contain" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-white font-bold text-sm">لوحة تحكم ارتكاز</span>
          <span className="text-white/40 text-[10px]">نظام إدارة المحتوى</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {NAV_GROUPS.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest px-3 mb-2">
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
                      "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 text-right",
                      isActive
                        ? "bg-white/[0.12] text-white"
                        : "text-white/55 hover:text-white hover:bg-white/[0.06]"
                    )}
                  >
                    <item.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-[hsl(37_66%_60%)]" : "text-white/40")} />
                    <span className="flex-1">{item.label}</span>
                    {badge > 0 && (
                      <Badge className="h-5 min-w-5 px-1.5 text-[10px] bg-red-500 text-white border-0">
                        {badge}
                      </Badge>
                    )}
                    {isActive && (
                      <div className="w-1 h-4 rounded-full bg-[hsl(37_66%_55%)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Actions */}
      <div className="px-3 py-4 border-t border-white/10 space-y-1">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] text-sm transition-all"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span>عرض الموقع العام</span>
        </a>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-red-500/10 text-sm transition-all text-right"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[hsl(220_20%_97%)] flex" dir="rtl">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-[hsl(228_57%_17%)] fixed right-0 top-0 bottom-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 bg-[hsl(228_57%_17%)] h-full mr-0 ml-auto z-50 shadow-2xl">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 left-4 text-white/40 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:mr-60 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-white border-b border-gray-100 shadow-sm h-14 flex items-center justify-between px-5">
          <button
            className="lg:hidden p-2 text-gray-500 hover:text-gray-800"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-sm font-semibold text-[hsl(228_57%_22%)]">
            <Shield className="w-4 h-4 text-[hsl(37_66%_47%)]" />
            <span>
              {NAV_GROUPS.flatMap(g => g.items).find(i => i.value === activeTab)?.label || "لوحة التحكم"}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-gray-400">
            <span>ارتكاز CMS</span>
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
            <span>متصل</span>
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
