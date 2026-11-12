"use client";

import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { useState } from "react";
import { isSafeUrl } from "@/lib/url";
import { TOKEN_COLORS } from "./nodes/token-color";
import { ToolButton } from "./Toolbar";

// Bubble menu on a text selection (SPEC.md §11): formatting, link, highlight, theme text color.
export function SelectionMenu({ editor }: { editor: Editor }) {
  const [linkDraft, setLinkDraft] = useState<string | null>(null);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      highlight: e.isActive("highlight"),
      link: e.getAttributes("link").href as string | undefined,
      color: e.getAttributes("tokenColor").token as string | undefined,
    }),
  });
  const chain = () => editor.chain().focus();

  const applyLink = () => {
    const href = (linkDraft ?? "").trim();
    if (!href) chain().extendMarkRange("link").unsetLink().run();
    else if (isSafeUrl(href) || isSafeUrl(`https://${href}`)) {
      chain().extendMarkRange("link").setLink({ href: isSafeUrl(href) ? href : `https://${href}` }).run();
    }
    setLinkDraft(null);
  };

  return (
    <BubbleMenu
      editor={editor}
      options={{ placement: "top", offset: 8 }}
      shouldShow={({ editor: e, from, to }) => from !== to && !e.isActive("image") && !e.isActive("videoEmbed")}
      className="flex items-center gap-0.5 rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
    >
      {linkDraft !== null ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applyLink();
          }}
          className="flex items-center gap-1"
        >
          <input
            autoFocus
            aria-label="Link address"
            value={linkDraft}
            onChange={(e) => setLinkDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setLinkDraft(null)}
            placeholder="https://… or /page"
            className="h-8 w-56 rounded border border-slate-300 px-2 text-sm"
          />
          <ToolButton title="Apply link" label="Apply" onClick={applyLink} />
        </form>
      ) : (
        <>
          <ToolButton title="Bold" label={<b>B</b>} active={s.bold} onClick={() => chain().toggleBold().run()} />
          <ToolButton title="Italic" label={<i>I</i>} active={s.italic} onClick={() => chain().toggleItalic().run()} />
          <ToolButton title="Underline" label={<u>U</u>} active={s.underline} onClick={() => chain().toggleUnderline().run()} />
          <ToolButton title="Strikethrough" label={<s>S</s>} active={s.strike} onClick={() => chain().toggleStrike().run()} />
          <ToolButton title="Link" label="Link" active={!!s.link} onClick={() => setLinkDraft(s.link ?? "")} />
          <ToolButton title="Highlight" label={<mark>H</mark>} active={s.highlight} onClick={() => chain().toggleHighlight().run()} />
          <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden />
          {TOKEN_COLORS.map((token) => (
            <button
              key={token}
              type="button"
              title={`Text color: ${token}`}
              aria-label={`Text color: ${token}`}
              aria-pressed={s.color === token}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => (s.color === token ? chain().unsetTokenColor().run() : chain().setTokenColor(token).run())}
              className={`swatch-${token} h-5 w-5 rounded-full border-2 ${s.color === token ? "border-slate-900" : "border-white"}`}
            />
          ))}
        </>
      )}
    </BubbleMenu>
  );
}
