import { useState, useId } from "react";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN ?? "ertikaz-admin-dev-only";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  accept?: string;
}

export default function ImageUpload({
  value,
  onChange,
  label = "رفع صورة",
  accept = "image/*",
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputId = useId();

  const upload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const arrayBuffer = await file.arrayBuffer();
      const resp = await fetch(`${API_BASE}/storage/uploads/direct`, {
        method: "POST",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
          "X-File-Name": file.name,
          Authorization: `Bearer ${ADMIN_TOKEN}`,
        },
        body: arrayBuffer,
      });
      if (!resp.ok) {
        const errJson = await resp.json().catch(() => ({}));
        throw new Error(errJson.error || "فشل رفع الملف");
      }
      const { objectPath } = await resp.json();
      const servedUrl = `${API_BASE}/storage${objectPath}`;
      onChange(servedUrl);
    } catch (err) {
      setError("فشل رفع الملف. حاول مجدداً.");
    } finally {
      setUploading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      upload(f);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <input
        id={inputId}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={handleChange}
        disabled={uploading}
      />

      {value ? (
        <div className="relative inline-block">
          <img
            src={value}
            alt="preview"
            className="h-32 w-auto rounded-lg border border-slate-200 object-cover shadow-sm"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-0.5 shadow transition-colors"
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-8 cursor-pointer hover:border-[#1B2B6B] hover:bg-[#f2f3f6] transition-all"
        >
          <ImageIcon size={32} className="text-slate-300 mb-2" />
          <span className="text-sm text-slate-500 font-medium">{label}</span>
          <span className="text-xs text-slate-400 mt-1">PNG, JPG, SVG</span>
        </label>
      )}

      <label
        htmlFor={inputId}
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium transition-all select-none
          ${uploading
            ? "bg-slate-100 text-slate-400 cursor-not-allowed pointer-events-none"
            : "bg-white text-[#1B2B6B] hover:bg-[#f2f3f6] cursor-pointer"
          }`}
      >
        {uploading ? (
          <><Loader2 size={14} className="animate-spin" /> جاري الرفع...</>
        ) : (
          <><Upload size={14} /> اختر ملف</>
        )}
      </label>

      {error && (
        <p className="text-red-500 text-xs font-medium">{error}</p>
      )}
    </div>
  );
}
