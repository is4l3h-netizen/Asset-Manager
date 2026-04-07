import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  FolderOpen, Plus, Trash2, Edit2, FileText, ChevronDown, ChevronUp,
  Upload, Check, X, Loader2, Pencil, FilePlus, Sparkles, Copy, CheckCheck,
  ChevronRight, RotateCcw, FileDown
} from "lucide-react";

interface DocType { key: string; title: string; }

const DOC_TYPES: DocType[] = [
  { key: "governance_charter", title: "ميثاق الحوكمة المؤسسية" },
  { key: "board_regulations", title: "لائحة مجلس الإدارة" },
  { key: "risk_management_policy", title: "سياسة إدارة المخاطر المؤسسية" },
  { key: "transparency_policy", title: "سياسة الشفافية والإفصاح" },
  { key: "conflict_of_interest", title: "سياسة تعارض المصالح" },
  { key: "fundraising_policy", title: "سياسة جمع التبرعات" },
  { key: "committees_regulations", title: "لائحة اللجان الفرعية" },
  { key: "internal_control", title: "سياسة الرقابة الداخلية" },
  { key: "volunteers_charter", title: "ميثاق المتطوعين ولائحة التطوع" },
  { key: "annual_report_template", title: "قالب التقرير السنوي للحوكمة" },
  { key: "business_continuity", title: "خطة الاستمرارية المؤسسية" },
  { key: "crisis_emergency_plan", title: "خطة الطوارئ والأزمات المؤسسية" },
];

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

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

interface UploadItem {
  file: File;
  title: string;
  status: "pending" | "uploading" | "done" | "error";
  progress: number;
  fileUrl?: string;
  fileType?: string;
}

async function fetchSections(): Promise<GovernanceSection[]> {
  const r = await fetch(`${API_BASE}/governance/sections`);
  return r.json();
}

export default function AdminGovernance() {
  const { toast } = useToast();
  const [sections, setSections] = useState<GovernanceSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Section dialog
  const [showSectionDialog, setShowSectionDialog] = useState(false);
  const [editSection, setEditSection] = useState<GovernanceSection | null>(null);
  const [sectionForm, setSectionForm] = useState({ year: new Date().getFullYear(), name: "", description: "" });
  const [savingSection, setSavingSection] = useState(false);

  // Bulk file upload dialog
  const [showFileDialog, setShowFileDialog] = useState(false);
  const [fileSectionId, setFileSectionId] = useState<number | null>(null);
  const [uploadItems, setUploadItems] = useState<UploadItem[]>([]);
  const [savingFiles, setSavingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Inline rename
  const [renamingFileId, setRenamingFileId] = useState<number | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renamingSaving, setRenamingSaving] = useState(false);

  // Add-mode menu
  const [addMenuOpen, setAddMenuOpen] = useState(false);

  // AI document generator
  const [aiOpen, setAiOpen] = useState(false);
  const [aiDocType, setAiDocType] = useState(DOC_TYPES[0].key);
  const [aiContext, setAiContext] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiOutput, setAiOutput] = useState("");
  const [aiCopied, setAiCopied] = useState(false);
  const aiOutputRef = useRef<HTMLTextAreaElement>(null);

  // Letterhead / كليشة
  const [letterheadOpen, setLetterheadOpen] = useState(false);
  const [lh, setLh] = useState({
    orgName: "",
    tagline: "",
    regNumber: "",
    licenseNumber: "",
    phone: "",
    email: "",
    address: "",
    website: "",
    city: "الرياض",
    country: "المملكة العربية السعودية",
  });
  const updateLh = (k: keyof typeof lh, v: string) => setLh(prev => ({ ...prev, [k]: v }));

  const load = async () => {
    setLoading(true);
    const data = await fetchSections();
    setSections(data);
    setLoading(false);
  };

  // Pre-populate letterhead from site settings
  useEffect(() => {
    fetch(`${API_BASE}/settings`)
      .then(r => r.json())
      .then((settings: Record<string, string>) => {
        setLh(prev => ({
          ...prev,
          orgName: settings["org_name"] || prev.orgName,
          tagline: settings["site_tagline"] || prev.tagline,
          regNumber: settings["registration_number"] || prev.regNumber,
          licenseNumber: settings["donation_license_number"] || prev.licenseNumber,
          phone: settings["contact_phone"] || prev.phone,
          email: settings["contact_email"] || prev.email,
          address: settings["contact_address"] || prev.address,
          website: settings["site_url"] || prev.website,
        }));
      })
      .catch(() => {});
  }, []);

  useEffect(() => { load(); }, []);

  // ─── Section CRUD ───────────────────────────────────────────────

  const openCreateSection = () => {
    setEditSection(null);
    setSectionForm({ year: new Date().getFullYear(), name: "", description: "" });
    setShowSectionDialog(true);
  };

  const openEditSection = (s: GovernanceSection) => {
    setEditSection(s);
    setSectionForm({ year: s.year, name: s.name, description: s.description || "" });
    setShowSectionDialog(true);
  };

  const saveSection = async () => {
    setSavingSection(true);
    try {
      if (editSection) {
        await fetch(`${API_BASE}/governance/sections/${editSection.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
          body: JSON.stringify(sectionForm),
        });
        toast({ title: "تم تحديث القسم" });
      } else {
        await fetch(`${API_BASE}/governance/sections`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
          body: JSON.stringify(sectionForm),
        });
        toast({ title: "تم إنشاء القسم" });
      }
      setShowSectionDialog(false);
      load();
    } catch {
      toast({ title: "حدث خطأ", variant: "destructive" });
    } finally {
      setSavingSection(false);
    }
  };

  const deleteSection = async (id: number) => {
    if (!confirm("هل تريد حذف هذا القسم وجميع ملفاته؟")) return;
    await fetch(`${API_BASE}/governance/sections/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${ADMIN_TOKEN}` },
    });
    setSections(prev => prev.filter(s => s.id !== id));
    toast({ title: "تم حذف القسم" });
  };

  // ─── Bulk File Upload ────────────────────────────────────────────

  const openAddFiles = (sectionId: number) => {
    setFileSectionId(sectionId);
    setUploadItems([]);
    setShowFileDialog(true);
  };

  const handleFilesSelected = (files: FileList | null) => {
    if (!files) return;
    const newItems: UploadItem[] = Array.from(files).map(file => ({
      file,
      title: file.name.replace(/\.[^.]+$/, ""),
      status: "pending",
      progress: 0,
    }));
    setUploadItems(prev => [...prev, ...newItems]);
  };

  const uploadSingleItem = async (idx: number): Promise<UploadItem> => {
    setUploadItems(prev =>
      prev.map((it, i) => i === idx ? { ...it, status: "uploading", progress: 10 } : it)
    );
    const item = uploadItems[idx];
    try {
      const resp = await fetch(`${API_BASE}/storage/uploads/request-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
        body: JSON.stringify({ name: item.file.name, size: item.file.size, contentType: item.file.type, isPublic: true }),
      });
      const { uploadURL, objectPath } = await resp.json();

      await fetch(uploadURL, { method: "PUT", headers: { "Content-Type": item.file.type }, body: item.file });

      const cleanPath = objectPath.replace(/^\/objects\//, "");
      const fileUrl = `${API_BASE}/storage/objects/${cleanPath}`;
      const ext = item.file.name.split(".").pop()?.toLowerCase() || "pdf";

      const updated: UploadItem = { ...item, status: "done", progress: 100, fileUrl, fileType: ext };
      setUploadItems(prev => prev.map((it, i) => i === idx ? updated : it));
      return updated;
    } catch {
      setUploadItems(prev =>
        prev.map((it, i) => i === idx ? { ...it, status: "error", progress: 0 } : it)
      );
      throw new Error("upload failed");
    }
  };

  const uploadAllAndSave = async () => {
    if (!fileSectionId) return;
    setSavingFiles(true);
    try {
      const results: UploadItem[] = [];
      for (let i = 0; i < uploadItems.length; i++) {
        if (uploadItems[i].status === "done" && uploadItems[i].fileUrl) {
          results.push(uploadItems[i]);
        } else {
          try {
            const res = await uploadSingleItem(i);
            results.push(res);
          } catch {
            /* continue with others */
          }
        }
      }

      const files = results
        .filter(r => r.fileUrl)
        .map((r, idx) => ({
          title: r.title,
          fileUrl: r.fileUrl!,
          fileType: r.fileType || "pdf",
          sortOrder: idx,
        }));

      if (files.length === 0) {
        toast({ title: "لم ترفع أي ملف بنجاح", variant: "destructive" });
        return;
      }

      await fetch(`${API_BASE}/governance/sections/${fileSectionId}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
        body: JSON.stringify({ files }),
      });

      toast({ title: `تم رفع وحفظ ${files.length} ملف` });
      setShowFileDialog(false);
      setExpandedId(fileSectionId);
      load();
    } catch {
      toast({ title: "حدث خطأ", variant: "destructive" });
    } finally {
      setSavingFiles(false);
    }
  };

  const removeUploadItem = (idx: number) => {
    setUploadItems(prev => prev.filter((_, i) => i !== idx));
  };

  const updateItemTitle = (idx: number, title: string) => {
    setUploadItems(prev => prev.map((it, i) => i === idx ? { ...it, title } : it));
  };

  // ─── Inline File Rename ──────────────────────────────────────────

  const startRename = (file: GovernanceFile) => {
    setRenamingFileId(file.id);
    setRenameValue(file.title);
  };

  const saveRename = async (sectionId: number, fileId: number) => {
    if (!renameValue.trim()) return;
    setRenamingSaving(true);
    try {
      await fetch(`${API_BASE}/governance/sections/${sectionId}/files/${fileId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
        body: JSON.stringify({ title: renameValue.trim() }),
      });
      setSections(prev => prev.map(s =>
        s.id === sectionId
          ? { ...s, files: s.files.map(f => f.id === fileId ? { ...f, title: renameValue.trim() } : f) }
          : s
      ));
      setRenamingFileId(null);
    } catch {
      toast({ title: "فشل التعديل", variant: "destructive" });
    } finally {
      setRenamingSaving(false);
    }
  };

  const deleteFile = async (sectionId: number, fileId: number) => {
    if (!confirm("هل تريد حذف هذا الملف؟")) return;
    await fetch(`${API_BASE}/governance/sections/${sectionId}/files/${fileId}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${ADMIN_TOKEN}` },
    });
    setSections(prev => prev.map(s =>
      s.id === sectionId ? { ...s, files: s.files.filter(f => f.id !== fileId) } : s
    ));
    toast({ title: "تم حذف الملف" });
  };

  const generateDoc = async () => {
    if (!aiDocType) return;
    setAiGenerating(true);
    setAiOutput("");
    try {
      const res = await fetch(`${API_BASE}/governance/ai-generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${ADMIN_TOKEN}`,
        },
        body: JSON.stringify({
          docType: aiDocType,
          extraContext: [
            lh.orgName && `اسم الجمعية: ${lh.orgName}`,
            lh.tagline && `الشعار الفرعي: ${lh.tagline}`,
            lh.regNumber && `رقم التسجيل: ${lh.regNumber}`,
            lh.licenseNumber && `رقم ترخيص جمع التبرعات: ${lh.licenseNumber}`,
            lh.phone && `الهاتف: ${lh.phone}`,
            lh.email && `البريد الإلكتروني: ${lh.email}`,
            lh.address && `العنوان: ${lh.address}`,
            lh.city && `المدينة: ${lh.city}`,
            lh.website && `الموقع الإلكتروني: ${lh.website}`,
            aiContext && `ملاحظات إضافية: ${aiContext}`,
          ].filter(Boolean).join("\n"),
        }),
      });
      if (!res.body) throw new Error("No stream");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const data = JSON.parse(line.slice(6));
            if (data.content) setAiOutput(prev => prev + data.content);
            if (data.done) break;
            if (data.error) { toast({ title: data.error, variant: "destructive" }); break; }
          } catch {}
        }
      }
    } catch {
      toast({ title: "فشل التوليد — تحقق من الاتصال", variant: "destructive" });
    } finally {
      setAiGenerating(false);
    }
  };

  const copyOutput = async () => {
    if (!aiOutput) return;
    await navigator.clipboard.writeText(aiOutput);
    setAiCopied(true);
    setTimeout(() => setAiCopied(false), 2500);
  };

  const buildLetterheadHTML = (forWord = false) => {
    const fontImport = forWord ? "" : `@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');`;
    const fontFamily = forWord ? "Arial, sans-serif" : "'Cairo', Arial, sans-serif";
    return `
      <style>
        ${fontImport}
        .lh-wrap { border-bottom: 3px solid #C8973B; padding-bottom: 12pt; margin-bottom: 16pt; direction: rtl; }
        .lh-top { display: flex; justify-content: space-between; align-items: flex-start; }
        .lh-name { font-family: ${fontFamily}; font-size: 15pt; font-weight: bold; color: #1B2B6B; margin: 0 0 4pt; }
        .lh-tag { font-family: ${fontFamily}; font-size: 9pt; color: #888; margin: 0 0 6pt; }
        .lh-meta { font-family: ${fontFamily}; font-size: 8.5pt; color: #555; line-height: 1.8; }
        .lh-badge { background: #1B2B6B; color: #ffdeaa; padding: 3pt 8pt; font-family: ${fontFamily}; font-size: 8pt; font-weight: bold; display: inline-block; margin-top: 6pt; }
        .lh-divider { height: 2px; background: linear-gradient(to left, #1B2B6B, #C8973B); margin: 8pt 0; }
        .lh-reg { font-family: ${fontFamily}; font-size: 8pt; color: #1B2B6B; font-weight: bold; margin-top: 4pt; }
      </style>
      <div class="lh-wrap">
        <div class="lh-top">
          <div>
            ${lh.orgName ? `<p class="lh-name">${lh.orgName}</p>` : ""}
            ${lh.tagline ? `<p class="lh-tag">${lh.tagline}</p>` : ""}
            ${lh.regNumber ? `<p class="lh-reg">رقم التسجيل: ${lh.regNumber}</p>` : ""}
            ${lh.licenseNumber ? `<p class="lh-reg">ترخيص جمع التبرعات: ${lh.licenseNumber}</p>` : ""}
          </div>
          <div style="text-align:left;">
            <p class="lh-meta">
              ${lh.phone ? `📞 ${lh.phone}<br/>` : ""}
              ${lh.email ? `✉ ${lh.email}<br/>` : ""}
              ${lh.website ? `🌐 ${lh.website}<br/>` : ""}
              ${lh.address ? `📍 ${lh.address}` : ""}
              ${lh.city ? ` — ${lh.city}` : ""}
              ${lh.country ? ` — ${lh.country}` : ""}
            </p>
          </div>
        </div>
        <div class="lh-divider"></div>
      </div>`;
  };

  const downloadDocx = () => {
    if (!aiOutput) return;
    const title = DOC_TYPES.find(d => d.key === aiDocType)?.title || "وثيقة";
    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8"/>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; direction: rtl; font-size: 12pt; margin: 2cm; line-height: 1.8; color: #1a1a1a; }
          h1 { font-size: 15pt; color: #1B2B6B; text-align: center; margin: 16pt 0; }
          pre { white-space: pre-wrap; font-family: Arial; direction: rtl; font-size: 11pt; line-height: 1.9; }
        </style>
        <!--[if gte mso 9]>
        <xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom>
        <w:DoNotOptimizeForBrowser/></w:WordDocument></xml>
        <![endif]-->
      </head>
      <body>
        ${buildLetterheadHTML(true)}
        <h1>${title}</h1>
        <pre>${aiOutput.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
      </body></html>`;
    const blob = new Blob(["\ufeff", htmlContent], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadPdf = () => {
    if (!aiOutput) return;
    const title = DOC_TYPES.find(d => d.key === aiDocType)?.title || "وثيقة";
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`<!DOCTYPE html><html><head>
      <meta charset="utf-8"/>
      <title>${title}</title>
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap');
        * { box-sizing: border-box; }
        body { font-family: 'Cairo', Arial, sans-serif; direction: rtl; margin: 2cm; line-height: 1.9; font-size: 12pt; color: #1a1a1a; }
        h1 { font-size: 15pt; color: #1B2B6B; text-align: center; margin: 14pt 0; }
        pre { white-space: pre-wrap; font-family: 'Cairo', Arial, sans-serif; direction: rtl; font-size: 11pt; line-height: 2; }
        @media print { @page { margin: 2cm; size: A4; } body { margin: 0; } }
      </style>
    </head><body>
      ${buildLetterheadHTML(false)}
      <h1>${title}</h1>
      <pre>${aiOutput.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</pre>
      <script>setTimeout(() => { window.print(); window.close(); }, 900);<\/script>
    </body></html>`);
    win.document.close();
  };

  const years = [...new Set(sections.map(s => s.year))].sort((a, b) => b - a);

  const statusIcon = (status: UploadItem["status"]) => {
    if (status === "uploading") return <Loader2 size={14} className="animate-spin text-blue-500" />;
    if (status === "done") return <Check size={14} className="text-green-500" />;
    if (status === "error") return <X size={14} className="text-red-500" />;
    return <FileText size={14} className="text-muted-foreground" />;
  };

  const selectedDocTitle = DOC_TYPES.find(d => d.key === aiDocType)?.title || "";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FolderOpen size={20} /> إدارة الحوكمة والشفافية
        </h2>
        <div className="relative">
          <Button
            size="sm"
            className="gap-1.5 bg-[#1B2B6B] hover:bg-[#1B2B6B]/90"
            onClick={() => setAddMenuOpen(v => !v)}
          >
            <Plus size={15} />
            إضافة وثيقة
            <ChevronDown size={13} className={`transition-transform ${addMenuOpen ? "rotate-180" : ""}`} />
          </Button>
          {addMenuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setAddMenuOpen(false)} />
              <div className="absolute left-0 top-full mt-1.5 w-52 bg-white border border-slate-200 shadow-lg z-20 overflow-hidden"
                style={{ borderRadius: "0.35rem" }}>
                <button
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-[#1B2B6B]/5 transition-colors text-right border-b border-slate-100"
                  onClick={() => { setAiOpen(true); setAddMenuOpen(false); }}
                >
                  <Sparkles size={15} className="text-[#C8973B] shrink-0" />
                  <div>
                    <div className="font-bold text-[#1B2B6B]">بالذكاء الاصطناعي</div>
                    <div className="text-[10px] text-slate-400 leading-tight">توليد تلقائي بالعربية</div>
                  </div>
                </button>
                <button
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-[#1B2B6B]/5 transition-colors text-right"
                  onClick={() => { openCreateSection(); setAddMenuOpen(false); }}
                >
                  <Edit2 size={15} className="text-slate-500 shrink-0" />
                  <div>
                    <div className="font-bold text-slate-700">يدوياً</div>
                    <div className="text-[10px] text-slate-400 leading-tight">إضافة قسم أو رفع ملف</div>
                  </div>
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── AI Document Generator Panel ── */}
      {aiOpen && (
        <Card className="border-[#1B2B6B]/20 overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-3 border-b border-[#1B2B6B]/10"
            style={{ background: "linear-gradient(135deg,#1B2B6B08,#C8973B08)" }}>
            <Sparkles size={16} className="text-[#C8973B]" />
            <span className="font-bold text-[#1B2B6B] text-sm">مساعد كتابة وثائق الحوكمة بالذكاء الاصطناعي</span>
            <span className="text-xs text-muted-foreground mr-auto">متوافق مع متطلبات المركز الوطني لتنمية القطاع غير الربحي</span>
          </div>
          <CardContent className="p-5 space-y-4">

            {/* ── Letterhead editor ── */}
            <div className="border border-slate-200 overflow-hidden" style={{ borderRadius: "0.25rem" }}>
              <button
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm bg-slate-50 hover:bg-slate-100 transition-colors"
                onClick={() => setLetterheadOpen(v => !v)}
              >
                <span className="flex items-center gap-2 font-bold text-slate-700">
                  <FileText size={14} className="text-[#C8973B]" />
                  كليشة المستند — بيانات الجمعية
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  {lh.orgName
                    ? <span className="text-[#1B2B6B] font-semibold">{lh.orgName}</span>
                    : "اضغط لتعديل بيانات الترويسة"
                  }
                  <ChevronDown size={13} className={`transition-transform ${letterheadOpen ? "rotate-180" : ""}`} />
                </span>
              </button>

              {letterheadOpen && (
                <div className="p-4 space-y-3 bg-white border-t border-slate-100">
                  {/* Preview strip */}
                  <div className="flex items-start justify-between gap-4 p-3 rounded border border-[#1B2B6B]/10 bg-[#faf9fe] text-right" style={{ fontFamily: "sans-serif" }}>
                    <div className="flex-1">
                      <p className="font-bold text-[#1B2B6B] text-sm">{lh.orgName || "اسم الجمعية"}</p>
                      {lh.tagline && <p className="text-[10px] text-slate-500">{lh.tagline}</p>}
                      {lh.regNumber && <p className="text-[9px] text-[#1B2B6B] font-semibold">رقم التسجيل: {lh.regNumber}</p>}
                      {lh.licenseNumber && <p className="text-[9px] text-[#1B2B6B] font-semibold">ترخيص التبرعات: {lh.licenseNumber}</p>}
                    </div>
                    <div className="text-[9px] text-slate-500 leading-relaxed text-left shrink-0">
                      {lh.phone && <div>📞 {lh.phone}</div>}
                      {lh.email && <div>✉ {lh.email}</div>}
                      {lh.city && <div>📍 {lh.city}{lh.country ? ` — ${lh.country}` : ""}</div>}
                    </div>
                  </div>
                  <div className="h-px bg-gradient-to-l from-[#1B2B6B] to-[#C8973B]" />

                  {/* Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { k: "orgName" as const, label: "الاسم الرسمي للجمعية", placeholder: "جمعية ارتكاز لإدارة المخاطر والأزمات" },
                      { k: "tagline" as const, label: "الشعار الفرعي", placeholder: "جمعية تخصصية غير ربحية" },
                      { k: "regNumber" as const, label: "رقم التسجيل", placeholder: "1234567890" },
                      { k: "licenseNumber" as const, label: "رقم ترخيص جمع التبرعات", placeholder: "اختياري" },
                      { k: "phone" as const, label: "الهاتف", placeholder: "+966 11 ..." },
                      { k: "email" as const, label: "البريد الإلكتروني", placeholder: "info@ertikaz.org.sa" },
                      { k: "website" as const, label: "الموقع الإلكتروني", placeholder: "www.ertikaz.org.sa" },
                      { k: "address" as const, label: "العنوان", placeholder: "حي النخيل، طريق الملك فهد" },
                      { k: "city" as const, label: "المدينة", placeholder: "الرياض" },
                      { k: "country" as const, label: "الدولة", placeholder: "المملكة العربية السعودية" },
                    ].map(f => (
                      <div key={f.k} className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">{f.label}</label>
                        <Input
                          value={lh[f.k]}
                          onChange={e => updateLh(f.k, e.target.value)}
                          placeholder={f.placeholder}
                          className="h-8 text-sm"
                          dir="rtl"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    ✓ هذه البيانات تُضمَّن تلقائياً في ترويسة المستند عند التحميل بصيغة Word أو PDF، وتُمرَّر للذكاء الاصطناعي عند التوليد.
                  </p>
                </div>
              )}
            </div>

            {/* Doc type selector */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-[#1B2B6B]">نوع الوثيقة</Label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {DOC_TYPES.map(dt => (
                  <button
                    key={dt.key}
                    onClick={() => setAiDocType(dt.key)}
                    className={`text-right text-xs px-3 py-2.5 border transition-all leading-tight
                      ${aiDocType === dt.key
                        ? "border-[#1B2B6B] bg-[#1B2B6B] text-white font-bold"
                        : "border-slate-200 hover:border-[#1B2B6B]/40 text-slate-700 bg-white"
                      }`}
                    style={{ borderRadius: "0.25rem" }}
                  >
                    {dt.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Extra context */}
            <div className="space-y-2">
              <Label className="text-xs font-bold text-[#1B2B6B]">
                ملاحظات إضافية <span className="text-muted-foreground font-normal">(اختياري — أي معلومات تريد تضمينها)</span>
              </Label>
              <textarea
                value={aiContext}
                onChange={e => setAiContext(e.target.value)}
                placeholder="مثال: رقم التسجيل، عدد أعضاء المجلس، السنة المالية، أو أي متطلبات خاصة..."
                rows={2}
                className="w-full text-sm border border-slate-200 rounded px-3 py-2 resize-none focus:outline-none focus:border-[#1B2B6B]/50"
                dir="rtl"
              />
            </div>

            {/* Generate button */}
            <div className="flex items-center gap-3">
              <Button
                onClick={generateDoc}
                disabled={aiGenerating}
                className="gap-2 bg-[#1B2B6B] hover:bg-[#1B2B6B]/90"
              >
                {aiGenerating
                  ? <><Loader2 size={14} className="animate-spin" /> جاري الكتابة...</>
                  : <><Sparkles size={14} /> توليد: {selectedDocTitle}</>
                }
              </Button>
              {aiOutput && !aiGenerating && (
                <Button variant="ghost" size="sm" onClick={() => setAiOutput("")} className="gap-1 text-muted-foreground">
                  <RotateCcw size={13} /> مسح
                </Button>
              )}
            </div>

            {/* Output */}
            {(aiOutput || aiGenerating) && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <Label className="text-xs font-bold text-[#1B2B6B]">
                    {aiGenerating ? "جاري توليد الوثيقة..." : `الوثيقة المُولَّدة — ${selectedDocTitle}`}
                  </Label>
                  {aiOutput && !aiGenerating && (
                    <div className="flex items-center gap-1.5">
                      <Button variant="ghost" size="sm" onClick={copyOutput} className="gap-1.5 text-xs h-7 px-2">
                        {aiCopied
                          ? <><CheckCheck size={12} className="text-green-500" /> تم النسخ</>
                          : <><Copy size={12} /> نسخ</>
                        }
                      </Button>
                      <div className="w-px h-4 bg-slate-200" />
                      <button
                        onClick={downloadDocx}
                        className="flex items-center gap-1.5 text-xs h-7 px-2.5 border border-[#1B2B6B]/20 hover:bg-[#1B2B6B]/5 text-[#1B2B6B] font-semibold transition-colors"
                        style={{ borderRadius: "0.25rem" }}
                        title="تحميل كملف Word"
                      >
                        <FileDown size={12} />
                        DOCX
                      </button>
                      <button
                        onClick={downloadPdf}
                        className="flex items-center gap-1.5 text-xs h-7 px-2.5 border border-[#C8973B]/30 hover:bg-[#C8973B]/5 text-[#C8973B] font-semibold transition-colors"
                        style={{ borderRadius: "0.25rem" }}
                        title="طباعة / تحميل PDF"
                      >
                        <FileDown size={12} />
                        PDF
                      </button>
                    </div>
                  )}
                </div>
                <div className="relative">
                  <textarea
                    ref={aiOutputRef}
                    value={aiOutput}
                    onChange={e => setAiOutput(e.target.value)}
                    rows={20}
                    className="w-full text-sm border border-slate-200 bg-[#faf9fe] rounded px-4 py-3 font-mono leading-relaxed focus:outline-none focus:border-[#1B2B6B]/40 resize-y"
                    dir="rtl"
                    placeholder={aiGenerating ? "جاري التوليد..." : ""}
                    readOnly={aiGenerating}
                  />
                  {aiGenerating && (
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs text-[#1B2B6B]/60">
                      <span className="inline-block w-1.5 h-1.5 bg-[#C8973B] rounded-full animate-pulse" />
                      الذكاء الاصطناعي يكتب...
                    </div>
                  )}
                </div>
                {aiOutput && !aiGenerating && (
                  <p className="text-[11px] text-muted-foreground">
                    يمكنك تعديل النص مباشرةً ← ثم تحميله بصيغة <strong>DOCX</strong> (Word) أو <strong>PDF</strong> ← ثم رفعه في الأقسام أدناه.
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="text-center py-10 text-muted-foreground">جاري التحميل...</div>
      ) : sections.length === 0 ? (
        <Card>
          <CardContent className="py-14 text-center text-muted-foreground">
            <FolderOpen size={40} className="mx-auto mb-3 opacity-25" />
            <p>لا توجد أقسام. ابدأ بإضافة قسم جديد.</p>
          </CardContent>
        </Card>
      ) : (
        years.map(year => (
          <div key={year} className="space-y-2">
            {/* Year Header */}
            <div className="flex items-center gap-3 border-b border-border pb-2">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-sm font-black shrink-0">
                {String(year).slice(2)}
              </div>
              <h3 className="text-base font-bold text-primary">{year}</h3>
              <span className="text-xs text-muted-foreground">
                ({sections.filter(s => s.year === year).length} قسم ·{" "}
                {sections.filter(s => s.year === year).reduce((a, s) => a + s.files.length, 0)} ملف)
              </span>
            </div>

            {/* Sections for this year */}
            <div className="space-y-2 pr-4">
              {sections.filter(s => s.year === year).map(section => (
                <Card key={section.id} className="overflow-hidden">
                  <CardHeader className="py-0 px-0">
                    <div className="flex items-center justify-between px-4 py-3">
                      {/* Expand toggle */}
                      <button
                        className="flex items-center gap-2 text-right flex-1 min-w-0"
                        onClick={() => setExpandedId(expandedId === section.id ? null : section.id)}
                      >
                        {expandedId === section.id
                          ? <ChevronUp size={15} className="shrink-0 text-muted-foreground" />
                          : <ChevronDown size={15} className="shrink-0 text-muted-foreground" />}
                        <span className="font-semibold text-sm truncate">{section.name}</span>
                        <span className="text-xs text-muted-foreground shrink-0">({section.files.length} ملف)</span>
                      </button>

                      {/* Actions */}
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost" size="sm"
                          className="h-8 px-2 text-xs gap-1"
                          onClick={() => openAddFiles(section.id)}
                          title="رفع ملفات"
                        >
                          <FilePlus size={14} /> رفع
                        </Button>
                        <Button
                          variant="ghost" size="sm" className="h-8 w-8 p-0"
                          onClick={() => openEditSection(section)}
                          title="تعديل القسم"
                        >
                          <Edit2 size={13} />
                        </Button>
                        <Button
                          variant="ghost" size="sm" className="h-8 w-8 p-0"
                          onClick={() => deleteSection(section.id)}
                          title="حذف القسم"
                        >
                          <Trash2 size={13} className="text-red-500" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>

                  {/* Files list */}
                  {expandedId === section.id && (
                    <CardContent className="pt-0 pb-3 px-4 border-t border-border/50 bg-muted/20">
                      {section.description && (
                        <p className="text-xs text-muted-foreground py-2">{section.description}</p>
                      )}
                      {section.files.length === 0 ? (
                        <div className="text-center py-6 text-sm text-muted-foreground">
                          <FileText size={28} className="mx-auto mb-2 opacity-20" />
                          لا توجد ملفات — انقر «رفع» لإضافة ملفات
                        </div>
                      ) : (
                        <div className="space-y-1.5 mt-2">
                          {section.files.map(file => (
                            <div
                              key={file.id}
                              className="flex items-center gap-2 p-2 bg-white rounded-lg border border-border/50 group"
                            >
                              <FileText size={14} className="text-primary shrink-0" />

                              {/* Inline rename */}
                              {renamingFileId === file.id ? (
                                <div className="flex-1 flex items-center gap-2">
                                  <Input
                                    value={renameValue}
                                    onChange={e => setRenameValue(e.target.value)}
                                    className="h-7 text-sm py-0 flex-1"
                                    onKeyDown={e => {
                                      if (e.key === "Enter") saveRename(section.id, file.id);
                                      if (e.key === "Escape") setRenamingFileId(null);
                                    }}
                                    autoFocus
                                  />
                                  <Button
                                    size="sm" className="h-7 px-2"
                                    onClick={() => saveRename(section.id, file.id)}
                                    disabled={renamingSaving}
                                  >
                                    {renamingSaving ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
                                  </Button>
                                  <Button
                                    size="sm" variant="ghost" className="h-7 px-2"
                                    onClick={() => setRenamingFileId(null)}
                                  >
                                    <X size={12} />
                                  </Button>
                                </div>
                              ) : (
                                <>
                                  <a
                                    href={file.fileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex-1 text-sm hover:underline hover:text-primary truncate"
                                  >
                                    {file.title}
                                  </a>
                                  <span className="text-[10px] uppercase text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
                                    {file.fileType}
                                  </span>
                                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Button
                                      variant="ghost" size="sm" className="h-7 w-7 p-0"
                                      onClick={() => startRename(file)}
                                      title="تغيير الاسم"
                                    >
                                      <Pencil size={11} />
                                    </Button>
                                    <Button
                                      variant="ghost" size="sm" className="h-7 w-7 p-0"
                                      onClick={() => deleteFile(section.id, file.id)}
                                      title="حذف"
                                    >
                                      <Trash2 size={11} className="text-red-500" />
                                    </Button>
                                  </div>
                                </>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        ))
      )}

      {/* ── Section Dialog ── */}
      <Dialog open={showSectionDialog} onOpenChange={setShowSectionDialog}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editSection ? "تعديل القسم" : "إضافة قسم جديد"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>السنة</Label>
              <Input
                type="number"
                value={sectionForm.year}
                onChange={e => setSectionForm(p => ({ ...p, year: parseInt(e.target.value) || p.year }))}
                min={2000} max={2100} dir="ltr"
              />
            </div>
            <div className="space-y-1">
              <Label>اسم القسم الرئيسي</Label>
              <Input
                value={sectionForm.name}
                onChange={e => setSectionForm(p => ({ ...p, name: e.target.value }))}
                placeholder="مثال: التقارير المالية، السياسات واللوائح"
              />
            </div>
            <div className="space-y-1">
              <Label>الوصف (اختياري)</Label>
              <Input
                value={sectionForm.description}
                onChange={e => setSectionForm(p => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowSectionDialog(false)}>إلغاء</Button>
              <Button onClick={saveSection} disabled={savingSection || !sectionForm.name.trim()}>
                {savingSection ? <><Loader2 size={14} className="animate-spin ml-1" />جاري الحفظ...</> : "حفظ"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Bulk File Upload Dialog ── */}
      <Dialog open={showFileDialog} onOpenChange={open => { setShowFileDialog(open); if (!open) setUploadItems([]); }}>
        <DialogContent dir="rtl" className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload size={18} /> رفع ملفات — {sections.find(s => s.id === fileSectionId)?.name}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Drop zone */}
            <div
              className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); handleFilesSelected(e.dataTransfer.files); }}
            >
              <Upload size={32} className="mx-auto mb-2 text-muted-foreground" />
              <p className="font-semibold text-sm">اسحب الملفات هنا أو انقر للاختيار</p>
              <p className="text-xs text-muted-foreground mt-1">PDF, Word, Excel, PowerPoint, صور</p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
                onChange={e => handleFilesSelected(e.target.files)}
              />
            </div>

            {/* Upload queue */}
            {uploadItems.length > 0 && (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                <p className="text-xs font-semibold text-muted-foreground">{uploadItems.length} ملف محدد — يمكنك تعديل الأسماء قبل الرفع:</p>
                {uploadItems.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-2 bg-muted/40 rounded-lg">
                    {statusIcon(item.status)}
                    <Input
                      value={item.title}
                      onChange={e => updateItemTitle(idx, e.target.value)}
                      className="h-7 text-sm py-0 flex-1"
                      disabled={item.status === "uploading" || item.status === "done"}
                      placeholder="اسم الملف"
                    />
                    <span className="text-[10px] uppercase text-muted-foreground bg-muted px-1.5 py-0.5 rounded shrink-0">
                      {item.file.name.split(".").pop()}
                    </span>
                    <Button
                      variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0"
                      onClick={() => removeUploadItem(idx)}
                      disabled={item.status === "uploading"}
                    >
                      <X size={12} className="text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <Button variant="outline" onClick={() => setShowFileDialog(false)} disabled={savingFiles}>
                إلغاء
              </Button>
              <Button
                onClick={uploadAllAndSave}
                disabled={savingFiles || uploadItems.length === 0}
                className="gap-2"
              >
                {savingFiles
                  ? <><Loader2 size={14} className="animate-spin" /> جاري الرفع والحفظ...</>
                  : <><Upload size={14} /> رفع وحفظ {uploadItems.length} ملف</>}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
