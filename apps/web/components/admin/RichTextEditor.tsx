"use client";

import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";
import { useEffect } from "react";

export function RichTextEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (html: string) => void;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      LinkExtension.configure({ openOnClick: false }),
      ImageExtension,
      Placeholder.configure({ placeholder: "Write your heritage snack story or recipe..." }),
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "", false);
    }
  }, [value, editor]);

  if (!editor) {
    return <div className="skeleton h-64 w-full rounded-box" />;
  }

  const addLink = () => {
    const url = window.prompt("Enter URL:");
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  return (
    <div className="border border-base-300 rounded-box bg-base-100 overflow-hidden">
      <div className="flex flex-wrap gap-1 p-2 border-b border-base-300 bg-base-200">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`btn btn-xs ${editor.isActive("bold") ? "btn-primary" : "btn-ghost"}`}
          aria-label="Bold"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`btn btn-xs ${editor.isActive("italic") ? "btn-primary" : "btn-ghost"}`}
          aria-label="Italic"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={`btn btn-xs ${
            editor.isActive("heading", { level: 2 }) ? "btn-primary" : "btn-ghost"
          }`}
          aria-label="Heading 2"
        >
          <Heading2 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={`btn btn-xs ${
            editor.isActive("heading", { level: 3 }) ? "btn-primary" : "btn-ghost"
          }`}
          aria-label="Heading 3"
        >
          <Heading3 className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`btn btn-xs ${editor.isActive("bulletList") ? "btn-primary" : "btn-ghost"}`}
          aria-label="Bullet list"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`btn btn-xs ${editor.isActive("orderedList") ? "btn-primary" : "btn-ghost"}`}
          aria-label="Ordered list"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={`btn btn-xs ${editor.isActive("blockquote") ? "btn-primary" : "btn-ghost"}`}
          aria-label="Blockquote"
        >
          <Quote className="w-3.5 h-3.5" />
        </button>
        <button type="button" onClick={addLink} className="btn btn-xs btn-ghost" aria-label="Link">
          <Link2 className="w-3.5 h-3.5" />
        </button>
      </div>

      <EditorContent
        editor={editor}
        className="prose max-w-none p-4 min-h-[240px] focus:outline-none"
      />
    </div>
  );
}
