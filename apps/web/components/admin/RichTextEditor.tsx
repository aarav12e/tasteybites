"use client";

import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Undo2,
  Unlink,
  Upload,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { notify } from "@/lib/notify";

function computeStats(html: string) {
  const plain = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = plain ? plain.split(" ").filter(Boolean).length : 0;
  const chars = plain.length;
  const readingTime = Math.max(1, Math.ceil(words / 200));
  return { words, chars, readingTime };
}

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const lastEmittedRef = useRef(value);
  const [activePopover, setActivePopover] = useState<"link" | "image" | null>(null);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [uploadingInline, setUploadingInline] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      ImageExtension.configure({
        HTMLAttributes: {
          class: "rounded-2xl border border-base-300 my-6 max-h-[520px] object-cover",
        },
      }),
      Placeholder.configure({
        placeholder:
          "Start writing your story — share cooking secrets, regional Bihar history, or festive traditions...",
      }),
    ],
    content: value,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "prose prose-base sm:prose-lg max-w-none text-left font-prose min-h-[400px] px-5 sm:px-7 py-5 focus:outline-none prose-headings:font-heading prose-headings:text-neutral prose-h2:text-2xl prose-h3:text-xl prose-p:leading-relaxed prose-a:text-secondary prose-blockquote:border-l-4 prose-blockquote:border-primary prose-blockquote:bg-base-200/55 prose-blockquote:py-1.5 prose-blockquote:px-4 prose-blockquote:rounded-r-xl prose-blockquote:not-italic prose-img:rounded-2xl",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      lastEmittedRef.current = html;
      onChange(html);
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== lastEmittedRef.current && value !== editor.getHTML()) {
      lastEmittedRef.current = value;
      editor.commands.setContent(value || "<p></p>", false);
    }
  }, [value, editor]);

  const stats = useMemo(() => computeStats(value), [value]);

  if (!editor) {
    return <div className="skeleton h-[460px] w-full rounded-2xl" />;
  }

  const openLinkPopover = () => {
    if (activePopover === "link") {
      setActivePopover(null);
      return;
    }
    const existingHref = editor.getAttributes("link").href as string | undefined;
    setLinkUrl(existingHref || "https://");
    setActivePopover("link");
  };

  const applyLink = () => {
    const trimmed = linkUrl.trim();
    if (!trimmed || trimmed === "https://") {
      editor.chain().focus().unsetLink().run();
      setActivePopover(null);
      return;
    }
    const normalized = /^(https?:\/\/|mailto:|\/)/i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href: normalized }).run();
    setActivePopover(null);
  };

  const openImagePopover = () => {
    if (activePopover === "image") {
      setActivePopover(null);
      return;
    }
    setImageUrl("");
    setImageAlt("");
    setActivePopover("image");
  };

  const insertImageByUrl = () => {
    const trimmed = imageUrl.trim();
    if (!trimmed) {
      notify.error("Enter an image URL or upload one below.");
      return;
    }
    editor
      .chain()
      .focus()
      .setImage({ src: trimmed, alt: imageAlt.trim() || "Tasteiy kitchen photo" })
      .run();
    setActivePopover(null);
  };

  const handleInlineImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      notify.error("Only JPG, PNG, and WebP images are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify.error("Image must be 5 MB or smaller.");
      return;
    }

    setUploadingInline(true);
    try {
      const signRes = await apiFetch<{
        signature: string;
        timestamp: number;
        folder: string;
        allowedFormats: string;
        cloudName: string;
        apiKey: string;
      }>("/admin/uploads/sign", {
        method: "POST",
        isAdmin: true,
        body: JSON.stringify({ folder: "blogs", filename: file.name }),
      });

      const s = signRes.data;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", s.apiKey);
      formData.append("timestamp", String(s.timestamp));
      formData.append("signature", s.signature);
      formData.append("folder", s.folder);
      formData.append("allowed_formats", s.allowedFormats);

      const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`, {
        method: "POST",
        body: formData,
      });
      const uploaded = (await uploadRes.json()) as {
        secure_url?: string;
        error?: { message?: string };
      };
      if (!uploadRes.ok || !uploaded.secure_url) {
        throw new Error(uploaded.error?.message || "Cloudinary upload failed");
      }

      const fallbackAlt = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
      editor
        .chain()
        .focus()
        .setImage({
          src: uploaded.secure_url,
          alt: imageAlt.trim() || fallbackAlt || "Tasteiy recipe photo",
        })
        .run();
      notify.success("Photo inserted into article!");
      setActivePopover(null);
    } catch (err) {
      notify.error(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploadingInline(false);
    }
  };

  const toolbarBtnClass = (active: boolean) =>
    `btn btn-xs h-8 w-8 min-h-0 p-0 rounded-lg inline-flex items-center justify-center transition-colors ${
      active
        ? "bg-primary text-primary-content border-primary/50"
        : "btn-ghost text-neutral/80 hover:bg-base-300/70 hover:text-neutral"
    }`;

  return (
    <div className="border border-base-300 rounded-2xl bg-base-100 overflow-hidden shadow-sm focus-within:border-primary/70 transition-colors">
      {/* Precision Sticky Toolbar */}
      <div className="sticky top-0 z-10 border-b border-base-300 bg-base-200/95 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-1 p-2">
          <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-base-300">
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              title="Undo"
              aria-label="Undo"
              className="btn btn-xs h-8 min-h-0 px-2 rounded-lg btn-ghost disabled:opacity-35"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              title="Redo"
              aria-label="Redo"
              className="btn btn-xs h-8 min-h-0 px-2 rounded-lg btn-ghost disabled:opacity-35"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-base-300">
            <button
              type="button"
              onClick={() => editor.chain().focus().setParagraph().run()}
              title="Paragraph"
              aria-label="Paragraph"
              className={toolbarBtnClass(editor.isActive("paragraph"))}
            >
              <Pilcrow className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              title="Section Heading (H2)"
              aria-label="Heading 2"
              className={toolbarBtnClass(editor.isActive("heading", { level: 2 }))}
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              title="Subheading (H3)"
              aria-label="Heading 3"
              className={toolbarBtnClass(editor.isActive("heading", { level: 3 }))}
            >
              <Heading3 className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-base-300">
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              title="Bold"
              aria-label="Bold"
              className={toolbarBtnClass(editor.isActive("bold"))}
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              title="Italic"
              aria-label="Italic"
              className={toolbarBtnClass(editor.isActive("italic"))}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              title="Strikethrough"
              aria-label="Strikethrough"
              className={toolbarBtnClass(editor.isActive("strike"))}
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCode().run()}
              title="Inline Code / Highlight"
              aria-label="Inline Code"
              className={toolbarBtnClass(editor.isActive("code"))}
            >
              <Code className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-0.5 pr-1.5 mr-1 border-r border-base-300">
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              title="Bullet List"
              aria-label="Bullet list"
              className={toolbarBtnClass(editor.isActive("bulletList"))}
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              title="Numbered List"
              aria-label="Ordered list"
              className={toolbarBtnClass(editor.isActive("orderedList"))}
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              title="Editorial Pull Quote"
              aria-label="Blockquote"
              className={toolbarBtnClass(editor.isActive("blockquote"))}
            >
              <Quote className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              title="Section Divider"
              aria-label="Divider"
              className={toolbarBtnClass(false)}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={openLinkPopover}
              title="Insert / Edit Link"
              aria-label="Link"
              className={toolbarBtnClass(activePopover === "link" || editor.isActive("link"))}
            >
              <Link2 className="w-3.5 h-3.5" />
            </button>
            {editor.isActive("link") ? (
              <button
                type="button"
                onClick={() => editor.chain().focus().unsetLink().run()}
                title="Remove Link"
                aria-label="Remove Link"
                className="btn btn-xs h-8 min-h-0 px-2 rounded-lg btn-ghost text-error"
              >
                <Unlink className="w-3.5 h-3.5" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={openImagePopover}
              title="Insert Image in Article"
              aria-label="Insert Image"
              className={toolbarBtnClass(activePopover === "image")}
            >
              <ImagePlus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
              title="Clear Formatting"
              aria-label="Clear Formatting"
              className={toolbarBtnClass(false)}
            >
              <RemoveFormatting className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Inline Link Bar */}
        {activePopover === "link" ? (
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 border-t border-base-300 bg-base-100">
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  applyLink();
                }
              }}
              placeholder="https://tasteiy.com/shop/..."
              className="input input-xs input-bordered flex-1 min-w-[200px] bg-base-100"
            />
            <button type="button" onClick={applyLink} className="btn btn-xs btn-primary">
              Apply Link
            </button>
            <button
              type="button"
              onClick={() => setActivePopover(null)}
              className="btn btn-xs btn-ghost"
              aria-label="Close link bar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : null}

        {/* Inline Image Insert Bar */}
        {activePopover === "image" ? (
          <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 border-t border-base-300 bg-base-100">
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Paste image URL (https://... or /images/...)"
              className="input input-xs input-bordered flex-1 min-w-[180px] bg-base-100"
            />
            <input
              type="text"
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              placeholder="Caption / Alt text"
              className="input input-xs input-bordered w-44 bg-base-100"
            />
            <button type="button" onClick={insertImageByUrl} className="btn btn-xs btn-primary">
              Insert
            </button>
            <label className={`btn btn-xs btn-outline gap-1 ${uploadingInline ? "btn-disabled" : ""}`}>
              <Upload className="w-3 h-3" />
              {uploadingInline ? "Uploading..." : "Upload"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleInlineImageUpload}
                disabled={uploadingInline}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => setActivePopover(null)}
              className="btn btn-xs btn-ghost"
              aria-label="Close image bar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : null}
      </div>

      {/* Smooth ProseMirror Writing Surface */}
      <EditorContent editor={editor} />

      {/* Live Word Count & Read-Time Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-t border-base-300 bg-base-200/70 text-[11px] text-neutral/70">
        <div className="flex items-center gap-3">
          <span>
            <strong>{stats.words}</strong> {stats.words === 1 ? "word" : "words"}
          </span>
          <span>•</span>
          <span>{stats.chars} chars</span>
          <span>•</span>
          <span>~{stats.readingTime} min read</span>
        </div>
        <span>Use H2 / H3 headings to auto-generate Table of Contents</span>
      </div>
    </div>
  );
}
