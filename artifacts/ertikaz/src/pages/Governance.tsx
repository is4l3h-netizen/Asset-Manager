import { useState } from "react";
import { useListGovernanceDocuments, ListGovernanceDocumentsType } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-16 text-center max-w-3xl mx-auto">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-4xl font-bold mb-4 text-foreground">الحوكمة والشفافية</h1>
        <p className="text-xl text-muted-foreground mb-8">
          نلتزم في جمعية ارتكاز بأعلى معايير الحوكمة والشفافية في جميع أعمالنا ومبادراتنا، التزاماً بمتطلبات المركز الوطني لتنمية القطاع غير الربحي.
        </p>
        <div className="inline-flex items-center gap-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-4 py-2 rounded-full font-medium">
          <CheckCircle2 className="w-5 h-5" />
          <span>مسجلة ومصرحة من المركز الوطني لتنمية القطاع غير الربحي</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap justify-center gap-3 mb-12">
        <Button 
          variant={selectedType === "all" ? "default" : "outline"} 
          onClick={() => setSelectedType("all")}
          className="rounded-full"
        >
          الكل
        </Button>
        {(Object.keys(typeLabels) as ListGovernanceDocumentsType[]).map(type => (
          <Button 
            key={type}
            variant={selectedType === type ? "default" : "outline"} 
            onClick={() => setSelectedType(type)}
            className="rounded-full"
          >
            {typeLabels[type]}
          </Button>
        ))}
      </div>

      {/* Documents List */}
      <div className="max-w-4xl mx-auto">
        {isLoading ? (
          <div className="space-y-4">
            {Array(5).fill(0).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6 flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-1/4" />
                  </div>
                  <Skeleton className="h-10 w-24" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : documents.length === 0 ? (
          <div className="text-center py-16 bg-muted/30 rounded-xl border border-dashed border-border">
            <FileText className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-xl text-muted-foreground">لا توجد مستندات تطابق الفلتر المحدد</p>
          </div>
        ) : (
          <div className="space-y-4">
            {documents.map(doc => (
              <Card key={doc.id} className="hover-elevate transition-all group overflow-hidden border-border">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-transparent group-hover:bg-primary transition-colors"></div>
                <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-foreground mb-1 group-hover:text-primary transition-colors">{doc.title}</h3>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                      <span className="bg-muted px-2 py-0.5 rounded text-xs font-medium">
                        {typeLabels[doc.type as ListGovernanceDocumentsType] || doc.type}
                      </span>
                      <span>تحديث: {format(new Date(doc.updatedAt), 'MMMM yyyy', { locale: arSA })}</span>
                      {doc.year && <span>سنة التقرير: {doc.year}</span>}
                    </div>
                    {doc.description && (
                      <p className="text-sm mt-2 text-muted-foreground line-clamp-2">{doc.description}</p>
                    )}
                  </div>
                  <Button variant="outline" className="w-full sm:w-auto mt-4 sm:mt-0 gap-2 shrink-0 group-hover:border-primary group-hover:text-primary" asChild>
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="w-4 h-4" /> تحميل
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
