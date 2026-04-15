import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import Underline from "@tiptap/extension-underline";
import { useEffect, useCallback, useRef, useId } from "react";
import {
  Bold, Italic, UnderlineIcon, AlignLeft, AlignCenter, AlignRight,
  List, ListOrdered, Link2, Image as ImageIcon, Undo, Redo,
  Heading2, Heading3, Quote
} from "lucide-react";

const API_BASE = import.meta.env.BASE_URL + "api";
const ADMIN_TOKEN = import.meta.env.VITE_ADMIN_TOKEN ?? "ertikaz-admin-dev-only";

interface RichEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export default function RichEditor({ value, onChange, placeholder }: RichEditorProps) {
  const imageInputId = useId();

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Image.configure({ allowBase64: false }),
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value,
    onUpdate({ editor }) {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "min-h-[200px] p-3 prose prose-sm max-w-none focus:outline-none text-right",
        dir: "rtl",
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value]);

  const handleImageFile = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !editor) return;
    try {
      const arrayBuffer = await file.arrayBuffer();
      const resp = await fetch(`${API_BASE}/storage/uploads/direct`, {
        method: "POST",
        headers: {
          "Content-Type": file.type || "application/octet-stream",
          "X-File-Name": file.name,
          "Authorization": `Bearer ${ADMIN_TOKEN}`,
        },
        body: arrayBuffer,
      });
      if (!resp.ok) throw new Error("Upload failed");
      const { objectPath } = await resp.json();
      const servedUrl = `${API_BASE}/storage${objectPath}`;
      editor.chain().focus().setImage({ src: servedUrl, alt: file.name }).run();
    } catch (err) {
      console.error("Image upload failed", err);
    }
  }, [editor]);

  const setLink = useCallback(() => {
    if (!editor) return;
    const url = window.prompt("رابط URL:");
    if (!url) return;
    editor.chain().focus().setLink({ href: url }).run();
  }, [editor]);

  if (!editor) return null;

  const ToolBtn = ({ onClick, active, title, children }: { onClick: () => void; active?: boolean; title: string; children: React.ReactNode }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded transition-colors ${active ? "bg-primary text-white" : "hover:bg-muted"}`}
    >
      {children}
    </button>
  );

  return (
    <div className="border rounded-md overflow-hidden">
      {/* Hidden file input — triggered via label */}
      <input
        id={imageInputId}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={handleImageFile}
      />

      <div className="flex flex-wrap gap-0.5 p-1.5 border-b bg-muted/40">
        <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive("bold")} title="غامق">
          <Bold size={14} />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive("italic")} title="مائل">
          <Italic size={14} />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive("underline")} title="تسطير">
          <UnderlineIcon size={14} />
        </ToolBtn>
        <div className="w-px bg-border mx-1" />
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive("heading", { level: 2 })} title="عنوان 2">
          <Heading2 size={14} />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive("heading", { level: 3 })} title="عنوان 3">
          <Heading3 size={14} />
        </ToolBtn>
        <div className="w-px bg-border mx-1" />
        <ToolBtn onClick={() => editor.chain().focus().setTextAlign("right").run()} active={editor.isActive({ textAlign: "right" })} title="محاذاة يمين">
          <AlignRight size={14} />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().setTextAlign("center").run()} active={editor.isActive({ textAlign: "center" })} title="توسيط">
          <AlignCenter size={14} />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().setTextAlign("left").run()} active={editor.isActive({ textAlign: "left" })} title="محاذاة يسار">
          <AlignLeft size={14} />
        </ToolBtn>
        <div className="w-px bg-border mx-1" />
        <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive("bulletList")} title="قائمة نقطية">
          <List size={14} />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive("orderedList")} title="قائمة مرقمة">
          <ListOrdered size={14} />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive("blockquote")} title="اقتباس">
          <Quote size={14} />
        </ToolBtn>
        <div className="w-px bg-border mx-1" />
        <ToolBtn onClick={setLink} active={editor.isActive("link")} title="إدراج رابط">
          <Link2 size={14} />
        </ToolBtn>
        {/* Image upload — uses label to avoid programmatic .click() blocking in iframes */}
        <label
          htmlFor={imageInputId}
          title="إدراج صورة"
          className="p-1.5 rounded transition-colors hover:bg-muted cursor-pointer"
        >
          <ImageIcon size={14} />
        </label>
        <div className="w-px bg-border mx-1" />
        <ToolBtn onClick={() => editor.chain().focus().undo().run()} title="تراجع">
          <Undo size={14} />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().redo().run()} title="إعادة">
          <Redo size={14} />
        </ToolBtn>
      </div>
      <EditorContent editor={editor} className="bg-white" />
      {!value && placeholder && (
        <p className="text-muted-foreground text-sm p-3 pointer-events-none select-none">{placeholder}</p>
      )}
    </div>
  );
}
