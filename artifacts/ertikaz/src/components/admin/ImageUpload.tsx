import { useState, useId } from "react";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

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
      const resp = await fetch(`${API_BASE}/storage/uploads/request-url`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${ADMIN_TOKEN}`,
        },
        body: JSON.stringify({
          name: file.name,
          size: file.size,
          contentType: file.type,
          isPublic: true,
        }),
      });
      if (!resp.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await resp.json();
      const putResp = await fetch(uploadURL, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!putResp.ok) throw new Error("Failed to upload file");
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
        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium transition-all
          ${uploading
            ? "bg-slate-100 text-slate-400 cursor-not-allowed"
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
