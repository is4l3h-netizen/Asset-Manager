import { useState, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListNews, useCreateNews, useDeleteNews, useUpdateNews,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Trash2, Edit, Sparkles, Pencil, Loader2,
  ChevronDown, ChevronUp, Wand2, FileText, RotateCcw,
  AlertTriangle, CheckCircle2
} from "lucide-react";
import { format } from "date-fns";
import RichEditor from "./RichEditor";
import ImageUpload from "./ImageUpload";
import { AdminPageHeader } from "./AdminLayout";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN ?? "ertikaz-admin-dev-only";

const NEWS_ANGLES = [
  "تقرير إخباري",
  "بيان صحفي",
  "تقرير ميداني",
  "تحليل وتعليق",
  "حوار وتصريح",
  "إعلان مبادرة",
  "تقرير فعالية",
  "إنجاز وشراكة",
];

const NEWS_CATEGORIES = [
  "بيانات", "تقارير", "فعاليات", "مبادرات", "شراكات",
  "توعية", "إعلانات", "تدريب", "مؤتمرات", "جوائز",
];

type FormData = {
  title: string; content: string; summary: string; category: string;
  imageUrl: string; publishedAt: string; featured: boolean;
  metaTitle: string; metaDescription: string;
};

const emptyForm = (): FormData => ({
  title: "", content: "", summary: "", category: "",
  imageUrl: "", publishedAt: new Date().toISOString(),
  featured: false, metaTitle: "", metaDescription: "",
});

function parseAIOutput(text: string): Partial<FormData> {
  const get = (tag: string) => {
    const m = text.match(new RegExp(`##${tag}##\\s*([\\s\\S]*?)(?=\\n##|$)`));
    return m ? m[1].trim() : "";
  };
  return {
    title: get("TITLE"),
    summary: get("SUMMARY"),
    category: get("CATEGORY"),
    content: get("CONTENT"),
    metaTitle: get("META_TITLE"),
    metaDescription: get("META_DESC"),
  };
}

/* ─────────────── AI Writer Panel ─────────────────────────────────── */
interface AIWriterProps {
  onGenerated: (fields: Partial<FormData>) => void;
  category: string;
  onCategoryChange: (val: string) => void;
}

function AIWriter({ onGenerated, category, onCategoryChange }: AIWriterProps) {
  const { toast } = useToast();
  const [topic, setTopic] = useState("");
  const [angle, setAngle] = useState("");
  const [keywords, setKeywords] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");
  const [showContext, setShowContext] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState<{ msg: string; quota: boolean } | null>(null);
  const abortRef = useRef<(() => void) | null>(null);

  const generate = useCallback(async () => {
    if (!topic.trim()) {
      toast({ title: "أدخل موضوع الخبر أولاً", variant: "destructive" });
      return;
    }
    setGenerating(true);
    setStreamedText("");
    setDone(false);
    setError(null);

    let aborted = false;
    const controller = new AbortController();
    abortRef.current = () => { aborted = true; controller.abort(); };

    try {
      const res = await fetch(`${API_BASE}/news/ai-generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${ADMIN_TOKEN}`,
        },
        body: JSON.stringify({ topic, angle, keywords, category, additionalContext }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "خطأ في الاتصال بالخادم" }));
        setError({ msg: err.error || "حدث خطأ", quota: res.status === 429 });
        return;
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullText = "";

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone || aborted) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";
        for (const part of parts) {
          if (!part.startsWith("data:")) continue;
          try {
            const json = JSON.parse(part.slice(5).trim());
            if (json.error) { setError({ msg: json.error, quota: json.quota }); return; }
            if (json.content) { fullText += json.content; setStreamedText(fullText); }
            if (json.done) { setDone(true); onGenerated(parseAIOutput(fullText)); }
          } catch {}
        }
      }
    } catch (err) {
      if (!aborted) setError({ msg: "حدث خطأ في الاتصال", quota: false });
    } finally {
      setGenerating(false);
      abortRef.current = null;
    }
  }, [topic, angle, keywords, category, additionalContext, onGenerated, toast]);

  const handleReset = () => {
    setStreamedText(""); setDone(false); setError(null);
    setTopic(""); setAngle(""); setKeywords(""); onCategoryChange(""); setAdditionalContext("");
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2 p-3 bg-gradient-to-l from-[#1B2B6B]/5 to-[#C8973B]/5 rounded-xl border border-[#C8973B]/20">
        <Sparkles className="w-4 h-4 text-[#C8973B]" />
        <span className="text-sm font-bold text-[#1B2B6B]">توليد الخبر بالذكاء الاصطناعي</span>
        <span className="text-xs text-muted-foreground mr-auto">سيملأ الحقول تلقائياً عند الانتهاء</span>
      </div>

      {/* Inputs */}
      {!streamedText && !generating && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label className="font-semibold text-sm">موضوع / حدث الخبر <span className="text-red-500">*</span></Label>
            <Input
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="مثال: إطلاق برنامج تدريبي في إدارة الأزمات بالتعاون مع وزارة الداخلية"
              className="h-10"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="font-semibold text-sm">الزاوية الإعلامية</Label>
              <select
                value={angle}
                onChange={e => setAngle(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-[#1B2B6B]/20"
              >
                <option value="">اختر الزاوية...</option>
                {NEWS_ANGLES.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="font-semibold text-sm">التصنيف</Label>
              <select
                value={category}
                onChange={e => onCategoryChange(e.target.value)}
                className="w-full h-10 px-3 text-sm border border-input rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-[#1B2B6B]/20"
              >
                <option value="">اختر التصنيف...</option>
                {NEWS_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="font-semibold text-sm">الكلمات المفتاحية</Label>
            <Input
              value={keywords}
              onChange={e => setKeywords(e.target.value)}
              placeholder="مثال: إدارة الأزمات، التدريب، الشراكات الحكومية"
              className="h-9"
            />
          </div>

          {/* Additional context toggle */}
          <button
            type="button"
            onClick={() => setShowContext(v => !v)}
            className="flex items-center gap-1.5 text-xs text-[#1B2B6B] font-medium hover:underline"
          >
            {showContext ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            معلومات ومعطيات إضافية (اختياري)
          </button>

          {showContext && (
            <Textarea
              value={additionalContext}
              onChange={e => setAdditionalContext(e.target.value)}
              placeholder="أضف هنا أي معطيات تريد توظيفها: أرقام، اقتباسات، أسماء أشخاص، تواريخ..."
              rows={3}
              className="text-sm"
            />
          )}

          <Button
            type="button"
            onClick={generate}
            className="w-full bg-[#1B2B6B] hover:bg-[#0b1a3e] text-white font-bold gap-2"
          >
            <Wand2 className="w-4 h-4" />
            توليد الخبر
          </Button>
        </div>
      )}

      {/* Generating state */}
      {generating && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-[#1B2B6B]">
              <Loader2 className="w-4 h-4 animate-spin" />
              جاري صياغة الخبر...
            </div>
            <button
              type="button"
              onClick={() => { abortRef.current?.(); setGenerating(false); }}
              className="text-xs text-red-500 hover:underline"
            >
              إيقاف
            </button>
          </div>
          <div className="bg-[#f8f9fc] border rounded-xl p-4 max-h-48 overflow-y-auto text-sm text-gray-700 font-mono whitespace-pre-wrap leading-relaxed">
            {streamedText || <span className="text-gray-400 animate-pulse">●●●</span>}
          </div>
        </div>
      )}

      {/* Done state */}
      {done && !generating && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-xl">
            <CheckCircle2 className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-800">تم ملء الحقول تلقائياً ✓</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="mr-auto h-7 text-xs gap-1"
            >
              <RotateCcw className="w-3 h-3" /> توليد آخر
            </Button>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className={`flex items-start gap-2 p-3 rounded-xl border text-sm ${error.quota ? "bg-amber-50 border-amber-200 text-amber-800" : "bg-red-50 border-red-200 text-red-700"}`}>
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium">{error.quota ? "نفدت حصة API" : "خطأ في التوليد"}</p>
            <p className="text-xs mt-0.5">{error.msg}</p>
          </div>
          <button type="button" onClick={() => setError(null)} className="mr-auto text-xs hover:underline">إغلاق</button>
        </div>
      )}
    </div>
  );
}

/* ─────────────── Main NewsAdmin Component ─────────────────────────── */
export default function AdminNews() {
  const { data: news } = useListNews({ limit: 100 });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [mode, setMode] = useState<"manual" | "ai">("manual");
  const [formData, setFormData] = useState<FormData>(emptyForm());
  const [extracting, setExtracting] = useState(false);

  const reset = () => { setFormData(emptyForm()); setMode("manual"); };

  const deleteMutation = useDeleteNews({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/news"] }); toast({ title: "تم الحذف بنجاح" }); } }
  });
  const createMutation = useCreateNews({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/news"] }); toast({ title: "تمت الإضافة بنجاح" }); setIsOpen(false); reset(); } }
  });
  const updateMutation = useUpdateNews({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/news"] }); toast({ title: "تم التحديث بنجاح" }); setIsOpen(false); setEditItem(null); reset(); } }
  });

  const openEdit = (a: any) => {
    setEditItem(a);
    setFormData({ title: a.title || "", content: a.content || "", summary: a.summary || "", category: a.category || "", imageUrl: a.imageUrl || "", publishedAt: a.publishedAt || new Date().toISOString(), featured: a.featured || false, metaTitle: a.metaTitle || "", metaDescription: a.metaDescription || "" });
    setMode("manual");
    setIsOpen(true);
  };
  const openCreate = () => { setEditItem(null); reset(); setIsOpen(true); };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    editItem ? updateMutation.mutate({ id: editItem.id, data: formData }) : createMutation.mutate({ data: formData });
  };

  const handleAIGenerated = (fields: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...fields }));
    setMode("manual");
  };

  const handleExtractFields = async () => {
    if (!formData.content.trim()) {
      toast({ title: "أضف المحتوى أولاً لاستخراج الحقول", variant: "destructive" });
      return;
    }
    setExtracting(true);
    try {
      const res = await fetch(`${API_BASE}/news/ai-extract-fields`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
        body: JSON.stringify({ content: formData.content, title: formData.title }),
      });
      const data = await res.json();
      if (!res.ok) { toast({ title: data.error || "فشل الاستخراج", variant: "destructive" }); return; }
      const { fields } = data;
      setFormData(prev => ({
        ...prev,
        title: fields.title || prev.title,
        summary: fields.summary || prev.summary,
        category: fields.category || prev.category,
        metaTitle: fields.metaTitle || prev.metaTitle,
        metaDescription: fields.metaDescription || prev.metaDescription,
      }));
      toast({ title: "✓ تم استخراج الحقول بنجاح بالذكاء الاصطناعي" });
    } catch {
      toast({ title: "حدث خطأ في الاتصال", variant: "destructive" });
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div>
      <AdminPageHeader
        title="المركز الإعلامي"
        subtitle={`${news?.items.length ?? 0} خبر ومقالة`}
        action={
          <Button onClick={openCreate} className="bg-[#C8973B] hover:bg-[#b8872b] text-white rounded-xl px-5 font-bold shadow-lg shadow-[#C8973B]/20">
            <Plus className="w-4 h-4 ml-2" /> إضافة خبر
          </Button>
        }
      />

      <Dialog open={isOpen} onOpenChange={v => { setIsOpen(v); if (!v) { setEditItem(null); reset(); } }}>
        <DialogContent dir="rtl" className="max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-bold">
                {editItem ? "تعديل الخبر" : "إضافة خبر جديد"}
              </DialogTitle>
              {/* Mode switcher */}
              {!editItem && (
                <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setMode("manual")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${mode === "manual" ? "bg-white shadow text-[#1B2B6B]" : "text-gray-500 hover:text-gray-700"}`}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    يدوي
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("ai")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${mode === "ai" ? "bg-white shadow text-[#C8973B]" : "text-gray-500 hover:text-gray-700"}`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    ذكاء اصطناعي
                  </button>
                </div>
              )}
            </div>
          </DialogHeader>

          <div className="space-y-5 mt-2">
            {/* AI Writer panel */}
            {mode === "ai" && !editItem && (
              <div className="border border-[#C8973B]/30 rounded-2xl p-4 bg-gradient-to-br from-white to-[#fffbf4]">
                  <AIWriter
                  onGenerated={handleAIGenerated}
                  category={formData.category}
                  onCategoryChange={v => setFormData(p => ({ ...p, category: v }))}
                />
              </div>
            )}

            {/* Manual form — always shown in edit, shown after AI fills or when manual mode */}
            {(mode === "manual" || editItem) && (
              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                {/* AI extract button — shown when there's content */}
                {!editItem && formData.content && (
                  <button
                    type="button"
                    onClick={handleExtractFields}
                    disabled={extracting}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border-2 border-dashed border-[#C8973B]/40 rounded-xl text-sm font-medium text-[#C8973B] hover:bg-[#C8973B]/5 transition-all disabled:opacity-60"
                  >
                    {extracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                    {extracting ? "جاري استخراج الحقول..." : "استخرج الحقول من المحتوى بالذكاء الاصطناعي"}
                  </button>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {/* Title */}
                  <div className="space-y-1.5 col-span-2">
                    <Label className="font-semibold text-sm">عنوان الخبر <span className="text-red-500">*</span></Label>
                    <Input
                      value={formData.title}
                      onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                      placeholder="عنوان واضح وجذاب..."
                      className="h-10 font-medium"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label className="font-semibold text-sm">التصنيف <span className="text-red-500">*</span></Label>
                      {!editItem && (
                        <span className="flex items-center gap-1 text-[10px] text-[#C8973B] font-medium">
                          <Sparkles className="w-3 h-3" />
                          مرتبط بوضع الذكاء الاصطناعي
                        </span>
                      )}
                    </div>
                    <div className="relative">
                      <Input
                        value={formData.category}
                        onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}
                        placeholder="بيانات / فعاليات / مبادرات..."
                        className="h-10"
                        list="cat-suggestions"
                      />
                      <datalist id="cat-suggestions">
                        {NEWS_CATEGORIES.map(c => <option key={c} value={c} />)}
                      </datalist>
                    </div>
                  </div>

                  {/* Date */}
                  <div className="space-y-1.5">
                    <Label className="font-semibold text-sm">تاريخ النشر</Label>
                    <Input
                      type="date"
                      value={formData.publishedAt.substring(0, 10)}
                      onChange={e => setFormData(p => ({ ...p, publishedAt: new Date(e.target.value).toISOString() }))}
                      dir="ltr"
                      className="h-10"
                    />
                  </div>

                  {/* Summary */}
                  <div className="space-y-1.5 col-span-2">
                    <Label className="font-semibold text-sm">الملخص التحريري <span className="text-red-500">*</span></Label>
                    <Textarea
                      value={formData.summary}
                      onChange={e => setFormData(p => ({ ...p, summary: e.target.value }))}
                      placeholder="يجيب على: من؟ ماذا؟ متى؟ أين؟ لماذا؟ — 2 إلى 3 جمل"
                      rows={2}
                    />
                  </div>
                </div>

                {/* Content */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label className="font-semibold text-sm">المحتوى الكامل <span className="text-red-500">*</span></Label>
                    {editItem && formData.content && (
                      <button
                        type="button"
                        onClick={handleExtractFields}
                        disabled={extracting}
                        className="flex items-center gap-1 text-xs text-[#C8973B] hover:underline font-medium"
                      >
                        {extracting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                        ملء الحقول بالذكاء الاصطناعي
                      </button>
                    )}
                  </div>
                  <RichEditor
                    value={formData.content}
                    onChange={v => setFormData(p => ({ ...p, content: v }))}
                    placeholder="اكتب محتوى الخبر هنا..."
                  />
                </div>

                {/* Image */}
                <div className="space-y-1.5">
                  <Label className="font-semibold text-sm">صورة الخبر</Label>
                  <ImageUpload value={formData.imageUrl} onChange={url => setFormData(p => ({ ...p, imageUrl: url }))} />
                </div>

                {/* Featured */}
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={formData.featured}
                    onChange={e => setFormData(p => ({ ...p, featured: e.target.checked }))}
                    className="w-4 h-4 accent-[#C8973B]"
                  />
                  <Label htmlFor="featured" className="cursor-pointer text-sm">تمييز الخبر (يظهر في الصفحة الرئيسية)</Label>
                </div>

                {/* SEO */}
                <div className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                  <h4 className="font-bold text-sm text-gray-700 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-[#C8973B]" />
                    إعدادات SEO
                  </h4>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-gray-600">عنوان الصفحة</Label>
                      <Input
                        value={formData.metaTitle}
                        onChange={e => setFormData(p => ({ ...p, metaTitle: e.target.value }))}
                        placeholder="عنوان SEO (أقل من 60 حرفاً)..."
                        className="h-9 text-sm"
                      />
                      <p className="text-[10px] text-gray-400">{formData.metaTitle.length}/60 حرف</p>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs font-medium text-gray-600">وصف الصفحة</Label>
                      <Textarea
                        value={formData.metaDescription}
                        onChange={e => setFormData(p => ({ ...p, metaDescription: e.target.value }))}
                        placeholder="وصف SEO (أقل من 160 حرفاً)..."
                        rows={2}
                        className="text-sm"
                      />
                      <p className="text-[10px] text-gray-400">{formData.metaDescription.length}/160 حرف</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-1">
                  <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>إلغاء</Button>
                  <Button
                    type="submit"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    className="bg-[#C8973B] hover:bg-[#b8872b] text-white rounded-xl min-w-24 font-bold"
                  >
                    {createMutation.isPending || updateMutation.isPending ? "جاري الحفظ..." : "حفظ الخبر"}
                  </Button>
                </div>
              </form>
            )}

            {/* When AI mode active and no content filled yet — show prompt */}
            {mode === "ai" && !editItem && !formData.title && (
              <div className="text-center py-4 text-xs text-muted-foreground border-t border-dashed">
                أو
                <button
                  type="button"
                  onClick={() => setMode("manual")}
                  className="text-[#1B2B6B] font-medium hover:underline mr-1"
                >
                  اكتب الخبر يدوياً
                </button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Table */}
      <Card className="border-0 shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50/70">
              <TableHead className="text-right font-semibold text-gray-700">عنوان الخبر</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">التصنيف</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">تاريخ النشر</TableHead>
              <TableHead className="text-right font-semibold text-gray-700">مميز</TableHead>
              <TableHead className="text-right font-semibold text-gray-700 w-24">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {news?.items.map(article => (
              <TableRow key={article.id} className="hover:bg-gray-50/50">
                <TableCell className="font-medium text-gray-900 max-w-xs">
                  <span className="line-clamp-1">{article.title}</span>
                </TableCell>
                <TableCell>
                  {article.category && (
                    <Badge variant="outline" className="text-xs font-medium">{article.category}</Badge>
                  )}
                </TableCell>
                <TableCell className="text-gray-500 text-sm" dir="ltr">
                  {format(new Date(article.publishedAt), "dd/MM/yyyy")}
                </TableCell>
                <TableCell>
                  {article.featured
                    ? <Badge className="bg-amber-100 text-amber-800 border-0 text-xs">مميز</Badge>
                    : <span className="text-gray-300 text-sm">—</span>
                  }
                </TableCell>
                <TableCell>
                  <div className="flex gap-1.5">
                    <Button variant="outline" size="sm" onClick={() => openEdit(article)} className="h-8 w-8 p-0">
                      <Edit className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 p-0 text-red-500 border-red-200 hover:bg-red-50"
                      onClick={() => { if (confirm("هل تريد حذف هذا الخبر نهائياً؟")) deleteMutation.mutate({ id: article.id }); }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {!news?.items.length && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-gray-400">لا توجد أخبار بعد</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
