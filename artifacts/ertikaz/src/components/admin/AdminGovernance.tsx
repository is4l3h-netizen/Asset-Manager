import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { FolderOpen, Plus, Trash2, Edit, FileText, ChevronDown, ChevronUp, Upload } from "lucide-react";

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

async function fetchSections(): Promise<GovernanceSection[]> {
  const r = await fetch(`${API_BASE}/governance/sections`);
  return r.json();
}

export default function AdminGovernance() {
  const { toast } = useToast();
  const [sections, setSections] = useState<GovernanceSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showSectionDialog, setShowSectionDialog] = useState(false);
  const [editSection, setEditSection] = useState<GovernanceSection | null>(null);
  const [sectionForm, setSectionForm] = useState({ year: new Date().getFullYear(), name: "", description: "" });
  const [showFileDialog, setShowFileDialog] = useState(false);
  const [fileSectionId, setFileSectionId] = useState<number | null>(null);
  const [fileForm, setFileForm] = useState({ title: "", fileUrl: "", fileType: "pdf" });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const data = await fetchSections();
    setSections(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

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
    setSaving(true);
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
      setSaving(false);
    }
  };

  const deleteSection = async (id: number) => {
    if (!confirm("هل تريد حذف هذا القسم وجميع ملفاته؟")) return;
    await fetch(`${API_BASE}/governance/sections/${id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${ADMIN_TOKEN}` },
    });
    setSections(prev => prev.filter(s => s.id !== id));
    toast({ title: "تم الحذف" });
  };

  const openAddFile = (sectionId: number) => {
    setFileSectionId(sectionId);
    setFileForm({ title: "", fileUrl: "", fileType: "pdf" });
    setShowFileDialog(true);
  };

  const uploadFile = async (file: File) => {
    setUploading(true);
    try {
      const resp = await fetch(`${API_BASE}/storage/uploads/request-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type, isPublic: true }),
      });
      const { uploadURL, objectPath } = await resp.json();
      await fetch(uploadURL, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      const fileUrl = `${API_BASE}/storage/public-objects/${objectPath}`;
      const ext = file.name.split(".").pop()?.toLowerCase() || "pdf";
      setFileForm(prev => ({ ...prev, fileUrl, fileType: ext, title: prev.title || file.name.replace(`.${ext}`, "") }));
    } catch {
      toast({ title: "فشل رفع الملف", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const saveFile = async () => {
    if (!fileSectionId || !fileForm.title || !fileForm.fileUrl) return;
    setSaving(true);
    try {
      await fetch(`${API_BASE}/governance/sections/${fileSectionId}/files`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
        body: JSON.stringify(fileForm),
      });
      toast({ title: "تم إضافة الملف" });
      setShowFileDialog(false);
      load();
    } catch {
      toast({ title: "حدث خطأ", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const deleteFile = async (sectionId: number, fileId: number) => {
    if (!confirm("هل تريد حذف هذا الملف؟")) return;
    await fetch(`${API_BASE}/governance/sections/${sectionId}/files/${fileId}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${ADMIN_TOKEN}` },
    });
    setSections(prev => prev.map(s => s.id === sectionId
      ? { ...s, files: s.files.filter(f => f.id !== fileId) }
      : s
    ));
    toast({ title: "تم حذف الملف" });
  };

  const years = [...new Set(sections.map(s => s.year))].sort((a, b) => b - a);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <FolderOpen size={20} /> إدارة الحوكمة
        </h2>
        <Button onClick={openCreateSection}><Plus size={16} className="ml-1" /> إضافة قسم</Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
      ) : sections.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <FolderOpen size={40} className="mx-auto mb-3 opacity-30" />
            <p>لا توجد أقسام. ابدأ بإضافة قسم جديد.</p>
          </CardContent>
        </Card>
      ) : years.map(year => (
        <div key={year}>
          <h3 className="text-lg font-bold text-primary mb-2 flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">{year}</span>
            السنة {year}
          </h3>
          <div className="space-y-2 mr-4">
            {sections.filter(s => s.year === year).map(section => (
              <Card key={section.id}>
                <CardHeader className="py-3 px-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 cursor-pointer" onClick={() => setExpandedId(expandedId === section.id ? null : section.id)}>
                      {expandedId === section.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      <CardTitle className="text-base">{section.name}</CardTitle>
                      <span className="text-xs text-muted-foreground">({section.files.length} ملف)</span>
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => openAddFile(section.id)}>
                        <Plus size={14} className="ml-1" /> ملف
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => openEditSection(section)}>
                        <Edit size={14} />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => deleteSection(section.id)}>
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                {expandedId === section.id && (
                  <CardContent className="pt-0 pb-3">
                    {section.description && (
                      <p className="text-sm text-muted-foreground mb-3">{section.description}</p>
                    )}
                    {section.files.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-3">لا توجد ملفات</p>
                    ) : (
                      <div className="space-y-2">
                        {section.files.map(file => (
                          <div key={file.id} className="flex items-center justify-between p-2 bg-muted/40 rounded-lg">
                            <div className="flex items-center gap-2">
                              <FileText size={14} className="text-primary" />
                              <a href={file.fileUrl} target="_blank" rel="noopener" className="text-sm hover:underline hover:text-primary">
                                {file.title}
                              </a>
                              <span className="text-xs uppercase text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                                {file.fileType}
                              </span>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => deleteFile(section.id, file.id)}>
                              <Trash2 size={12} className="text-red-500" />
                            </Button>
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
      ))}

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
                min={2000}
                max={2100}
                dir="ltr"
              />
            </div>
            <div className="space-y-1">
              <Label>اسم القسم</Label>
              <Input value={sectionForm.name} onChange={e => setSectionForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>الوصف (اختياري)</Label>
              <Input value={sectionForm.description} onChange={e => setSectionForm(p => ({ ...p, description: e.target.value }))} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowSectionDialog(false)}>إلغاء</Button>
              <Button onClick={saveSection} disabled={saving}>{saving ? "جاري الحفظ..." : "حفظ"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showFileDialog} onOpenChange={setShowFileDialog}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة ملف</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label>اسم الملف</Label>
              <Input value={fileForm.title} onChange={e => setFileForm(p => ({ ...p, title: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>رفع الملف</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => {
                    const input = document.createElement("input");
                    input.type = "file";
                    input.accept = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.png,.jpeg";
                    input.onchange = () => { const f = input.files?.[0]; if (f) uploadFile(f); };
                    input.click();
                  }}
                >
                  <Upload size={14} className="ml-1" />
                  {uploading ? "جاري الرفع..." : "اختر ملف"}
                </Button>
                {fileForm.fileUrl && <span className="text-green-600 text-sm flex items-center">✓ تم الرفع</span>}
              </div>
            </div>
            <div className="space-y-1">
              <Label>أو أدخل رابط الملف مباشرة</Label>
              <Input value={fileForm.fileUrl} onChange={e => setFileForm(p => ({ ...p, fileUrl: e.target.value }))} dir="ltr" placeholder="https://..." />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowFileDialog(false)}>إلغاء</Button>
              <Button onClick={saveFile} disabled={saving || uploading || !fileForm.title || !fileForm.fileUrl}>
                {saving ? "جاري الحفظ..." : "إضافة"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
