import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Mail, Trash2, Eye, CheckCheck, Clock } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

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

const StatusBadge = ({ status }: { status: MessageStatus }) => {
  const map: Record<MessageStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
    unread: { label: "غير مقروءة", variant: "default" },
    read: { label: "مقروءة", variant: "secondary" },
    replied: { label: "تم الرد", variant: "outline" },
  };
  const { label, variant } = map[status];
  return <Badge variant={variant}>{label}</Badge>;
};

export default function AdminContact() {
  const { toast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<MessageStatus | "all">("all");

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

  const filtered = filter === "all" ? messages : messages.filter(m => m.status === filter);
  const unreadCount = messages.filter(m => m.status === "unread").length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Mail size={20} /> صندوق الرسائل
          {unreadCount > 0 && (
            <Badge className="bg-red-500">{unreadCount}</Badge>
          )}
        </h2>
      </div>

      <div className="flex gap-2">
        {(["all", "unread", "read", "replied"] as const).map(f => (
          <Button
            key={f}
            variant={filter === f ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(f)}
          >
            {f === "all" ? "الكل" : f === "unread" ? "غير مقروءة" : f === "read" ? "مقروءة" : "تم الرد"}
            {f === "unread" && unreadCount > 0 && (
              <span className="mr-1 bg-red-500 text-white text-xs rounded-full px-1">{unreadCount}</span>
            )}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">لا توجد رسائل</div>
          ) : filtered.map(msg => (
            <Card
              key={msg.id}
              className={`cursor-pointer transition-all ${selected?.id === msg.id ? "border-primary shadow-md" : ""} ${msg.status === "unread" ? "border-r-4 border-r-blue-500" : ""}`}
              onClick={() => { setSelected(msg); if (msg.status === "unread") handleStatus(msg.id, "read"); }}
            >
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-sm truncate">{msg.name}</span>
                      <StatusBadge status={msg.status} />
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{msg.subject}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {new Date(msg.createdAt).toLocaleDateString("ar-SA")}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-500 p-1 h-auto"
                    onClick={e => { e.stopPropagation(); handleDelete(msg.id); }}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div>
          {selected ? (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{selected.subject}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">المرسل:</span>
                    <p className="font-medium">{selected.name}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">البريد:</span>
                    <a href={`mailto:${selected.email}`} className="text-primary hover:underline block">{selected.email}</a>
                  </div>
                  {selected.phone && (
                    <div>
                      <span className="text-muted-foreground">الهاتف:</span>
                      <a href={`tel:${selected.phone}`} className="block">{selected.phone}</a>
                    </div>
                  )}
                  <div>
                    <span className="text-muted-foreground">التاريخ:</span>
                    <p>{new Date(selected.createdAt).toLocaleString("ar-SA")}</p>
                  </div>
                </div>
                <div className="border-t pt-3">
                  <p className="text-sm text-muted-foreground mb-1">الرسالة:</p>
                  <p className="text-sm whitespace-pre-wrap bg-muted/40 p-3 rounded">{selected.message}</p>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button size="sm" variant="outline" onClick={() => window.open(`mailto:${selected.email}?subject=رد: ${selected.subject}`)}>
                    <Mail size={14} className="ml-1" /> رد بالبريد
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleStatus(selected.id, "replied")}>
                    <CheckCheck size={14} className="ml-1" /> تم الرد
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(selected.id)}>
                    <Trash2 size={14} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-muted-foreground border rounded-lg">
              <Eye size={32} className="mb-2 opacity-30" />
              <p className="text-sm">اختر رسالة لعرضها</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
