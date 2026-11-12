"use client";

import type { Editor, Range } from "@tiptap/core";
import { parseVideoUrl } from "./nodes/video-embed";
import { chooseAndInsertImage } from "./upload";

// The block menu shared by the slash menu and the toolbar.

export type BlockCommand = {
  id: string;
  title: string;
  hint: string;
  keywords: string[];
  run: (editor: Editor, range?: Range) => void;
};

const start = (editor: Editor, range?: Range) => (range ? editor.chain().focus().deleteRange(range) : editor.chain().focus());

export function insertVideo(editor: Editor, range?: Range) {
  const url = window.prompt("Paste a YouTube or Vimeo link");
  if (range) editor.chain().focus().deleteRange(range).run();
  if (!url) return;
  const ref = parseVideoUrl(url);
  if (!ref) {
    window.alert("That link isn't a YouTube or Vimeo video.");
    return;
  }
  editor.chain().focus().setVideoEmbed(ref).run();
}

export function blockCommands(onError: (message: string) => void): BlockCommand[] {
  return [
    { id: "p", title: "Text", hint: "Plain paragraph", keywords: ["paragraph", "text"], run: (e, r) => start(e, r).setParagraph().run() },
    { id: "h2", title: "Heading", hint: "Large section heading", keywords: ["h2", "title"], run: (e, r) => start(e, r).setHeading({ level: 2 }).run() },
    { id: "h3", title: "Subheading", hint: "Medium heading", keywords: ["h3"], run: (e, r) => start(e, r).setHeading({ level: 3 }).run() },
    { id: "h4", title: "Small heading", hint: "Small heading", keywords: ["h4"], run: (e, r) => start(e, r).setHeading({ level: 4 }).run() },
    { id: "ul", title: "Bulleted list", hint: "A simple list", keywords: ["bullet", "unordered", "list"], run: (e, r) => start(e, r).toggleBulletList().run() },
    { id: "ol", title: "Numbered list", hint: "A list with numbers", keywords: ["ordered", "number", "list"], run: (e, r) => start(e, r).toggleOrderedList().run() },
    { id: "quote", title: "Quote", hint: "A quotation", keywords: ["blockquote", "quote"], run: (e, r) => start(e, r).toggleBlockquote().run() },
    { id: "code", title: "Code block", hint: "Code or preformatted text", keywords: ["code", "pre"], run: (e, r) => start(e, r).toggleCodeBlock().run() },
    { id: "hr", title: "Divider", hint: "A line between sections", keywords: ["divider", "hr", "line", "separator"], run: (e, r) => start(e, r).setHorizontalRule().run() },
    {
      id: "image",
      title: "Image",
      hint: "Upload a picture",
      keywords: ["image", "photo", "picture", "upload"],
      run: (e, r) => {
        if (r) e.chain().focus().deleteRange(r).run();
        void chooseAndInsertImage(e, onError);
      },
    },
    { id: "video", title: "Video", hint: "YouTube or Vimeo", keywords: ["video", "youtube", "vimeo", "embed"], run: insertVideo },
    { id: "callout-info", title: "Callout", hint: "Highlighted note", keywords: ["callout", "note", "info", "box"], run: (e, r) => start(e, r).setCallout("info").run() },
    { id: "callout-tip", title: "Tip", hint: "Green tip box", keywords: ["callout", "tip"], run: (e, r) => start(e, r).setCallout("tip").run() },
    { id: "callout-warning", title: "Warning", hint: "Yellow warning box", keywords: ["callout", "warning", "caution"], run: (e, r) => start(e, r).setCallout("warning").run() },
    {
      id: "table",
      title: "Table",
      hint: "Rows and columns",
      keywords: ["table", "grid"],
      run: (e, r) => start(e, r).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
    },
  ];
}

export function filterCommands(commands: BlockCommand[], query: string): BlockCommand[] {
  const q = query.trim().toLowerCase();
  if (!q) return commands;
  return commands.filter((c) => c.title.toLowerCase().includes(q) || c.keywords.some((k) => k.startsWith(q)));
}
