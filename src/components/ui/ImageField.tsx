"use client";

import { useState } from "react";
import { pickFile, uploadImage } from "@/editor/upload";
import { ui } from "./styles";

// Upload / replace / remove one image. Stores the image URL.
export function ImageField({
  label,
  value,
  onChange,
  round = false,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  round?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const choose = async () => {
    const file = await pickFile();
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      onChange((await uploadImage(file)).url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <span className={ui.label}>{label}</span>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded images, sizes unknown
        <img
          src={value}
          alt=""
          className={`mb-2 border border-slate-200 object-cover ${round ? "h-20 w-20 rounded-full" : "aspect-video w-full rounded-md"}`}
        />
      )}
      <div className="flex gap-2">
        <button type="button" onClick={choose} disabled={busy} className={ui.button}>
          {busy ? "Uploading…" : value ? "Replace" : "Upload image"}
        </button>
        {value && (
          <button type="button" onClick={() => onChange("")} className={ui.button}>
            Remove
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
