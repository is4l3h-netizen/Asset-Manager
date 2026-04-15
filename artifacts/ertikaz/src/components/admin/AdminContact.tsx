import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Mail, Trash2, Eye, CheckCheck, Clock, Send, X, CornerUpLeft } from "lucide-react";
import { AdminPageHeader } from "./AdminLayout";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN ?? "ertikaz-admin-dev-only";

type MessageStatus = "unread" | "read" | "replied";

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt: string;
}

async function fetchMessages(): Promise<ContactMessage[]> {
  const r = await fetch(`${API_BASE}/contact/messages`, {
    headers: { "Authorization": `Bearer ${ADMIN_TOKEN}` },
  });
  const d = await r.json();
  return d.messages;
}

async function updateStatus(id: number, status: MessageStatus): Promise<void> {
  await fetch(`${API_BASE}/contact/messages/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
    body: JSON.stringify({ status }),
  });
}

async function deleteMessage(id: number): Promise<void> {
  await fetch(`${API_BASE}/contact/messages/${id}`, {
    method: "DELETE",
    headers: { "Authorization": `Bearer ${ADMIN_TOKEN}` },
  });
}

const STATUS_STYLES: Record<MessageStatus, string> = {
  unread: "bg-blue-100 text-blue-700",
  read: "bg-slate-100 text-slate-600",
  replied: "bg-emerald-100 text-emerald-700",
};

const STATUS_LABELS: Record<MessageStatus, string> = {
  unread: "غير مقروءة",
  read: "مقروءة",
  replied: "تم الرد",
};

const FILTERS = [
  { value: "all", label: "الكل" },
  { value: "unread", label: "غير مقروءة" },
  { value: "read", label: "مقروءة" },
  { value: "replied", label: "تم الرد" },
] as const;

export default function AdminContact() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<MessageStatus | "all">("all");
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [replySending, setReplySending] = useState(false);

  const load = async () => {
    setLoading(true);
    const msgs = await fetchMessages();
    setMessages(msgs);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStatus = async (id: number, status: MessageStatus) => {
    await updateStatus(id, status);
    setMessages(prev => prev.map(m => m.id === id ? { ...m, status } : m));
    if (selected?.id === id) setSelected(prev => prev ? { ...prev, status } : null);
    toast({ title: "تم تحديث الحالة" });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه الرسالة؟")) return;
    await deleteMessage(id);
    setMessages(prev => prev.filter(m => m.id !== id));
    if (selected?.id === id) setSelected(null);
    toast({ title: "تم حذف الرسالة" });
  };

  const handleSendReply = async () => {
    if (!selected || !replyText.trim()) return;
    setReplySending(true);
    try {
      const r = await fetch(`${API_BASE}/contact/messages/${selected.id}/reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
        body: JSON.stringify({
          subject: `رد على: ${selected.subject}`,
          body: replyText.trim().replace(/\n/g, "<br>"),
        }),
      });
      if (r.ok) {
        toast({ title: "تم إرسال الرد بنجاح", description: `إلى: ${selected.email}` });
        setReplyText("");
        setReplyOpen(false);
        await handleStatus(selected.id, "replied");
      } else {
        const err = await r.json().catch(() => ({}));
        toast({ title: "تعذّر إرسال الرد", description: err.error || "تحقق من إعدادات SMTP في لوحة التحكم", variant: "destructive" });
      }
    } finally {
      setReplySending(false);
    }
  };

  const openReply = (msg: ContactMessage) => {
    setSelected(msg);
    setReplyText(`السيد/ة ${msg.name} المحترم/ة،\n\nشكراً لتواصلك مع جمعية ارتكاز لإدارة المخاطر والأزمات.\n\n`);
    setReplyOpen(true);
  };

  const filtered = filter === "all" ? messages : messages.filter(m => m.status === filter);
  const unreadCount = messages.filter(m => m.status === "unread").length;

  return (
    <div dir="rtl">
      <div className="flex items-start justify-between mb-8">
        <AdminPageHeader
          title="صندوق الرسائل"
          subtitle={`${messages.length} رسالة — ${unreadCount} غير مقروءة`}
        />
        {unreadCount > 0 && (
          <span className="mt-2 bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">{unreadCount} جديد</span>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex items-center gap-1 mb-6 bg-[#F2F3F6] p-1.5 rounded-xl w-fit">
        {FILTERS.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value as any)}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
              filter === f.value ? "bg-white shadow-sm text-[#C8973B]" : "text-slate-500 hover:text-[#1B2B6B]"
            }`}
          >
            {f.label}
            {f.value === "unread" && unreadCount > 0 && (
              <span className="mr-1.5 bg-red-500 text-white text-[10px] rounded-full px-1.5">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Messages list */}
        <div className="lg:col-span-2 space-y-2.5">
          {loading ? (
            <div className="flex items-center justify-center py-16">
              <div className="w-7 h-7 rounded-full border-2 border-[#C8973B] border-t-transparent animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <Mail className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">لا توجد رسائل</p>
            </div>
          ) : filtered.map(msg => (
            <div
              key={msg.id}
              onClick={() => { setSelected(msg); if (msg.status === "unread") handleStatus(msg.id, "read"); }}
              className={`cursor-pointer bg-white rounded-2xl p-4 shadow-[0_2px_12px_rgba(27,43,107,0.05)] hover:shadow-[0_4px_20px_rgba(27,43,107,0.10)] transition-all ${
                selected?.id === msg.id ? "ring-2 ring-[#C8973B]" : ""
              } ${msg.status === "unread" ? "border-r-4 border-r-[#1B2B6B]" : ""}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="font-black text-[#1B2B6B] text-sm truncate">{msg.name}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${STATUS_STYLES[msg.status]}`}>
                      {STATUS_LABELS[msg.status]}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 truncate">{msg.subject}</p>
                  <p className="text-xs text-slate-400 mt-1">{new Date(msg.createdAt).toLocaleDateString("ar-SA")}</p>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); handleDelete(msg.id); }}
                  className="w-7 h-7 rounded-full hover:bg-red-50 flex items-center justify-center text-slate-300 hover:text-red-400 transition-colors shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Message detail */}
        <div className="lg:col-span-3">
          {selected ? (
            <div className="bg-white rounded-2xl p-6 shadow-[0_2px_24px_rgba(27,43,107,0.06)] sticky top-24">
              <h3 className="text-lg font-black text-[#1B2B6B] mb-5">{selected.subject}</h3>

              <div className="grid grid-cols-2 gap-4 mb-5">
                {[
                  { label: "المرسل", value: selected.name },
                  { label: "البريد الإلكتروني", value: selected.email, link: `mailto:${selected.email}` },
                  ...(selected.phone ? [{ label: "الهاتف", value: selected.phone, link: `tel:${selected.phone}` }] : []),
                  { label: "التاريخ", value: new Date(selected.createdAt).toLocaleString("ar-SA") },
                ].map(field => (
                  <div key={field.label}>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">{field.label}</p>
                    {field.link ? (
                      <a href={field.link} className="text-sm font-bold text-[#1B2B6B] hover:text-[#C8973B] transition-colors">{field.value}</a>
                    ) : (
                      <p className="text-sm font-bold text-[#1B2B6B]">{field.value}</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="bg-[#F4F5F8] rounded-xl p-4 mb-5">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">الرسالة</p>
                <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">{selected.message}</p>
              </div>

              <div className="flex gap-2.5">
                <button
                  onClick={() => openReply(selected)}
                  className="flex items-center gap-2 px-4 py-2 bg-[#1B2B6B] text-white text-sm font-bold rounded-xl hover:bg-[#152258] transition-colors"
                >
                  <CornerUpLeft className="w-3.5 h-3.5" /> رد بالبريد
                </button>
                <button
                  onClick={() => handleStatus(selected.id, "replied")}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 text-sm font-bold rounded-xl hover:bg-emerald-100 transition-colors"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> تم الرد
                </button>
                <button
                  onClick={() => handleDelete(selected.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 text-sm font-bold rounded-xl hover:bg-red-100 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-72 bg-white rounded-2xl shadow-[0_2px_16px_rgba(27,43,107,0.05)]">
              <Eye className="w-12 h-12 text-slate-200 mb-3" />
              <p className="text-sm text-slate-400">اختر رسالة لعرضها</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Reply Modal ─────────────────────────────────────────────── */}
      {replyOpen && selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" dir="rtl">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-black text-[#1B2B6B]">الرد على الرسالة</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  إلى: <span className="font-bold text-[#1B2B6B]">{selected.name}</span>{" "}
                  &lt;{selected.email}&gt;
                </p>
              </div>
              <button onClick={() => setReplyOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Original message */}
            <div className="px-6 pt-5">
              <div className="bg-[#F2F3F6] rounded-xl p-4 mb-4">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-2">
                  الرسالة الأصلية — {selected.subject}
                </p>
                <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed line-clamp-4">
                  {selected.message}
                </p>
              </div>

              {/* Reply text */}
              <div className="mb-4">
                <label className="block text-xs font-black text-slate-500 uppercase tracking-wider mb-2">نص الرد</label>
                <textarea
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  rows={8}
                  dir="rtl"
                  placeholder="اكتب ردك هنا..."
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#C8973B]/30 focus:border-[#C8973B] transition-colors resize-none leading-relaxed"
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-5">
                <p className="text-xs text-amber-700">
                  ⚠️ سيتم إرسال الرد عبر خادم البريد المضبوط في إعدادات البريد (SMTP). تأكد من ضبط الإعدادات أولاً.
                </p>
              </div>
            </div>

            {/* Footer buttons */}
            <div className="flex gap-3 px-6 pb-6">
              <button
                onClick={handleSendReply}
                disabled={replySending || !replyText.trim()}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#1B2B6B] text-white font-bold rounded-xl hover:bg-[#152258] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {replySending ? (
                  <div className="w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {replySending ? "جاري الإرسال..." : "إرسال الرد"}
              </button>
              <button
                onClick={() => setReplyOpen(false)}
                className="px-6 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
