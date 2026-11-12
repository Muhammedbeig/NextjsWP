import { Node } from "@tiptap/core";

// YouTube/Vimeo only, rendered by our own iframe markup (SPEC.md §16). The document stores provider + id, never a URL.

export type VideoProvider = "youtube" | "vimeo";
export type VideoRef = { provider: VideoProvider; id: string };

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{1,12}$/;

export function isValidVideo(provider: unknown, id: unknown): boolean {
  if (typeof id !== "string") return false;
  if (provider === "youtube") return YOUTUBE_ID.test(id);
  if (provider === "vimeo") return VIMEO_ID.test(id);
  return false;
}

export function parseVideoUrl(input: string): VideoRef | null {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  let ref: VideoRef | null = null;

  if (host === "youtu.be") ref = { provider: "youtube", id: parts[0] ?? "" };
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (parts[0] === "watch") ref = { provider: "youtube", id: url.searchParams.get("v") ?? "" };
    else if (["embed", "shorts", "live", "v"].includes(parts[0] ?? "")) ref = { provider: "youtube", id: parts[1] ?? "" };
  } else if (host === "vimeo.com") ref = { provider: "vimeo", id: parts.find((p) => VIMEO_ID.test(p)) ?? "" };
  else if (host === "player.vimeo.com" && parts[0] === "video") ref = { provider: "vimeo", id: parts[1] ?? "" };

  return ref && isValidVideo(ref.provider, ref.id) ? ref : null;
}

export function videoEmbedSrc({ provider, id }: VideoRef): string {
  return provider === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${id}`
    : `https://player.vimeo.com/video/${id}`;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    videoEmbed: {
      setVideoEmbed: (ref: VideoRef) => ReturnType;
    };
  }
}

export const VideoEmbed = Node.create({
  name: "videoEmbed",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      provider: { default: null, rendered: false },
      videoId: { default: null, rendered: false },
    };
  },

  parseHTML() {
    return [
      {
        tag: "div[data-video]",
        getAttrs: (el) => {
          const src = (el as HTMLElement).querySelector("iframe")?.getAttribute("src") ?? "";
          const ref = parseVideoUrl(src);
          return ref ? { provider: ref.provider, videoId: ref.id } : false;
        },
      },
    ];
  },

  renderHTML({ node }) {
    const { provider, videoId } = node.attrs;
    if (!isValidVideo(provider, videoId)) return ["div", { class: "video-embed", "data-video": "" }];
    return [
      "div",
      { class: "video-embed", "data-video": "" },
      [
        "iframe",
        {
          src: videoEmbedSrc({ provider, id: videoId }),
          title: provider === "youtube" ? "YouTube video" : "Vimeo video",
          allow: "accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen",
          allowfullscreen: "true",
          loading: "lazy",
          frameborder: "0",
        },
      ],
    ];
  },

  addCommands() {
    return {
      setVideoEmbed:
        ({ provider, id }) =>
        ({ commands }) =>
          isValidVideo(provider, id) && commands.insertContent({ type: this.name, attrs: { provider, videoId: id } }),
    };
  },
});
