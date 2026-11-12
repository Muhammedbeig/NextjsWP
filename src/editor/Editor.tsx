"use client";

import type { JSONContent } from "@tiptap/core";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import { useEffect, useRef, useState } from "react";
import { blockCommands } from "./commands";
import { richTextExtensions } from "./extensions";
import { SelectionMenu } from "./SelectionMenu";
import { SlashCommand } from "./SlashMenu";
import { Toolbar } from "./Toolbar";
import { imageFiles, insertUploadedImage } from "./upload";

export type EditorStats = { words: number };

// ProseMirror builds node attrs with Object.create(null). React can't send those to a server action
// (they arrive as unreadable temporary references), so hand out plain JSON.
const plainJson = (doc: JSONContent): JSONContent => JSON.parse(JSON.stringify(doc));

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write something, or type / to add a block…",
  minHeight = "24rem",
  label,
}: {
  value: JSONContent;
  onChange: (doc: JSONContent, stats: EditorStats) => void;
  placeholder?: string;
  minHeight?: string;
  label: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  const report = (message: string) => setError(message);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      ...richTextExtensions(),
      Placeholder.configure({ placeholder }),
      CharacterCount,
      SlashCommand(() => blockCommands(report)),
    ],
    content: value,
    editorProps: {
      attributes: { class: "rich-text outline-none px-1 py-4", "aria-label": label, style: `min-height:${minHeight}` },
      handlePaste: (view, event) => {
        const files = imageFiles(event.clipboardData?.files);
        if (files.length === 0) return false;
        for (const file of files) void insertUploadedImage(view, file, undefined, report);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = moved ? [] : imageFiles(event.dataTransfer?.files);
        if (files.length === 0) return false;
        event.preventDefault();
        const pos = view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos;
        for (const file of files) void insertUploadedImage(view, file, pos, report);
        return true;
      },
    },
    onUpdate: ({ editor: e }) => {
      setError(null);
      onChangeRef.current(plainJson(e.getJSON()), { words: e.storage.characterCount.words() });
    },
  });

  const words = useEditorState({ editor, selector: ({ editor: e }) => e?.storage.characterCount.words() ?? 0 }) ?? 0;

  if (!editor) return <div className="rounded-lg border border-slate-200 bg-white" style={{ minHeight }} />;

  return (
    <div className="rounded-lg border border-slate-200 bg-white">
      <Toolbar editor={editor} onError={report} />
      <SelectionMenu editor={editor} />
      <div className="px-4">
        <EditorContent editor={editor} />
      </div>
      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-1.5 text-xs text-slate-500">
        <span role="status">{error ? <span className="text-red-600">{error}</span> : "Tip: type / for blocks, select text for formatting"}</span>
        <span>
          {words} words · {Math.max(1, Math.round(words / 230))} min read
        </span>
      </div>
    </div>
  );
}
