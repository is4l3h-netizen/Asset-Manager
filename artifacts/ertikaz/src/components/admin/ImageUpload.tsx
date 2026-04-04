import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Upload, X, Image as ImageIcon } from "lucide-react";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = "ertikaz-admin-2024";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
}

export default function ImageUpload({ value, onChange, label = "رفع صورة" }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const resp = await fetch(`${API_BASE}/storage/uploads/request-url`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${ADMIN_TOKEN}` },
        body: JSON.stringify({ name: file.name, size: file.size, contentType: file.type, isPublic: true }),
      });
      if (!resp.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await resp.json();
      await fetch(uploadURL, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
      const servedUrl = `${API_BASE}/storage/public-objects/${objectPath}`;
      onChange(servedUrl);
    } catch (err) {
      setError("فشل رفع الصورة. حاول مجدداً.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); }}
      />
      {value ? (
        <div className="relative inline-block">
          <img src={value} alt="preview" className="h-32 w-auto rounded border object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5"
          >
            <X size={12} />
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer hover:bg-muted/50 transition-colors"
        >
          <ImageIcon size={32} className="text-muted-foreground mb-2" />
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
      )}
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        <Upload size={14} className="ml-1" />
        {uploading ? "جاري الرفع..." : "اختر صورة"}
      </Button>
      {error && <p className="text-red-500 text-xs">{error}</p>}
    </div>
  );
}
