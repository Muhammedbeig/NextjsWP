import { Mark } from "@tiptap/core";

// Text colors are theme token names, never free CSS (SPEC.md §16). Real tokens arrive with the theme engine.
export const TOKEN_COLORS = ["primary", "secondary", "accent", "success", "warning", "danger", "muted"] as const;
export type TokenColorName = (typeof TOKEN_COLORS)[number];

const isToken = (value: unknown): value is TokenColorName => TOKEN_COLORS.includes(value as TokenColorName);

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    tokenColor: {
      setTokenColor: (token: TokenColorName) => ReturnType;
      unsetTokenColor: () => ReturnType;
    };
  }
}

export const TokenColor = Mark.create({
  name: "tokenColor",

  addAttributes() {
    return {
      token: {
        default: "primary",
        parseHTML: (el) => (isToken(el.getAttribute("data-color")) ? el.getAttribute("data-color") : "primary"),
        renderHTML: (attrs) => {
          const token = isToken(attrs.token) ? attrs.token : "primary";
          return { "data-color": token, class: `tc-${token}` };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: "span[data-color]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["span", HTMLAttributes, 0];
  },

  addCommands() {
    return {
      setTokenColor:
        (token) =>
        ({ commands }) =>
          commands.setMark(this.name, { token }),
      unsetTokenColor:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name),
    };
  },
});
