import type { Metadata } from "next";
import { revalidatePath } from "next/cache";
import { bylineSettingsSchema } from "@/authors/byline";
import { ui } from "@/components/ui/styles";
import { requireRole } from "@/lib/auth/guard";
import { getBylineSettings, saveBylineSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

async function saveByline(formData: FormData) {
  "use server";
  await requireRole("ADMIN");
  const parsed = bylineSettingsSchema.safeParse({
    showAvatars: formData.get("showAvatars") === "on",
    showReviewer: formData.get("showReviewer") === "on",
    showReadingTime: formData.get("showReadingTime") === "on",
    dateMode: formData.get("dateMode"),
    position: formData.get("position"),
  });
  if (!parsed.success) return;
  await saveBylineSettings(parsed.data);
  revalidatePath("/", "layout");
}

function Check({ name, label, checked }: { name: string; label: string; checked: boolean }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" name={name} defaultChecked={checked} className="h-4 w-4" />
      {label}
    </label>
  );
}

export default async function SettingsPage() {
  await requireRole("ADMIN");
  const byline = await getBylineSettings();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className={ui.h1}>Settings</h1>
      <form action={saveByline} className={`${ui.card} space-y-4`}>
        <div>
          <h2 className="font-semibold">Bylines</h2>
          <p className={ui.muted}>How authors, reviewers and dates appear on posts.</p>
        </div>
        <Check name="showAvatars" label="Show author photos" checked={byline.showAvatars} />
        <Check name="showReviewer" label="Show “Reviewed by” and “Fact-checked by”" checked={byline.showReviewer} />
        <Check name="showReadingTime" label="Show reading time" checked={byline.showReadingTime} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={ui.label}>Dates</span>
            <select name="dateMode" defaultValue={byline.dateMode} className={ui.input}>
              <option value="published">Published date</option>
              <option value="updated">Updated date (when edited)</option>
              <option value="both">Both</option>
            </select>
          </label>
          <label className="block">
            <span className={ui.label}>Position</span>
            <select name="position" defaultValue={byline.position} className={ui.input}>
              <option value="top">Top of the post</option>
              <option value="bottom">Bottom of the post</option>
              <option value="both">Top and bottom</option>
            </select>
          </label>
        </div>
        <button type="submit" className={ui.primary}>
          Save
        </button>
      </form>
      <p className={ui.muted}>Site identity, homepage and other settings arrive with later milestones.</p>
    </div>
  );
}
