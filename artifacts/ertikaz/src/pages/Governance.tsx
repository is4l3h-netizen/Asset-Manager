import { useState } from "react";
import { useListGovernanceDocuments, ListGovernanceDocumentsType } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Download, ShieldCheck, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";
import { arSA } from "date-fns/locale";

const typeLabels: Record<ListGovernanceDocumentsType, string> = {
  policy: "السياسات واللوائح",
  financial: "التقارير المالية",
  annual_report: "التقارير السنوية",
  disclosure: "نماذج الإفصاح",
  bylaw: "النظام الأساسي",
};

export default function Governance() {
  const [selectedType, setSelectedType] = useState<ListGovernanceDocumentsType | "all">("all");
  
  const { data: documentsRaw, isLoading } = useListGovernanceDocuments({
    type: selectedType === "all" ? undefined : selectedType,
  });
  const documents = Array.isArray(documentsRaw) ? documentsRaw : [];

  const typeIcons: Partial<Record<ListGovernanceDocumentsType, string>> = {
    financial: "💰",
    annual_report: "📊",
    policy: "📋",
    disclosure: "🔍",
    bylaw: "⚖️",
  };

  return (
    <div>
      {/* Page Header */}
      <div className="bg-[hsl(228_57%_18%)] gov-pattern">
        <div className="container mx-auto px-6 py-14">
          <p className="text-[hsl(37_66%_60%)] text-sm font-bold tracking-widest uppercase mb-3">الشفافية</p>
          <h1 className="text-3xl md:text-4xl font-black text-white mb-3">الحوكمة والشفافية</h1>
          <p className="text-white/60 max-w-xl">
            نلتزم بأعلى معايير الحوكمة والشفافية في جميع أعمالنا، التزاماً بمتطلبات المركز الوطني لتنمية القطاع غير الربحي.
          </p>
          <div className="inline-flex items-center gap-2 mt-5 bg-white/[0.07] border border-white/[0.12] text-white/80 text-xs px-4 py-2 rounded-full">
            <CheckCircle2 className="w-4 h-4 text-[hsl(37_66%_60%)]" />
            مسجلة ومصرحة من المركز الوطني لتنمية القطاع غير الربحي
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">
        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-10">
          <button
            onClick={() => setSelectedType("all")}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all border ${
              selectedType === "all"
                ? "bg-[hsl(228_57%_22%)] text-white border-transparent shadow-sm"
                : "bg-white text-[hsl(228_40%_30%)] border-[hsl(220_18%_88%)] hover:border-[hsl(228_57%_22%)]"
            }`}
          >
            الكل
          </button>
          {(Object.keys(typeLabels) as ListGovernanceDocumentsType[]).map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all border ${
                selectedType === type
                  ? "bg-[hsl(228_57%_22%)] text-white border-transparent shadow-sm"
                  : "bg-white text-[hsl(228_40%_30%)] border-[hsl(220_18%_88%)] hover:border-[hsl(228_57%_22%)]"
              }`}
            >
              {typeLabels[type]}
            </button>
          ))}
        </div>

        {/* Documents List */}
        <div className="max-w-4xl mx-auto">
          {isLoading ? (
            <div className="space-y-4">
              {Array(5).fill(0).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-[hsl(220_18%_91%)] p-6 flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-lg shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                  <Skeleton className="h-10 w-24 shrink-0" />
                </div>
              ))}
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-16 bg-[hsl(220_20%_97%)] rounded-xl border border-dashed border-[hsl(220_18%_88%)]">
              <FileText className="w-14 h-14 text-[hsl(220_10%_78%)] mx-auto mb-4" />
              <p className="text-[hsl(220_10%_55%)]">لا توجد مستندات تطابق الفلتر المحدد</p>
            </div>
          ) : (
            <div className="space-y-3">
              {documents.map(doc => (
                <div
                  key={doc.id}
                  className="gov-card bg-white rounded-xl border border-[hsl(220_18%_91%)] p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 group"
                >
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-[hsl(228_57%_22%/0.07)] flex items-center justify-center text-xl shrink-0">
                    {typeIcons[doc.type as ListGovernanceDocumentsType] || "📄"}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-[hsl(228_57%_18%)] mb-1 group-hover:text-[hsl(37_66%_45%)] transition-colors">
                      {doc.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[hsl(220_10%_55%)]">
                      <span className="bg-[hsl(228_57%_22%/0.07)] text-[hsl(228_57%_22%)] font-semibold px-2.5 py-0.5 rounded-full">
                        {typeLabels[doc.type as ListGovernanceDocumentsType] || doc.type}
                      </span>
                      <span>تحديث: {format(new Date(doc.updatedAt), 'MMMM yyyy', { locale: arSA })}</span>
                      {doc.year && <span>سنة: {doc.year}</span>}
                    </div>
                    {doc.description && (
                      <p className="text-sm mt-2 text-[hsl(220_10%_55%)] line-clamp-1">{doc.description}</p>
                    )}
                  </div>

                  {/* Download */}
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-2 bg-[hsl(228_57%_22%)] hover:bg-[hsl(228_57%_18%)] text-white text-sm font-bold px-5 py-2.5 rounded-lg transition-colors mt-2 sm:mt-0"
                  >
                    <Download className="w-4 h-4" />
                    تحميل
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
