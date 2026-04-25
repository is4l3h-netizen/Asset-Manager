import { useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FileText, Download, CheckCircle2, ChevronDown, ChevronUp,
  FolderOpen, CalendarDays, FileSearch
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { useBreadcrumbs } from "@/hooks/useBreadcrumbs";

const API_BASE = import.meta.env.BASE_URL + "api";

function normalizeFileUrl(url: string): string {
  if (!url) return url;
  // Fix legacy double-path patterns (e.g. /storage/public-objects/objects/ or /storage/objects/objects/)
  url = url.replace(/\/storage\/public-objects\/+objects\//, "/storage/objects/");
  url = url.replace(/\/storage\/objects\/+objects\//, "/storage/objects/");
  // Ensure URL starts with correct BASE_URL prefix
  if (url.startsWith("/api/storage/")) {
    url = import.meta.env.BASE_URL + url.replace(/^\//, "");
  }
  return url;
}

interface GovernanceFile {
  id: number;
  sectionId: number;
  title: string;
  fileUrl: string;
  fileType: string;
  sortOrder: number;
}

interface GovernanceSection {
  id: number;
  year: number;
  name: string;
  description?: string;
  sortOrder: number;
  files: GovernanceFile[];
}

function useSections() {
  return useQuery<GovernanceSection[]>({
    queryKey: ["governance-sections"],
    queryFn: async () => {
      const r = await fetch(`${API_BASE}/governance/sections`);
      return r.json();
    },
  });
}

const FILE_ICON: Record<string, string> = {
  pdf: "📄",
  doc: "📝",
  docx: "📝",
  xls: "📊",
  xlsx: "📊",
  ppt: "📋",
  pptx: "📋",
  jpg: "🖼",
  jpeg: "🖼",
  png: "🖼",
};

export default function Governance() {
  const { data: sections = [], isLoading } = useSections();
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set());

  useDocumentMeta({
    title: "الحوكمة والشفافية",
    description:
      "وثائق الحوكمة، التقارير السنوية، اللوائح والسياسات في جمعية ارتكاز — التزام كامل بالشفافية والمساءلة المؤسسية.",
    image: "/images/og-governance.jpg",
    path: "/governance",
  });

  useBreadcrumbs([
    { name: "الرئيسية", path: "/" },
    { name: "الحوكمة والشفافية", path: "/governance" },
  ]);

  const years = [...new Set(sections.map(s => s.year))].sort((a, b) => b - a);
  const activeYear = selectedYear ?? years[0] ?? null;
  const yearSections = sections.filter(s => s.year === activeYear);

  const toggleSection = (id: number) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const totalFiles = yearSections.reduce((n, s) => n + s.files.length, 0);

  return (
    <div className="min-h-screen bg-white">

      {/* Page Header */}
      <div className="bg-[hsl(228_57%_18%)] relative overflow-hidden">
        <div className="absolute inset-0 gov-pattern opacity-20 pointer-events-none" />
        <div className="container mx-auto px-6 py-16 relative z-10">
          <p className="text-[hsl(37_66%_60%)] text-xs font-bold tracking-widest uppercase mb-3">الشفافية</p>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">الحوكمة والشفافية</h1>
          <p className="text-white/55 max-w-xl text-sm leading-relaxed">
            نلتزم بأعلى معايير الحوكمة والشفافية في جميع أعمالنا، التزاماً بمتطلبات المركز الوطني لتنمية القطاع غير الربحي.
          </p>
          <div className="inline-flex items-center gap-2 mt-5 bg-white/[0.07] border border-white/[0.12] text-white/70 text-xs px-4 py-2 rounded-full">
            <CheckCircle2 className="w-4 h-4 text-[hsl(37_66%_60%)]" />
            مسجلة ومصرحة من المركز الوطني لتنمية القطاع غير الربحي
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        {isLoading ? (
          <div className="space-y-6">
            <div className="flex gap-2">
              {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-10 w-20 rounded-xl" />)}
            </div>
            <div className="space-y-4">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="rounded-xl border border-[hsl(220_18%_92%)] p-5">
                  <Skeleton className="h-6 w-48 mb-2" />
                  <Skeleton className="h-4 w-64" />
                </div>
              ))}
            </div>
          </div>
        ) : sections.length === 0 ? (
          <div className="text-center py-24 bg-[hsl(220_20%_97%)] rounded-xl border border-dashed border-[hsl(220_18%_88%)]">
            <FileSearch className="w-14 h-14 text-[hsl(220_10%_75%)] mx-auto mb-4" />
            <p className="text-[hsl(220_10%_50%)] font-medium">لا توجد وثائق حوكمة متاحة حالياً</p>
            <p className="text-sm text-[hsl(220_10%_65%)] mt-1">يمكن إضافة الوثائق من لوحة التحكم</p>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">

            {/* ─── Sidebar: Years ─── */}
            <aside className="lg:w-52 shrink-0">
              <p className="text-xs font-bold text-[hsl(220_10%_55%)] tracking-widest uppercase mb-3 flex items-center gap-2">
                <CalendarDays className="w-4 h-4" /> السنوات
              </p>
              <div className="flex lg:flex-col gap-2 overflow-x-auto pb-1 lg:pb-0">
                {years.map(year => (
                  <button
                    key={year}
                    onClick={() => { setSelectedYear(year); setExpandedSections(new Set()); }}
                    className={`px-4 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap text-right transition-all ${
                      activeYear === year
                        ? "bg-[hsl(228_57%_18%)] text-white shadow-md"
                        : "bg-[hsl(220_20%_96%)] text-[hsl(228_40%_30%)] hover:bg-[hsl(220_20%_91%)]"
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </aside>

            {/* ─── Main: Sections + Files ─── */}
            <div className="flex-1 min-w-0">
              {/* Year summary bar */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[hsl(220_18%_91%)]">
                <div>
                  <h2 className="text-2xl font-black text-[hsl(228_57%_18%)]">وثائق سنة {activeYear}</h2>
                  <p className="text-sm text-[hsl(220_10%_55%)] mt-0.5">
                    {yearSections.length} قسم · {totalFiles} ملف
                  </p>
                </div>
                {yearSections.length > 0 && (
                  <button
                    className="text-xs text-[hsl(228_57%_22%)] font-semibold hover:text-[hsl(37_66%_45%)] transition-colors"
                    onClick={() => {
                      const allExpanded = yearSections.every(s => expandedSections.has(s.id));
                      setExpandedSections(allExpanded ? new Set() : new Set(yearSections.map(s => s.id)));
                    }}
                  >
                    {yearSections.every(s => expandedSections.has(s.id)) ? "طي الكل" : "فتح الكل"}
                  </button>
                )}
              </div>

              {yearSections.length === 0 ? (
                <div className="text-center py-16 bg-[hsl(220_20%_97%)] rounded-xl border border-dashed border-[hsl(220_18%_88%)]">
                  <FolderOpen className="w-12 h-12 text-[hsl(220_10%_75%)] mx-auto mb-3" />
                  <p className="text-[hsl(220_10%_55%)] font-medium">لا توجد أقسام لهذه السنة</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {yearSections.map(section => {
                    const isOpen = expandedSections.has(section.id);
                    return (
                      <div
                        key={section.id}
                        className={`rounded-xl border transition-all ${
                          isOpen
                            ? "border-[hsl(228_57%_22%/0.25)] shadow-sm"
                            : "border-[hsl(220_18%_92%)] hover:border-[hsl(228_57%_22%/0.2)] hover:shadow-sm"
                        } bg-white overflow-hidden`}
                      >
                        {/* Section Header */}
                        <button
                          className="w-full flex items-center gap-4 px-5 py-4 text-right"
                          onClick={() => toggleSection(section.id)}
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isOpen ? "bg-[hsl(228_57%_18%)]" : "bg-[hsl(228_57%_22%/0.07)]"
                          }`}>
                            <FolderOpen className={`w-5 h-5 ${isOpen ? "text-white" : "text-[hsl(228_57%_22%)]"}`} />
                          </div>
                          <div className="flex-1 min-w-0 text-right">
                            <div className="font-bold text-[hsl(228_57%_18%)] text-base truncate">{section.name}</div>
                            {section.description && (
                              <div className="text-xs text-[hsl(220_10%_55%)] mt-0.5 truncate">{section.description}</div>
                            )}
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-xs font-semibold bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] px-2.5 py-0.5 rounded-full">
                              {section.files.length} ملف
                            </span>
                            {isOpen
                              ? <ChevronUp className="w-4 h-4 text-[hsl(228_57%_22%)]" />
                              : <ChevronDown className="w-4 h-4 text-[hsl(220_10%_60%)]" />}
                          </div>
                        </button>

                        {/* Files List */}
                        {isOpen && (
                          <div className="border-t border-[hsl(220_18%_92%)] bg-[hsl(220_20%_98%)] px-5 py-3">
                            {section.files.length === 0 ? (
                              <p className="text-sm text-[hsl(220_10%_60%)] text-center py-4">
                                لا توجد ملفات في هذا القسم
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {section.files.map((file, idx) => (
                                  <div
                                    key={file.id}
                                    className="flex items-center gap-3 p-3 bg-white rounded-lg border border-[hsl(220_18%_92%)] hover:border-[hsl(228_57%_22%/0.2)] hover:shadow-sm transition-all group"
                                  >
                                    {/* File type icon */}
                                    <div className="w-9 h-9 rounded-lg bg-[hsl(228_57%_22%/0.07)] flex items-center justify-center text-lg shrink-0">
                                      {FILE_ICON[file.fileType?.toLowerCase()] || "📄"}
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                      <div className="text-sm font-semibold text-[hsl(228_57%_18%)] truncate">
                                        {file.title}
                                      </div>
                                      <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-[10px] font-bold uppercase text-[hsl(220_10%_55%)] bg-[hsl(220_18%_93%)] px-1.5 py-0.5 rounded">
                                          {file.fileType || "ملف"}
                                        </span>
                                        <span className="text-[10px] text-[hsl(220_10%_65%)]">
                                          ملف {idx + 1} من {section.files.length}
                                        </span>
                                      </div>
                                    </div>

                                    {/* Download */}
                                    <a
                                      href={normalizeFileUrl(file.fileUrl)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      download
                                      className="shrink-0 inline-flex items-center gap-2 bg-[hsl(228_57%_18%)] group-hover:bg-[hsl(37_66%_47%)] text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
                                      onClick={e => e.stopPropagation()}
                                    >
                                      <Download className="w-3.5 h-3.5" />
                                      تحميل
                                    </a>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
