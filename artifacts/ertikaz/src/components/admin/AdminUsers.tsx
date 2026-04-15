import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Plus, Trash2, Edit, UserCheck, UserX, Shield, Mail, KeyRound } from "lucide-react";
import { AdminPageHeader, AdminCard, stitchInputCls } from "./AdminLayout";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN ?? "ertikaz-admin-dev-only";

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

const ROLE_MAP: Record<Role, { label: string; color: string; bg: string }> = {
  admin:  { label: "مسؤول كامل",  color: "#ba1a1a", bg: "rgba(186,26,26,0.07)" },
  editor: { label: "محرر محتوى", color: "#1B2B6B", bg: "rgba(27,43,107,0.07)" },
  viewer: { label: "مشاهد فقط",  color: "#374151", bg: "rgba(55,65,81,0.07)"  },
};

const EMPTY = { username: "", password: "", displayName: "", email: "", role: "editor" as Role };

export default function AdminUsers() {
  const { toast } = useToast();
  const [users, setUsers] = useState<CMSUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editUser, setEditUser] = useState<CMSUser | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch(`${API_BASE}/users`, {
        headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
      });
      const d = await r.json();
      setUsers(d.users ?? []);
    } catch {
      toast({ title: "خطأ في تحميل المستخدمين", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditUser(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (u: CMSUser) => {
    setEditUser(u);
    setForm({ username: u.username, password: "", displayName: u.displayName, email: u.email, role: u.role });
    setOpen(true);
  };

  const save = async () => {
    if (!form.displayName.trim() || !form.email.trim()) {
      toast({ title: "الاسم والبريد مطلوبان", variant: "destructive" });
      return;
    }
    if (!editUser && !form.password) {
      toast({ title: "كلمة المرور مطلوبة للمستخدم الجديد", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      if (editUser) {
        const body: Record<string, unknown> = {
          displayName: form.displayName,
          email: form.email,
          role: form.role,
        };
        if (form.password) body.password = form.password;
        const r = await fetch(`${API_BASE}/users/${editUser.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${ADMIN_TOKEN}` },
          body: JSON.stringify(body),
        });
        if (!r.ok) throw new Error();
        toast({ title: "تم تحديث المستخدم بنجاح" });
      } else {
        const r = await fetch(`${API_BASE}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${ADMIN_TOKEN}` },
          body: JSON.stringify(form),
        });
        if (!r.ok) {
          const err = await r.json().catch(() => ({}));
          toast({ title: "فشل إنشاء المستخدم", description: err.error || "", variant: "destructive" });
          return;
        }
        toast({ title: "تم إنشاء المستخدم بنجاح" });
      }
      setOpen(false);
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
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${ADMIN_TOKEN}` },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    setUsers(prev => prev.map(x => x.id === u.id ? { ...x, isActive: !x.isActive } : x));
    toast({ title: u.isActive ? "تم تعطيل المستخدم" : "تم تفعيل المستخدم" });
  };

  const deleteUser = async (id: number, name: string) => {
    if (!confirm(`هل أنت متأكد من حذف "${name}"؟`)) return;
    await fetch(`${API_BASE}/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${ADMIN_TOKEN}` },
    });
    setUsers(prev => prev.filter(u => u.id !== id));
    toast({ title: "تم حذف المستخدم" });
  };

  const adminCount  = users.filter(u => u.role === "admin").length;
  const editorCount = users.filter(u => u.role === "editor").length;
  const activeCount = users.filter(u => u.isActive).length;

  return (
    <div dir="rtl" className="space-y-8">
      <AdminPageHeader
        title="إدارة المستخدمين"
        subtitle={`${users.length} مستخدم مسجل — ${activeCount} نشط`}
        action={
          <button
            onClick={openCreate}
            className="flex items-center gap-2 bg-[#C8973B] text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-[#b8832a] transition-colors"
          >
            <Plus className="w-4 h-4" />
            إضافة مستخدم
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "إجمالي المستخدمين", value: users.length, color: "text-[#1B2B6B]" },
          { label: "نشط", value: activeCount, color: "text-emerald-600" },
          { label: "مسؤولون", value: adminCount, color: "text-red-600" },
          { label: "محررون", value: editorCount, color: "text-[#C8973B]" },
        ].map(s => (
          <AdminCard key={s.label}>
            <div className={`text-3xl font-black ${s.color} mb-1`}>{s.value}</div>
            <div className="text-xs text-slate-500 font-bold">{s.label}</div>
          </AdminCard>
        ))}
      </div>

      {/* Users list */}
      <AdminCard>
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="w-8 h-8 rounded-full border-2 border-[#C8973B] border-t-transparent animate-spin" />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-16">
            <Users className="w-12 h-12 mx-auto mb-3 text-slate-200" />
            <p className="text-slate-400 text-sm font-medium">لا يوجد مستخدمون بعد</p>
          </div>
        ) : (
          <div className="divide-y divide-[#F4F5F8]">
            {users.map(u => {
              const role = ROLE_MAP[u.role];
              const initial = u.displayName.charAt(0) || "م";
              return (
                <div key={u.id} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                  {/* Avatar */}
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-black text-base shrink-0"
                    style={{ background: u.isActive ? "#1B2B6B" : "#94a3b8" }}
                  >
                    {initial}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-[#1B2B6B] text-sm">{u.displayName}</span>
                      <span
                        className="text-[10px] font-bold px-2.5 py-0.5 rounded-full"
                        style={{ color: role.color, background: role.bg }}
                      >
                        {role.label}
                      </span>
                      {!u.isActive && (
                        <span className="text-[10px] font-bold text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                          معطّل
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> {u.email}
                      </span>
                      <span className="text-xs text-slate-300">·</span>
                      <span className="text-xs text-slate-400 font-mono">@{u.username}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => openEdit(u)}
                      title="تعديل"
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-[#1B2B6B] hover:bg-[#EEF1FB] transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleActive(u)}
                      title={u.isActive ? "تعطيل" : "تفعيل"}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-[#F4F5F8] transition-colors"
                    >
                      {u.isActive
                        ? <UserX className="w-3.5 h-3.5 text-orange-400" />
                        : <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                      }
                    </button>
                    <button
                      onClick={() => deleteUser(u.id, u.displayName)}
                      title="حذف"
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminCard>

      {/* ── Dialog ── */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-[#1B2B6B] font-black text-right">
              {editUser ? "تعديل بيانات المستخدم" : "إضافة مستخدم جديد"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            {!editUser && (
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1.5">
                  اسم المستخدم (للدخول)
                </label>
                <input
                  value={form.username}
                  onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
                  placeholder="مثال: editor1"
                  className={stitchInputCls}
                  dir="ltr"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">الاسم الكامل</label>
              <input
                value={form.displayName}
                onChange={e => setForm(p => ({ ...p, displayName: e.target.value }))}
                placeholder="مثال: محمد العمري"
                className={stitchInputCls}
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> البريد الإلكتروني
              </label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                placeholder="user@ertikaz.org.sa"
                className={stitchInputCls}
                dir="ltr"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                {editUser ? "كلمة مرور جديدة (اتركها فارغة للإبقاء)" : "كلمة المرور *"}
              </label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                placeholder="••••••••"
                className={stitchInputCls}
                dir="ltr"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> الصلاحية
              </label>
              <Select value={form.role} onValueChange={v => setForm(p => ({ ...p, role: v as Role }))}>
                <SelectTrigger className={stitchInputCls}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">مسؤول — وصول كامل لكل شيء</SelectItem>
                  <SelectItem value="editor">محرر — إدارة المحتوى فقط</SelectItem>
                  <SelectItem value="viewer">مشاهد — قراءة فقط بلا تعديل</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={save}
                disabled={saving}
                className="flex-1 bg-[#1B2B6B] text-white py-3 rounded-xl font-black hover:bg-[#152258] transition-colors disabled:opacity-50"
              >
                {saving ? "جاري الحفظ..." : editUser ? "حفظ التعديلات" : "إنشاء المستخدم"}
              </button>
              <button
                onClick={() => setOpen(false)}
                className="px-6 py-3 border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors font-bold"
              >
                إلغاء
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
