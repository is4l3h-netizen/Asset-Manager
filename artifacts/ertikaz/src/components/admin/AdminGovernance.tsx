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
  ChevronRight, RotateCcw, FileDown, Layers, CloudUpload, SquareCheck, Square,
  CheckSquare
} from "lucide-react";

interface DocType { key: string; title: string; group: string; section: string; }

const DOC_TYPES: DocType[] = [
  // الحوكمة والهيكل المؤسسي
  { key: "governance_charter", title: "ميثاق الحوكمة المؤسسية", group: "الحوكمة والهيكل المؤسسي", section: "وثائق الحوكمة الأساسية" },
  { key: "board_regulations", title: "لائحة مجلس الإدارة", group: "الحوكمة والهيكل المؤسسي", section: "وثائق الحوكمة الأساسية" },
  { key: "committees_regulations", title: "لائحة اللجان الفرعية", group: "الحوكمة والهيكل المؤسسي", section: "وثائق الحوكمة الأساسية" },
  { key: "conflict_of_interest", title: "سياسة تعارض المصالح", group: "الحوكمة والهيكل المؤسسي", section: "وثائق الحوكمة الأساسية" },
  { key: "annual_report_template", title: "قالب التقرير السنوي للحوكمة", group: "الحوكمة والهيكل المؤسسي", section: "وثائق الحوكمة الأساسية" },
  { key: "membership_manual", title: "دليل العضويات", group: "الحوكمة والهيكل المؤسسي", section: "وثائق الحوكمة الأساسية" },
  // الشفافية والإفصاح
  { key: "transparency_policy", title: "سياسة الشفافية والإفصاح", group: "الشفافية والإفصاح", section: "سياسات الشفافية" },
  { key: "document_retention_policy", title: "سياسة الاحتفاظ بالوثائق وإتلافها", group: "الشفافية والإفصاح", section: "سياسات الشفافية" },
  { key: "whistleblowing_policy", title: "سياسة الإبلاغ عن المخالفات وحماية مقدمي البلاغات", group: "الشفافية والإفصاح", section: "سياسات الشفافية" },
  // السياسات المالية
  { key: "financial_regulations", title: "اللائحة المالية للجمعية", group: "السياسات المالية", section: "السياسات والإجراءات المالية" },
  { key: "financial_procedures_manual", title: "دليل الإجراءات المالية وسياسة الصرف على البرامج", group: "السياسات المالية", section: "السياسات والإجراءات المالية" },
  { key: "receipts_handling_procedures", title: "إجراءات التعامل مع المقبوضات في الجمعية", group: "السياسات المالية", section: "السياسات والإجراءات المالية" },
  { key: "receipts_policy", title: "سياسة التعامل مع المقبوضات في الجمعية", group: "السياسات المالية", section: "السياسات والإجراءات المالية" },
  { key: "investment_policy", title: "سياسة الاستثمار في الجمعية", group: "السياسات المالية", section: "السياسات والإجراءات المالية" },
  { key: "donation_redirect_policy", title: "سياسة إعادة توجيه مبلغ التبرع لمشروع آخر", group: "السياسات المالية", section: "السياسات والإجراءات المالية" },
  { key: "resource_development_regulations", title: "لائحة تنمية الموارد المالية", group: "السياسات المالية", section: "السياسات والإجراءات المالية" },
  { key: "fundraising_policy", title: "سياسة جمع التبرعات", group: "السياسات المالية", section: "السياسات والإجراءات المالية" },
  // إدارة المخاطر والامتثال
  { key: "risk_management_policy", title: "سياسة إدارة المخاطر المؤسسية", group: "إدارة المخاطر والامتثال", section: "إدارة المخاطر" },
  { key: "risk_assessment", title: "تقييم المخاطر المتأصلة والكامنة", group: "إدارة المخاطر والامتثال", section: "إدارة المخاطر" },
  { key: "aml_cft_policy", title: "سياسات الوقاية من غسل الأموال وتمويل الإرهاب", group: "إدارة المخاطر والامتثال", section: "الامتثال والمخاطر" },
  { key: "internal_control", title: "سياسة الرقابة الداخلية", group: "إدارة المخاطر والامتثال", section: "الامتثال والمخاطر" },
  { key: "oversight_policy", title: "سياسة الرقابة والإشراف على الجمعية وفروعها", group: "إدارة المخاطر والامتثال", section: "الامتثال والمخاطر" },
  { key: "third_party_policy", title: "سياسة التعامل مع الشركاء المنفذين والطرف الثالث", group: "إدارة المخاطر والامتثال", section: "الامتثال والمخاطر" },
  { key: "business_continuity", title: "خطة الاستمرارية المؤسسية", group: "إدارة المخاطر والامتثال", section: "خطط الطوارئ والاستمرارية" },
  { key: "crisis_emergency_plan", title: "خطة الطوارئ والأزمات المؤسسية", group: "إدارة المخاطر والامتثال", section: "خطط الطوارئ والاستمرارية" },
  // الموارد البشرية والعاملون
  { key: "ethical_charter", title: "الميثاق الأخلاقي والمهني للعاملين", group: "الموارد البشرية والعاملون", section: "سياسات الموارد البشرية" },
  { key: "job_descriptions_manual", title: "دليل الأوصاف الوظيفية في الجمعية", group: "الموارد البشرية والعاملون", section: "سياسات الموارد البشرية" },
  { key: "employee_handbook", title: "دليل الموظف التعريفي", group: "الموارد البشرية والعاملون", section: "سياسات الموارد البشرية" },
  // التطوع والمستفيدون
  { key: "volunteers_charter", title: "ميثاق المتطوعين ولائحة التطوع", group: "التطوع والمستفيدون", section: "إدارة التطوع" },
  { key: "volunteering_policies_manual", title: "دليل السياسات والإجراءات لإدارة التطوع", group: "التطوع والمستفيدون", section: "إدارة التطوع" },
  { key: "beneficiary_relations_policy", title: "سياسة تنظيم العلاقة مع المستفيدين", group: "التطوع والمستفيدون", section: "حماية المستفيدين" },
];

const DOC_GROUPS = [...new Set(DOC_TYPES.map(d => d.group))];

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
  const [logoBase64, setLogoBase64] = useState<string>("");

  // Batch mode
  const [batchMode, setBatchMode] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  type BatchStatus = "pending" | "generating" | "done" | "uploading" | "uploaded" | "error";
  interface BatchDoc { key: string; title: string; section: string; content: string; status: BatchStatus; fileUrl?: string; errorMsg?: string; }
  const [batchDocs, setBatchDocs] = useState<BatchDoc[]>([]);
  const [batchRunning, setBatchRunning] = useState(false);

  // Approve & upload state (single mode)
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");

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

  // Pre-populate letterhead from site settings + fetch logo as base64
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
        // Try to load logo as base64 for embedding in HTML docs
        const logoUrl = settings["logo_url"] || `${import.meta.env.BASE_URL}logo.png`;
        fetch(logoUrl)
          .then(r => r.blob())
          .then(blob => new Promise<string>((res, rej) => {
            const reader = new FileReader();
            reader.onload = () => res(reader.result as string);
            reader.onerror = rej;
            reader.readAsDataURL(blob);
          }))
          .then(b64 => setLogoBase64(b64))
          .catch(() => {});
      })
      .catch(() => {});
  }, []);

  useEffect(() => { load(); }, []);

  // ─── streaming helper ────────────────────────────────────────────
  const streamDoc = async (docType: string, onChunk: (t: string) => void): Promise<void> => {
    const extraCtx = [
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
    ].filter(Boolean).join("\n");

    const res = await fetch(`${API_BASE}/governance/ai-generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
      body: JSON.stringify({ docType, extraContext: extraCtx }),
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
          if (data.content) onChunk(data.content);
          if (data.done || data.error) break;
        } catch {}
      }
    }
  };

  // ─── Upload a document to storage + link to governance section ───
  const uploadDocToStorage = async (
    docTitle: string,
    docKey: string,
    htmlContent: string,
    docSection: string,
  ): Promise<string> => {
    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const safeName = `${docKey}-${Date.now()}.html`;

    const { uploadURL, objectPath } = await fetch(`${API_BASE}/storage/uploads/request-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
      body: JSON.stringify({ name: safeName, size: blob.size, contentType: "text/html" }),
    }).then(r => r.json());

    await fetch(uploadURL, {
      method: "PUT",
      headers: { "Content-Type": "text/html" },
      body: blob,
    });

    // Build public-serving URL via /api/storage/objects/...
    const fileUrl = `${API_BASE}/storage/objects/${objectPath}`;

    // Link to governance section
    await fetch(`${API_BASE}/governance/ai-link`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
      body: JSON.stringify({ docType: docKey, fileUrl, title: docTitle, year: new Date().getFullYear() }),
    });

    return fileUrl;
  };

  // ─── Approve & upload single doc ─────────────────────────────────
  const approveAndUpload = async (content: string, docKey: string, docTitle: string, docSection: string) => {
    setUploading(true);
    try {
      const html = buildFullDocHtml(docTitle, content);
      const url = await uploadDocToStorage(docTitle, docKey, html, docSection);
      setUploadedUrl(url);
      await load();
      toast({ title: "✅ تم رفع الوثيقة وربطها بأدلة الحوكمة" });
    } catch {
      toast({ title: "فشل رفع الوثيقة", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  // ─── Batch generate selected docs ────────────────────────────────
  const startBatchGenerate = async () => {
    if (selectedKeys.size === 0) return;
    const keys = [...selectedKeys];
    const initial: BatchDoc[] = keys.map(k => {
      const dt = DOC_TYPES.find(d => d.key === k)!;
      return { key: k, title: dt.title, section: dt.section, content: "", status: "pending" };
    });
    setBatchDocs(initial);
    setBatchRunning(true);

    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const dt = DOC_TYPES.find(d => d.key === k)!;
      setBatchDocs(prev => prev.map(d => d.key === k ? { ...d, status: "generating" } : d));
      let text = "";
      try {
        await streamDoc(k, chunk => {
          text += chunk;
          setBatchDocs(prev => prev.map(d => d.key === k ? { ...d, content: text } : d));
        });
        setBatchDocs(prev => prev.map(d => d.key === k ? { ...d, status: "done", content: text } : d));
      } catch {
        setBatchDocs(prev => prev.map(d => d.key === k ? { ...d, status: "error", errorMsg: "فشل التوليد" } : d));
      }
    }
    setBatchRunning(false);
  };

  // ─── Upload all done batch docs ───────────────────────────────────
  const uploadAllBatch = async () => {
    const doneDocs = batchDocs.filter(d => d.status === "done");
    for (const doc of doneDocs) {
      setBatchDocs(prev => prev.map(d => d.key === doc.key ? { ...d, status: "uploading" } : d));
      try {
        const html = buildFullDocHtml(doc.title, doc.content);
        const url = await uploadDocToStorage(doc.title, doc.key, html, doc.section);
        setBatchDocs(prev => prev.map(d => d.key === doc.key ? { ...d, status: "uploaded", fileUrl: url } : d));
      } catch {
        setBatchDocs(prev => prev.map(d => d.key === doc.key ? { ...d, status: "error", errorMsg: "فشل الرفع" } : d));
      }
    }
    if (doneDocs.length > 0) {
      await load();
      toast({ title: `✅ تم رفع ${doneDocs.length} وثيقة وربطها بأدلة الحوكمة` });
    }
  };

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
    setUploadedUrl("");
    try {
      await streamDoc(aiDocType, chunk => setAiOutput(prev => prev + chunk));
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

  // ─── Professional HTML document builder ──────────────────────────
  const buildFullDocHtml = (title: string, content: string): string => {
    const logoImg = logoBase64
      ? `<img src="${logoBase64}" alt="شعار الجمعية" style="height:70px;object-fit:contain;filter:none;" />`
      : `<div style="width:70px;height:70px;background:#1B2B6B;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#ffdeaa;font-weight:bold;font-size:10pt;">شعار</div>`;

    return `<!DOCTYPE html>
<html dir="rtl" lang="ar">
<head>
  <meta charset="utf-8"/>
  <title>${title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { direction: rtl; font-family: 'Cairo', Arial, sans-serif; background: #fff; color: #1a1a1a; }
    .page { max-width: 210mm; margin: 0 auto; padding: 15mm 20mm; }
    /* ── Header ── */
    .kalesha { border-bottom: 4px solid #C8973B; padding-bottom: 14px; margin-bottom: 18px; }
    .kalesha-inner { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
    .kalesha-logo { flex-shrink: 0; }
    .kalesha-org { flex: 1; }
    .kalesha-org-name { font-size: 16pt; font-weight: 900; color: #1B2B6B; line-height: 1.3; margin-bottom: 3px; }
    .kalesha-tagline { font-size: 9pt; color: #666; margin-bottom: 6px; }
    .kalesha-regs { display: flex; gap: 12px; flex-wrap: wrap; }
    .kalesha-reg { font-size: 8pt; color: #1B2B6B; font-weight: 700; background: #EEF1F9; padding: 2px 8px; border-radius: 2px; }
    .kalesha-contact { text-align: left; font-size: 8pt; color: #555; line-height: 2; flex-shrink: 0; }
    .kalesha-contact span { display: block; }
    .kalesha-bar { height: 3px; background: linear-gradient(to left, #1B2B6B, #C8973B); margin-top: 10px; border-radius: 2px; }
    /* ── Doc title ── */
    .doc-title-wrap { text-align: center; margin: 22px 0 18px; }
    .doc-title { font-size: 17pt; font-weight: 900; color: #1B2B6B; border-bottom: 2px solid #C8973B; display: inline-block; padding-bottom: 6px; padding-right: 20px; padding-left: 20px; }
    .doc-version { font-size: 8.5pt; color: #888; margin-top: 6px; }
    /* ── Body ── */
    .doc-body { font-size: 11pt; line-height: 2.1; white-space: pre-wrap; text-align: justify; }
    /* ── Footer ── */
    .doc-footer { margin-top: 30px; border-top: 1px solid #ddd; padding-top: 10px; display: flex; justify-content: space-between; font-size: 8pt; color: #999; }
    @media print {
      @page { size: A4; margin: 15mm 18mm; }
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      .page { padding: 0; max-width: 100%; }
    }
  </style>
</head>
<body>
<div class="page">
  <div class="kalesha">
    <div class="kalesha-inner">
      <div class="kalesha-logo">${logoImg}</div>
      <div class="kalesha-org">
        <div class="kalesha-org-name">${lh.orgName || "الجمعية"}</div>
        ${lh.tagline ? `<div class="kalesha-tagline">${lh.tagline}</div>` : ""}
        <div class="kalesha-regs">
          ${lh.regNumber ? `<span class="kalesha-reg">رقم التسجيل: ${lh.regNumber}</span>` : ""}
          ${lh.licenseNumber ? `<span class="kalesha-reg">ترخيص جمع التبرعات: ${lh.licenseNumber}</span>` : ""}
        </div>
      </div>
      <div class="kalesha-contact">
        ${lh.phone ? `<span>📞 ${lh.phone}</span>` : ""}
        ${lh.email ? `<span>✉ ${lh.email}</span>` : ""}
        ${lh.website ? `<span>🌐 ${lh.website}</span>` : ""}
        ${(lh.address || lh.city) ? `<span>📍 ${[lh.address, lh.city, lh.country].filter(Boolean).join("، ")}</span>` : ""}
      </div>
    </div>
    <div class="kalesha-bar"></div>
  </div>

  <div class="doc-title-wrap">
    <div class="doc-title">${title}</div>
    <div class="doc-version">الإصدار الأول | ${new Date().getFullYear()} م</div>
  </div>

  <div class="doc-body">${content.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>

  <div class="doc-footer">
    <span>${lh.orgName || ""}</span>
    <span>${title} — ${new Date().getFullYear()} م</span>
  </div>
</div>
</body>
</html>`;
  };

  const downloadDocx = () => {
    if (!aiOutput) return;
    const title = DOC_TYPES.find(d => d.key === aiDocType)?.title || "وثيقة";
    const html = buildFullDocHtml(title, aiOutput);
    const blob = new Blob(["\ufeff", html], { type: "application/msword;charset=utf-8" });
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
    const html = buildFullDocHtml(title, aiOutput);
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(html.replace("</body>", `<script>setTimeout(()=>{window.print();window.close();},800);<\/script></body>`));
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
          {/* Panel header */}
          <div className="flex items-center gap-2 px-5 py-3 border-b border-[#1B2B6B]/10"
            style={{ background: "linear-gradient(135deg,#1B2B6B0A,#C8973B08)" }}>
            <Sparkles size={16} className="text-[#C8973B]" />
            <span className="font-bold text-[#1B2B6B] text-sm">مساعد كتابة وثائق الحوكمة بالذكاء الاصطناعي</span>
            <span className="text-xs text-muted-foreground mr-auto hidden sm:block">متوافق مع متطلبات المركز الوطني</span>
            {/* Mode toggle */}
            <div className="flex items-center gap-1 border border-slate-200 bg-white overflow-hidden" style={{ borderRadius: "0.25rem" }}>
              <button
                onClick={() => setBatchMode(false)}
                className={`px-3 py-1 text-xs font-bold transition-colors ${!batchMode ? "bg-[#1B2B6B] text-white" : "text-slate-500 hover:text-slate-700"}`}
              >وثيقة واحدة</button>
              <button
                onClick={() => setBatchMode(true)}
                className={`flex items-center gap-1 px-3 py-1 text-xs font-bold transition-colors ${batchMode ? "bg-[#1B2B6B] text-white" : "text-slate-500 hover:text-slate-700"}`}
              ><Layers size={11} /> دفعة</button>
            </div>
          </div>

          <CardContent className="p-5 space-y-4">

            {/* ── Letterhead / كليشة editor ── */}
            <div className="border border-slate-200 overflow-hidden" style={{ borderRadius: "0.25rem" }}>
              <button
                className="w-full flex items-center justify-between px-4 py-2.5 text-sm bg-slate-50 hover:bg-slate-100 transition-colors"
                onClick={() => setLetterheadOpen(v => !v)}
              >
                <span className="flex items-center gap-2 font-bold text-slate-700">
                  <FileText size={14} className="text-[#C8973B]" />
                  كليشة الوثيقة — بيانات الجمعية
                </span>
                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  {lh.orgName
                    ? <span className="text-[#1B2B6B] font-semibold truncate max-w-[200px]">{lh.orgName}</span>
                    : "اضغط لتعديل الترويسة"
                  }
                  <ChevronDown size={13} className={`transition-transform shrink-0 ${letterheadOpen ? "rotate-180" : ""}`} />
                </span>
              </button>

              {letterheadOpen && (
                <div className="p-4 space-y-3 bg-white border-t border-slate-100">
                  {/* Live preview */}
                  <div className="flex items-start gap-3 p-3 border border-[#1B2B6B]/10 bg-[#faf9fe]" style={{ borderRadius: "0.25rem" }}>
                    {logoBase64 && <img src={logoBase64} alt="شعار" className="h-10 w-10 object-contain shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[#1B2B6B] text-sm leading-tight">{lh.orgName || "اسم الجمعية"}</p>
                      {lh.tagline && <p className="text-[10px] text-slate-500">{lh.tagline}</p>}
                      <div className="flex gap-2 mt-1 flex-wrap">
                        {lh.regNumber && <span className="text-[9px] text-[#1B2B6B] font-bold bg-[#EEF1F9] px-1.5 py-0.5">رقم التسجيل: {lh.regNumber}</span>}
                        {lh.licenseNumber && <span className="text-[9px] text-[#1B2B6B] font-bold bg-[#EEF1F9] px-1.5 py-0.5">ترخيص التبرعات: {lh.licenseNumber}</span>}
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-500 leading-relaxed text-left shrink-0">
                      {lh.phone && <div>📞 {lh.phone}</div>}
                      {lh.email && <div>✉ {lh.email}</div>}
                      {lh.city && <div>📍 {lh.city}</div>}
                    </div>
                  </div>
                  <div className="h-0.5 bg-gradient-to-l from-[#1B2B6B] to-[#C8973B]" />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {([
                      { k: "orgName", label: "الاسم الرسمي للجمعية", ph: "جمعية ارتكاز لإدارة المخاطر والأزمات" },
                      { k: "tagline", label: "الشعار الفرعي", ph: "جمعية تخصصية غير ربحية" },
                      { k: "regNumber", label: "رقم التسجيل", ph: "1234567890" },
                      { k: "licenseNumber", label: "رقم ترخيص جمع التبرعات", ph: "اختياري" },
                      { k: "phone", label: "الهاتف", ph: "+966 11 ..." },
                      { k: "email", label: "البريد الإلكتروني", ph: "info@ertikaz.org.sa" },
                      { k: "website", label: "الموقع الإلكتروني", ph: "www.ertikaz.org.sa" },
                      { k: "address", label: "العنوان", ph: "حي النخيل، طريق الملك فهد" },
                      { k: "city", label: "المدينة", ph: "الرياض" },
                      { k: "country", label: "الدولة", ph: "المملكة العربية السعودية" },
                    ] as { k: keyof typeof lh; label: string; ph: string }[]).map(f => (
                      <div key={f.k} className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500">{f.label}</label>
                        <Input value={lh[f.k]} onChange={e => updateLh(f.k, e.target.value)}
                          placeholder={f.ph} className="h-8 text-sm" dir="rtl" />
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    ✓ تُضمَّن في ترويسة كل مستند مُولَّد وتُرفع معه. يُستخدم شعار الموقع تلقائياً.
                  </p>
                </div>
              )}
            </div>

            {/* ── Extra notes ── */}
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-[#1B2B6B]">
                ملاحظات إضافية <span className="font-normal text-muted-foreground">(اختياري)</span>
              </Label>
              <textarea value={aiContext} onChange={e => setAiContext(e.target.value)}
                placeholder="مثال: عدد أعضاء المجلس، السنة المالية، أي متطلبات خاصة..."
                rows={2}
                className="w-full text-sm border border-slate-200 px-3 py-2 resize-none focus:outline-none focus:border-[#1B2B6B]/50"
                style={{ borderRadius: "0.25rem" }} dir="rtl" />
            </div>

            {/* ══════════════ SINGLE MODE ══════════════ */}
            {!batchMode && (<>
              <div className="space-y-2">
                <Label className="text-xs font-bold text-[#1B2B6B]">نوع الوثيقة</Label>
                <div className="space-y-3">
                  {DOC_GROUPS.map(grp => (
                    <div key={grp}>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">{grp}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {DOC_TYPES.filter(d => d.group === grp).map(dt => (
                          <button key={dt.key} onClick={() => setAiDocType(dt.key)}
                            className={`text-right text-xs px-3 py-2 border transition-all leading-tight
                              ${aiDocType === dt.key
                                ? "border-[#1B2B6B] bg-[#1B2B6B] text-white font-bold"
                                : "border-slate-200 hover:border-[#1B2B6B]/40 text-slate-700 bg-white"
                              }`}
                            style={{ borderRadius: "0.25rem" }}>
                            {dt.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <Button onClick={generateDoc} disabled={aiGenerating} className="gap-2 bg-[#1B2B6B] hover:bg-[#1B2B6B]/90">
                  {aiGenerating
                    ? <><Loader2 size={14} className="animate-spin" /> جاري الكتابة...</>
                    : <><Sparkles size={14} /> توليد: {DOC_TYPES.find(d => d.key === aiDocType)?.title}</>}
                </Button>
                {aiOutput && !aiGenerating && (
                  <Button variant="ghost" size="sm" onClick={() => { setAiOutput(""); setUploadedUrl(""); }} className="gap-1 text-muted-foreground">
                    <RotateCcw size={13} /> مسح
                  </Button>
                )}
              </div>

              {(aiOutput || aiGenerating) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <Label className="text-xs font-bold text-[#1B2B6B]">
                      {aiGenerating ? "جاري التوليد..." : `الوثيقة المُولَّدة — ${DOC_TYPES.find(d => d.key === aiDocType)?.title}`}
                    </Label>
                    {aiOutput && !aiGenerating && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Button variant="ghost" size="sm" onClick={copyOutput} className="gap-1 text-xs h-7 px-2">
                          {aiCopied ? <><CheckCheck size={12} className="text-green-500" /> تم النسخ</> : <><Copy size={12} /> نسخ</>}
                        </Button>
                        <div className="w-px h-4 bg-slate-200" />
                        <button onClick={downloadDocx}
                          className="flex items-center gap-1 text-xs h-7 px-2.5 border border-[#1B2B6B]/20 hover:bg-[#1B2B6B]/5 text-[#1B2B6B] font-semibold transition-colors"
                          style={{ borderRadius: "0.25rem" }}>
                          <FileDown size={11} /> DOCX
                        </button>
                        <button onClick={downloadPdf}
                          className="flex items-center gap-1 text-xs h-7 px-2.5 border border-[#C8973B]/30 hover:bg-[#C8973B]/5 text-[#C8973B] font-semibold transition-colors"
                          style={{ borderRadius: "0.25rem" }}>
                          <FileDown size={11} /> PDF
                        </button>
                        <div className="w-px h-4 bg-slate-200" />
                        {uploadedUrl ? (
                          <a href={uploadedUrl} target="_blank" rel="noreferrer"
                            className="flex items-center gap-1 text-xs h-7 px-2.5 bg-green-600 text-white font-bold transition-colors"
                            style={{ borderRadius: "0.25rem" }}>
                            <Check size={11} /> تم الرفع — عرض
                          </a>
                        ) : (
                          <button
                            onClick={() => {
                              const dt = DOC_TYPES.find(d => d.key === aiDocType)!;
                              approveAndUpload(aiOutput, aiDocType, dt.title, dt.section);
                            }}
                            disabled={uploading}
                            className="flex items-center gap-1 text-xs h-7 px-2.5 bg-[#C8973B] text-white font-bold hover:bg-[#b8872b] transition-colors disabled:opacity-60"
                            style={{ borderRadius: "0.25rem" }}>
                            {uploading ? <Loader2 size={11} className="animate-spin" /> : <CloudUpload size={11} />}
                            {uploading ? "جاري الرفع..." : "اعتماد ورفع"}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="relative">
                    <textarea ref={aiOutputRef} value={aiOutput} onChange={e => setAiOutput(e.target.value)}
                      rows={20} dir="rtl" readOnly={aiGenerating}
                      placeholder={aiGenerating ? "جاري التوليد..." : ""}
                      className="w-full text-sm border border-slate-200 bg-[#faf9fe] px-4 py-3 leading-relaxed focus:outline-none focus:border-[#1B2B6B]/40 resize-y font-mono"
                      style={{ borderRadius: "0.25rem" }} />
                    {aiGenerating && (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs text-[#1B2B6B]/60">
                        <span className="w-1.5 h-1.5 bg-[#C8973B] rounded-full animate-pulse inline-block" />
                        الذكاء الاصطناعي يكتب...
                      </div>
                    )}
                  </div>
                  {aiOutput && !aiGenerating && (
                    <p className="text-[11px] text-muted-foreground">
                      يمكنك تعديل النص مباشرةً — ثم اضغط <strong>اعتماد ورفع</strong> لحفظه في أدلة الحوكمة تلقائياً.
                    </p>
                  )}
                </div>
              )}
            </>)}

            {/* ══════════════ BATCH MODE ══════════════ */}
            {batchMode && (<>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-[#1B2B6B]">اختر الوثائق المراد توليدها</Label>
                  <div className="flex gap-2">
                    <button onClick={() => setSelectedKeys(new Set(DOC_TYPES.map(d => d.key)))}
                      className="text-xs text-[#1B2B6B] font-bold hover:underline">تحديد الكل</button>
                    <span className="text-slate-300">|</span>
                    <button onClick={() => setSelectedKeys(new Set())}
                      className="text-xs text-slate-400 hover:underline">إلغاء الكل</button>
                  </div>
                </div>

                {DOC_GROUPS.map(grp => {
                  const groupDocs = DOC_TYPES.filter(d => d.group === grp);
                  const allSelected = groupDocs.every(d => selectedKeys.has(d.key));
                  const someSelected = groupDocs.some(d => selectedKeys.has(d.key));
                  return (
                    <div key={grp} className="border border-slate-200 overflow-hidden" style={{ borderRadius: "0.25rem" }}>
                      <button
                        onClick={() => {
                          const next = new Set(selectedKeys);
                          if (allSelected) groupDocs.forEach(d => next.delete(d.key));
                          else groupDocs.forEach(d => next.add(d.key));
                          setSelectedKeys(next);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 bg-slate-50 hover:bg-slate-100 transition-colors border-b border-slate-100"
                      >
                        {allSelected ? <CheckSquare size={14} className="text-[#1B2B6B] shrink-0" />
                          : someSelected ? <CheckSquare size={14} className="text-[#1B2B6B]/50 shrink-0" />
                          : <Square size={14} className="text-slate-300 shrink-0" />}
                        <span className="text-xs font-bold text-slate-700">{grp}</span>
                        <span className="text-[10px] text-slate-400 mr-auto">{groupDocs.filter(d => selectedKeys.has(d.key)).length}/{groupDocs.length}</span>
                      </button>
                      <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                        {groupDocs.map(dt => {
                          const sel = selectedKeys.has(dt.key);
                          const bdoc = batchDocs.find(b => b.key === dt.key);
                          return (
                            <button key={dt.key}
                              onClick={() => {
                                const next = new Set(selectedKeys);
                                if (sel) next.delete(dt.key); else next.add(dt.key);
                                setSelectedKeys(next);
                              }}
                              className={`flex items-center gap-2 text-right text-xs px-2.5 py-2 border transition-all leading-tight
                                ${sel ? "border-[#1B2B6B]/30 bg-[#1B2B6B]/5 text-[#1B2B6B] font-semibold"
                                      : "border-transparent text-slate-600 hover:border-slate-200"}`}
                              style={{ borderRadius: "0.2rem" }}>
                              {sel ? <CheckSquare size={12} className="text-[#1B2B6B] shrink-0" /> : <Square size={12} className="text-slate-300 shrink-0" />}
                              <span className="flex-1 truncate">{dt.title}</span>
                              {bdoc && (
                                <span className="shrink-0">
                                  {bdoc.status === "generating" && <Loader2 size={11} className="animate-spin text-[#C8973B]" />}
                                  {bdoc.status === "done" && <Check size={11} className="text-green-500" />}
                                  {bdoc.status === "uploading" && <Loader2 size={11} className="animate-spin text-blue-500" />}
                                  {bdoc.status === "uploaded" && <CloudUpload size={11} className="text-green-600" />}
                                  {bdoc.status === "error" && <X size={11} className="text-red-500" />}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  onClick={startBatchGenerate}
                  disabled={batchRunning || selectedKeys.size === 0}
                  className="gap-2 bg-[#1B2B6B] hover:bg-[#1B2B6B]/90"
                >
                  {batchRunning
                    ? <><Loader2 size={14} className="animate-spin" /> جاري التوليد...</>
                    : <><Sparkles size={14} /> توليد {selectedKeys.size} وثيقة</>}
                </Button>
                {batchDocs.some(d => d.status === "done") && !batchRunning && (
                  <Button
                    onClick={uploadAllBatch}
                    className="gap-2 bg-[#C8973B] hover:bg-[#b8872b] text-white"
                  >
                    <CloudUpload size={14} />
                    رفع الكل واعتمادها ({batchDocs.filter(d => d.status === "done").length})
                  </Button>
                )}
                {batchDocs.length > 0 && !batchRunning && (
                  <Button variant="ghost" size="sm" onClick={() => setBatchDocs([])} className="gap-1 text-muted-foreground">
                    <RotateCcw size={13} /> إعادة ضبط
                  </Button>
                )}
              </div>

              {/* Batch results */}
              {batchDocs.length > 0 && (
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-[#1B2B6B]">نتائج التوليد</Label>
                  {batchDocs.map(doc => (
                    <div key={doc.key} className="border border-slate-200 overflow-hidden" style={{ borderRadius: "0.25rem" }}>
                      <div className={`flex items-center gap-2 px-3 py-2 text-xs border-b border-slate-100
                        ${doc.status === "uploaded" ? "bg-green-50" : doc.status === "error" ? "bg-red-50" : "bg-slate-50"}`}>
                        <span className="flex-1 font-semibold text-slate-700">{doc.title}</span>
                        <span className="text-[10px] text-slate-400">{doc.section}</span>
                        <span className="shrink-0">
                          {doc.status === "pending" && <span className="text-slate-400">في الانتظار</span>}
                          {doc.status === "generating" && <span className="flex items-center gap-1 text-[#C8973B]"><Loader2 size={11} className="animate-spin" /> يكتب...</span>}
                          {doc.status === "done" && <span className="flex items-center gap-1 text-green-600"><Check size={11} /> اكتمل</span>}
                          {doc.status === "uploading" && <span className="flex items-center gap-1 text-blue-600"><Loader2 size={11} className="animate-spin" /> يرفع...</span>}
                          {doc.status === "uploaded" && <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-green-700 font-bold hover:underline"><CloudUpload size={11} /> تم الرفع — عرض</a>}
                          {doc.status === "error" && <span className="text-red-500">{doc.errorMsg}</span>}
                        </span>
                      </div>
                      {doc.content && (
                        <textarea value={doc.content}
                          onChange={e => setBatchDocs(prev => prev.map(d => d.key === doc.key ? { ...d, content: e.target.value } : d))}
                          rows={6} dir="rtl" readOnly={doc.status === "generating"}
                          className="w-full text-xs px-3 py-2 bg-white font-mono leading-relaxed focus:outline-none resize-y"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>)}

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
