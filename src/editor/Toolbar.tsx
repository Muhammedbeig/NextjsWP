"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { insertVideo } from "./commands";
import { chooseAndInsertImage } from "./upload";

export function ToolButton({
  label,
  title,
  active,
  disabled,
  onClick,
}: {
  label: React.ReactNode;
  title: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`h-8 min-w-8 rounded px-2 text-sm hover:bg-slate-100 disabled:opacity-40 ${active ? "bg-slate-200 font-semibold" : ""}`}
    >
      {label}
    </button>
  );
}

const Divider = () => <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden />;

export function Toolbar({ editor, onError }: { editor: Editor; onError: (message: string) => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 2 })
        ? "h2"
        : e.isActive("heading", { level: 3 })
          ? "h3"
          : e.isActive("heading", { level: 4 })
            ? "h4"
            : "p",
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      link: e.isActive("link"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      code: e.isActive("codeBlock"),
      callout: e.isActive("callout"),
      table: e.isActive("table"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();

  const setBlock = (value: string) => {
    if (value === "p") chain().setParagraph().run();
    else chain().setHeading({ level: Number(value.slice(1)) as 2 | 3 | 4 }).run();
  };

  const editLink = () => {
    const current = editor.getAttributes("link").href as string | undefined;
    const href = window.prompt("Link address (leave empty to remove)", current ?? "https://");
    if (href === null) return;
    if (!href.trim() || href.trim() === "https://") chain().extendMarkRange("link").unsetLink().run();
    else chain().extendMarkRange("link").setLink({ href: href.trim() }).run();
  };

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-white/95 px-2 py-1 backdrop-blur">
      <select
        aria-label="Text style"
        value={s.block}
        onChange={(e) => setBlock(e.target.value)}
        className="h-8 rounded border border-slate-200 px-1 text-sm"
      >
        <option value="p">Text</option>
        <option value="h2">Heading</option>
        <option value="h3">Subheading</option>
        <option value="h4">Small heading</option>
      </select>
      <Divider />
      <ToolButton title="Bold" label={<b>B</b>} active={s.bold} onClick={() => chain().toggleBold().run()} />
      <ToolButton title="Italic" label={<i>I</i>} active={s.italic} onClick={() => chain().toggleItalic().run()} />
      <ToolButton title="Underline" label={<u>U</u>} active={s.underline} onClick={() => chain().toggleUnderline().run()} />
      <ToolButton title="Strikethrough" label={<s>S</s>} active={s.strike} onClick={() => chain().toggleStrike().run()} />
      <ToolButton title="Link" label="Link" active={s.link} onClick={editLink} />
      <Divider />
      <ToolButton title="Bulleted list" label="• List" active={s.bullet} onClick={() => chain().toggleBulletList().run()} />
      <ToolButton title="Numbered list" label="1. List" active={s.ordered} onClick={() => chain().toggleOrderedList().run()} />
      <ToolButton title="Quote" label="“ Quote" active={s.quote} onClick={() => chain().toggleBlockquote().run()} />
      <ToolButton title="Callout" label="Callout" active={s.callout} onClick={() => chain().toggleCallout("info").run()} />
      <ToolButton title="Code block" label="Code" active={s.code} onClick={() => chain().toggleCodeBlock().run()} />
      <ToolButton title="Divider" label="—" onClick={() => chain().setHorizontalRule().run()} />
      <Divider />
      <ToolButton title="Image" label="Image" onClick={() => void chooseAndInsertImage(editor, onError)} />
      <ToolButton title="Video" label="Video" onClick={() => insertVideo(editor)} />
      <ToolButton title="Table" label="Table" active={s.table} onClick={() => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
      {s.table && (
        <>
          <ToolButton title="Add row below" label="+Row" onClick={() => chain().addRowAfter().run()} />
          <ToolButton title="Add column right" label="+Col" onClick={() => chain().addColumnAfter().run()} />
          <ToolButton title="Delete row" label="−Row" onClick={() => chain().deleteRow().run()} />
          <ToolButton title="Delete column" label="−Col" onClick={() => chain().deleteColumn().run()} />
          <ToolButton title="Delete table" label="✕ Table" onClick={() => chain().deleteTable().run()} />
        </>
      )}
      <Divider />
      <ToolButton title="Undo" label="↶" disabled={!s.canUndo} onClick={() => chain().undo().run()} />
      <ToolButton title="Redo" label="↷" disabled={!s.canRedo} onClick={() => chain().redo().run()} />
    </div>
  );
}
