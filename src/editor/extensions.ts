import { Extension, type Extensions } from "@tiptap/core";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import StarterKit from "@tiptap/starter-kit";
import { isSafeUrl } from "@/lib/url";
import { Callout } from "./nodes/callout";
import { TokenColor } from "./nodes/token-color";
import { VideoEmbed } from "./nodes/video-embed";

// Heading ids are assigned on render (src/editor/render.ts) and feed the table of contents.
const HeadingId = Extension.create({
  name: "headingId",
  addGlobalAttributes() {
    return [
      {
        types: ["heading"],
        attributes: {
          id: {
            default: null,
            parseHTML: (el) => el.getAttribute("id"),
            renderHTML: (attrs) => (attrs.id ? { id: attrs.id } : {}),
          },
        },
      },
    ];
  },
});

// One schema for the editor and for server rendering. Anything not listed here can't be stored.
export function richTextExtensions(): Extensions {
  return [
    StarterKit.configure({
      heading: { levels: [2, 3, 4] },
      link: {
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
        isAllowedUri: (url) => isSafeUrl(url),
        HTMLAttributes: { rel: "noopener noreferrer", target: null },
      },
    }),
    HeadingId,
    Image.configure({ inline: false, allowBase64: false }),
    Highlight,
    TableKit.configure({ table: { resizable: false } }),
    TokenColor,
    Callout,
    VideoEmbed,
  ];
}

export type RichTextNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichTextNode[];
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  text?: string;
};

export type RichTextDoc = RichTextNode & { type: "doc" };

export const EMPTY_DOC: RichTextDoc = { type: "doc", content: [{ type: "paragraph" }] };

export function asDoc(value: unknown): RichTextDoc {
  if (value && typeof value === "object" && (value as RichTextNode).type === "doc") return value as RichTextDoc;
  return EMPTY_DOC;
}
