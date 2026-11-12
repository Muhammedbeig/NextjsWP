"use client";

import { computePosition, flip, offset, shift } from "@floating-ui/dom";
import { Extension } from "@tiptap/core";
import { ReactRenderer } from "@tiptap/react";
import Suggestion, { type SuggestionKeyDownProps, type SuggestionProps } from "@tiptap/suggestion";
import { forwardRef, useImperativeHandle, useState } from "react";
import { filterCommands, type BlockCommand } from "./commands";

type ListHandle = { onKeyDown: (event: KeyboardEvent) => boolean };

const SlashList = forwardRef<ListHandle, SuggestionProps<BlockCommand>>(function SlashList({ items, command }, ref) {
  // Selection resets whenever the filtered items change.
  const [selection, setSelection] = useState({ items, index: 0 });
  const index = selection.items === items ? selection.index : 0;
  const select = (i: number) => setSelection({ items, index: (i + items.length) % Math.max(items.length, 1) });

  useImperativeHandle(ref, () => ({
    onKeyDown(event) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        select(index + (event.key === "ArrowDown" ? 1 : -1));
        return true;
      }
      if (event.key === "Enter") {
        const item = items[index];
        if (item) command(item);
        return true;
      }
      return false;
    },
  }));

  return (
    <div role="listbox" aria-label="Insert block" className="max-h-80 w-64 overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
      {items.length === 0 && <div className="px-3 py-2 text-sm text-slate-500">No matching blocks</div>}
      {items.map((item, i) => (
        <button
          key={item.id}
          type="button"
          role="option"
          aria-selected={i === index}
          onMouseEnter={() => select(i)}
          onMouseDown={(e) => {
            e.preventDefault();
            command(item);
          }}
          className={`block w-full rounded-md px-3 py-1.5 text-left ${i === index ? "bg-slate-100" : ""}`}
        >
          <span className="block text-sm font-medium">{item.title}</span>
          <span className="block text-xs text-slate-500">{item.hint}</span>
        </button>
      ))}
    </div>
  );
});

export function SlashCommand(getCommands: () => BlockCommand[]) {
  return Extension.create({
    name: "slashCommand",
    addProseMirrorPlugins() {
      return [
        Suggestion<BlockCommand>({
          editor: this.editor,
          char: "/",
          allowSpaces: false,
          startOfLine: false,
          items: ({ query }) => filterCommands(getCommands(), query),
          command: ({ editor, range, props }) => props.run(editor, range),
          render: () => {
            let component: ReactRenderer<ListHandle, SuggestionProps<BlockCommand>> | null = null;

            const place = (props: SuggestionProps<BlockCommand>) => {
              const el = component?.element as HTMLElement | undefined;
              const rect = props.clientRect?.();
              if (!el || !rect) return;
              void computePosition({ getBoundingClientRect: () => rect }, el, {
                placement: "bottom-start",
                strategy: "fixed",
                middleware: [offset(6), flip(), shift({ padding: 8 })],
              }).then(({ x, y }) => Object.assign(el.style, { left: `${x}px`, top: `${y}px` }));
            };

            return {
              onStart: (props) => {
                component = new ReactRenderer(SlashList, { props, editor: props.editor });
                const el = component.element as HTMLElement;
                Object.assign(el.style, { position: "fixed", zIndex: "50" });
                document.body.appendChild(el);
                place(props);
              },
              onUpdate: (props) => {
                component?.updateProps(props);
                place(props);
              },
              onKeyDown: ({ event }: SuggestionKeyDownProps) => {
                if (event.key === "Escape") {
                  component?.element.remove();
                  return true;
                }
                return component?.ref?.onKeyDown(event) ?? false;
              },
              onExit: () => {
                component?.element.remove();
                component?.destroy();
                component = null;
              },
            };
          },
        }),
      ];
    },
  });
}
