"use client";

import { ImageField } from "@/components/ui/ImageField";
import { ACTION_TYPES, HEADER_LAYOUTS, NAV_STYLES, type BarItem, type HeaderAction, type HeaderConfig } from "@/site-parts/schema";
import { Check, ColorValueInput, Field, IconInput, NumberInput, Section, small, VisibilitySelect } from "../fields";
import { ListEditor } from "./list-editor";

type Props = {
  header: HeaderConfig;
  set: (patch: Partial<HeaderConfig>) => void;
  colors: Record<string, string>;
  shadows: string[];
  menus: { id: string; name: string }[];
};

const LAYOUT_LABEL: Record<(typeof HEADER_LAYOUTS)[number], string> = {
  "logo-left": "Logo left, menu next to it",
  "logo-center": "Logo in the middle",
  "logo-search-actions": "Logo, big search, actions",
};
const NAV_LABEL: Record<(typeof NAV_STYLES)[number], string> = { links: "Links", pills: "Pills", underline: "Underline" };
const ACTION_LABEL: Record<(typeof ACTION_TYPES)[number], string> = { button: "Button", link: "Text link", chip: "Chip", avatar: "Round icon" };

function MenuSelect({ value, onChange, menus, label }: { value: string | undefined; onChange: (v: string | undefined) => void; menus: Props["menus"]; label: string }) {
  return (
    <select aria-label={label} value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)} className={`${small} w-full`}>
      <option value="">None</option>
      {menus.map((m) => (
        <option key={m.id} value={m.id}>
          {m.name}
        </option>
      ))}
    </select>
  );
}

function BarItems({ items, onChange, colors, label }: { items: BarItem[]; onChange: (v: BarItem[]) => void; colors: Record<string, string>; label: string }) {
  return (
    <ListEditor<BarItem>
      items={items}
      onChange={onChange}
      max={6}
      addLabel={`Add ${label} item`}
      create={() => ({ text: "New message" })}
      render={(item, update) => (
        <>
          <input aria-label="Text" value={item.text} maxLength={200} onChange={(e) => update({ text: e.target.value })} className={`${small} w-full`} />
          <div className="grid grid-cols-2 gap-1.5">
            <IconInput label="Icon" value={item.icon} onChange={(icon) => update({ icon })} />
            <input aria-label="Link" value={item.href ?? ""} placeholder="Link (optional)" onChange={(e) => update({ href: e.target.value || undefined })} className={`${small} w-full`} />
          </div>
          <ColorValueInput label="Text color" value={item.color} onChange={(color) => update({ color })} colors={colors} />
        </>
      )}
    />
  );
}

export function HeaderForm({ header, set, colors, shadows, menus }: Props) {
  const ann = header.announcement;
  const setAnn = (patch: Partial<NonNullable<HeaderConfig["announcement"]>>) => set({ announcement: { start: [], end: [], ...ann, ...patch } });
  const search = header.search;
  const setSearch = (patch: Partial<NonNullable<HeaderConfig["search"]>>) => set({ search: { placeholder: "Search…", ...search, ...patch } });

  return (
    <>
      <Section title="Header layout" open>
        <Field label="Layout">
          <select aria-label="Header layout" value={header.layout} onChange={(e) => set({ layout: e.target.value as HeaderConfig["layout"] })} className={`${small} w-full`}>
            {HEADER_LAYOUTS.map((l) => (
              <option key={l} value={l}>
                {LAYOUT_LABEL[l]}
              </option>
            ))}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="When scrolling">
            <select aria-label="Header position" value={header.position} onChange={(e) => set({ position: e.target.value as HeaderConfig["position"] })} className={`${small} w-full`}>
              <option value="sticky">Stays on top</option>
              <option value="static">Scrolls away</option>
            </select>
          </Field>
          <Field label="Height (px)">
            <NumberInput label="Header height" value={header.height} min={40} max={160} onChange={(v) => v && set({ height: v })} className="w-full" />
          </Field>
        </div>
        <Field label="Background">
          <ColorValueInput label="Header background" value={header.background} onChange={(background) => set({ background })} colors={colors} />
        </Field>
        <Field label="Text">
          <ColorValueInput label="Header text" value={header.color} onChange={(color) => set({ color })} colors={colors} />
        </Field>
        <Field label="Shadow">
          <select aria-label="Header shadow" value={header.shadow ?? ""} onChange={(e) => set({ shadow: e.target.value || undefined })} className={`${small} w-full`}>
            <option value="">None</option>
            {shadows.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Check label="Frosted glass (see-through with blur)" checked={!!header.glass} onChange={(glass) => set({ glass: glass || undefined })} />
      </Section>

      <Section title="Announcement bar">
        <Check label="Show announcement bar" checked={!!ann && ann.enabled !== false} onChange={(on) => setAnn({ enabled: on })} />
        {ann && ann.enabled !== false && (
          <>
            <Field label="Background">
              <ColorValueInput label="Announcement background" value={ann.background} onChange={(background) => setAnn({ background })} colors={colors} emptyLabel="Accent" />
            </Field>
            <Field label="Text">
              <ColorValueInput label="Announcement text" value={ann.color} onChange={(color) => setAnn({ color })} colors={colors} emptyLabel="Text on accent" />
            </Field>
            <p className="text-xs font-medium text-slate-600">Left side</p>
            <BarItems label="left" items={ann.start} onChange={(start) => setAnn({ start })} colors={colors} />
            <Field label="Left side shows">
              <VisibilitySelect label="Left side visibility" value={ann.startVisibility} onChange={(startVisibility) => setAnn({ startVisibility })} />
            </Field>
            <p className="text-xs font-medium text-slate-600">Right side</p>
            <BarItems label="right" items={ann.end} onChange={(end) => setAnn({ end })} colors={colors} />
            <Field label="Right side shows">
              <VisibilitySelect label="Right side visibility" value={ann.endVisibility} onChange={(endVisibility) => setAnn({ endVisibility })} />
            </Field>
            <Check label="Visitors can close it" checked={!!ann.dismissible} onChange={(d) => setAnn({ dismissible: d || undefined })} />
          </>
        )}
      </Section>

      <Section title="Logo">
        <ImageField label="Logo image" value={header.logo.image?.src ?? ""} onChange={(src) => set({ logo: { ...header.logo, image: src ? { src, alt: header.logo.image?.alt ?? "" } : undefined } })} />
        <Field label="Name">
          <input value={header.logo.title ?? ""} maxLength={80} onChange={(e) => set({ logo: { ...header.logo, title: e.target.value || undefined } })} className={`${small} w-full`} />
        </Field>
        <Field label="Name color">
          <ColorValueInput label="Logo name color" value={header.logo.titleColor} onChange={(titleColor) => set({ logo: { ...header.logo, titleColor } })} colors={colors} />
        </Field>
        <Field label="Line under the name">
          <input value={header.logo.subtitle ?? ""} maxLength={120} onChange={(e) => set({ logo: { ...header.logo, subtitle: e.target.value || undefined } })} className={`${small} w-full`} />
        </Field>
      </Section>

      <Section title="Search box">
        <Check label="Show a search box" checked={!!search && search.enabled !== false} onChange={(on) => setSearch({ enabled: on })} />
        {search && search.enabled !== false && (
          <>
            <Field label="Placeholder">
              <input value={search.placeholder} maxLength={120} onChange={(e) => setSearch({ placeholder: e.target.value })} className={`${small} w-full`} />
            </Field>
            <Field label="Badge" hint="Short text inside the box, e.g. “184 items”.">
              <input value={search.badge ?? ""} maxLength={30} onChange={(e) => setSearch({ badge: e.target.value || undefined })} className={`${small} w-full`} />
            </Field>
            <Field label="Shows">
              <VisibilitySelect label="Search visibility" value={search.visibility} onChange={(visibility) => setSearch({ visibility })} />
            </Field>
          </>
        )}
      </Section>

      <Section title="Buttons & icons on the right">
        <ListEditor<HeaderAction>
          items={header.actions}
          onChange={(actions) => set({ actions })}
          max={6}
          addLabel="Add button or icon"
          create={() => ({ type: "button", text: "Subscribe", href: "/" })}
          render={(a, update) => (
            <>
              <div className="grid grid-cols-2 gap-1.5">
                <select aria-label="Kind" value={a.type} onChange={(e) => update({ type: e.target.value as HeaderAction["type"] })} className={`${small} w-full`}>
                  {ACTION_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {ACTION_LABEL[t]}
                    </option>
                  ))}
                </select>
                <IconInput label="Icon" value={a.icon} onChange={(icon) => update({ icon })} />
              </div>
              {a.type !== "avatar" && <input aria-label="Text" value={a.text ?? ""} maxLength={60} placeholder="Text" onChange={(e) => update({ text: e.target.value || undefined })} className={`${small} w-full`} />}
              <input aria-label="Link" value={a.href ?? ""} placeholder="Link, e.g. /blog (optional)" onChange={(e) => update({ href: e.target.value || undefined })} className={`${small} w-full`} />
              <ColorValueInput label="Background" value={a.background} onChange={(background) => update({ background })} colors={colors} emptyLabel="Default background" />
              <ColorValueInput label="Text color" value={a.color} onChange={(color) => update({ color })} colors={colors} emptyLabel="Default text" />
              <VisibilitySelect label="Visibility" value={a.visibility} onChange={(visibility) => update({ visibility })} />
            </>
          )}
        />
      </Section>

      <Section title="Menus in the header">
        <Field label="Main menu">
          <MenuSelect label="Main menu" value={header.nav?.menu} menus={menus} onChange={(menu) => set({ nav: menu ? { style: "links", ...header.nav, menu } : undefined })} />
        </Field>
        {header.nav && (
          <>
            <Field label="Main menu style">
              <select aria-label="Main menu style" value={header.nav.style} onChange={(e) => set({ nav: { ...header.nav!, style: e.target.value as (typeof NAV_STYLES)[number] } })} className={`${small} w-full`}>
                {NAV_STYLES.map((s) => (
                  <option key={s} value={s}>
                    {NAV_LABEL[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Current page color">
              <ColorValueInput label="Main menu active color" value={header.nav.active?.color} onChange={(color) => set({ nav: { ...header.nav!, active: { ...header.nav!.active, color } } })} colors={colors} emptyLabel="Accent" />
            </Field>
          </>
        )}
        <Field label="Second row (e.g. category pills)">
          <MenuSelect
            label="Second row menu"
            value={header.subnav?.menu}
            menus={menus}
            onChange={(menu) => set({ subnav: menu ? { style: "pills", scroll: "horizontal", ...header.subnav, menu } : undefined })}
          />
        </Field>
        {header.subnav && (
          <>
            <Field label="Second row style">
              <select aria-label="Second row style" value={header.subnav.style} onChange={(e) => set({ subnav: { ...header.subnav!, style: e.target.value as (typeof NAV_STYLES)[number] } })} className={`${small} w-full`}>
                {NAV_STYLES.map((s) => (
                  <option key={s} value={s}>
                    {NAV_LABEL[s]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Second row background">
              <ColorValueInput label="Second row background" value={header.subnav.background} onChange={(background) => set({ subnav: { ...header.subnav!, background } })} colors={colors} emptyLabel="Card" />
            </Field>
            <Field label="Current page background">
              <ColorValueInput label="Second row active background" value={header.subnav.active?.background} onChange={(background) => set({ subnav: { ...header.subnav!, active: { ...header.subnav!.active, background } } })} colors={colors} emptyLabel="Accent" />
            </Field>
            <Field label="Current page text">
              <ColorValueInput label="Second row active text" value={header.subnav.active?.color} onChange={(color) => set({ subnav: { ...header.subnav!, active: { ...header.subnav!.active, color } } })} colors={colors} emptyLabel="Text on accent" />
            </Field>
            <Check label="Scroll sideways on small screens" checked={header.subnav.scroll === "horizontal"} onChange={(h) => set({ subnav: { ...header.subnav!, scroll: h ? "horizontal" : "wrap" } })} />
          </>
        )}
      </Section>
    </>
  );
}
