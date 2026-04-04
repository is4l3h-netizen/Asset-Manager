import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Users, Plus, Trash2, Edit, UserCheck, UserX } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

type Role = "admin" | "editor" | "viewer";
interface CMSUser {
  id: number;
  username: string;
  displayName: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

const RoleBadge = ({ role }: { role: Role }) => {
  const map: Record<Role, { label: string; className: string }> = {
    admin: { label: "مسؤول", className: "bg-red-100 text-red-800" },
    editor: { label: "محرر", className: "bg-blue-100 text-blue-800" },
    viewer: { label: "مشاهد", className: "bg-gray-100 text-gray-800" },
  };
  const { label, className } = map[role];
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${className}`}>{label}</span>;
};

const EMPTY_USER = { username: "", password: "", displayName: "", email: "", role: "editor" as Role };

export default function AdminUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState<CMSUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDialog, setShowDialog] = useState(false);
  const [editUser, setEditUser] = useState<CMSUser | null>(null);
  const [form, setForm] = useState(EMPTY_USER);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await fetch(`${API_BASE}/users`, { headers: { "Authorization": `Bearer ${ADMIN_TOKEN}` } });
    const d = await r.json();
    setUsers(d.users);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditUser(null); setForm(EMPTY_USER); setShowDialog(true); };
  const openEdit = (u: CMSUser) => { setEditUser(u); setForm({ username: u.username, password: "", displayName: u.displayName, email: u.email, role: u.role }); setShowDialog(true); };

  const save = async () => {
    setSaving(true);
    try {
      if (editUser) {
        const body: Record<string, unknown> = { displayName: form.displayName, email: form.email, role: form.role };
        if (form.password) body.password = form.password;
        await fetch(`${API_BASE}/users/${editUser.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
          body: JSON.stringify(body),
        });
        toast({ title: "تم تحديث المستخدم" });
      } else {
        await fetch(`${API_BASE}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
          body: JSON.stringify(form),
        });
        toast({ title: "تم إنشاء المستخدم" });
      }
      setShowDialog(false);
      load();
    } catch {
      toast({ title: "حدث خطأ", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u: CMSUser) => {
    await fetch(`${API_BASE}/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    setUsers(prev => prev.map(x => x.id === u.id ? { ...x, isActive: !x.isActive } : x));
    toast({ title: u.isActive ? "تم تعطيل المستخدم" : "تم تفعيل المستخدم" });
  };

  const deleteUser = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا المستخدم؟")) return;
    await fetch(`${API_BASE}/users/${id}`, { method: "DELETE", headers: { "Authorization": `Bearer ${ADMIN_TOKEN}` } });
    setUsers(prev => prev.filter(u => u.id !== id));
    toast({ title: "تم حذف المستخدم" });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Users size={20} /> إدارة المستخدمين
        </h2>
        <Button onClick={openCreate}><Plus size={16} className="ml-1" /> إضافة مستخدم</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">لا يوجد مستخدمون</div>
          ) : (
            <div className="divide-y">
              {users.map(u => (
                <div key={u.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {u.displayName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{u.displayName}</span>
                        <RoleBadge role={u.role} />
                        {!u.isActive && <span className="text-xs text-red-500">(معطل)</span>}
                      </div>
                      <p className="text-sm text-muted-foreground">{u.email} · @{u.username}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => openEdit(u)}>
                      <Edit size={14} />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => toggleActive(u)}>
                      {u.isActive ? <UserX size={14} className="text-orange-500" /> : <UserCheck size={14} className="text-green-500" />}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => deleteUser(u.id)}>
                      <Trash2 size={14} className="text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent dir="rtl" className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editUser ? "تعديل مستخدم" : "إضافة مستخدم جديد"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {!editUser && (
              <div className="space-y-1">
                <Label>اسم المستخدم</Label>
                <Input value={form.username} onChange={e => setForm(p => ({ ...p, username: e.target.value }))} dir="ltr" />
              </div>
            )}
            <div className="space-y-1">
              <Label>الاسم الكامل</Label>
              <Input value={form.displayName} onChange={e => setForm(p => ({ ...p, displayName: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label>البريد الإلكتروني</Label>
              <Input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} dir="ltr" />
            </div>
            <div className="space-y-1">
              <Label>كلمة المرور {editUser && "(اتركها فارغة للإبقاء على الحالية)"}</Label>
              <Input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} dir="ltr" />
            </div>
            <div className="space-y-1">
              <Label>الصلاحية</Label>
              <Select value={form.role} onValueChange={v => setForm(p => ({ ...p, role: v as Role }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">مسؤول (وصول كامل)</SelectItem>
                  <SelectItem value="editor">محرر (إدارة المحتوى)</SelectItem>
                  <SelectItem value="viewer">مشاهد (قراءة فقط)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowDialog(false)}>إلغاء</Button>
              <Button onClick={save} disabled={saving}>{saving ? "جاري الحفظ..." : "حفظ"}</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
