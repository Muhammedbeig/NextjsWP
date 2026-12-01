export function Avatar({ name, src, size = 40 }: { name: string; src: string | null; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter((w) => /^[\p{L}\p{N}]/u.test(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  const style = { width: size, height: size };
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- uploaded avatars
    <img src={src} alt={name} width={size} height={size} loading="lazy" decoding="async" style={style} className="shrink-0 rounded-full border-2 border-white object-cover" />
  ) : (
    <span
      aria-hidden
      style={{ ...style, fontSize: size * 0.4 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full border-2 border-white bg-slate-200 font-semibold text-slate-600"
    >
      {initials}
    </span>
  );
}
