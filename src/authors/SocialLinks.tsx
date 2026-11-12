import { parseSocials, socialHref, SOCIAL_KEYS, SOCIAL_LABEL } from "./profile";

export function SocialLinks({ socials }: { socials: unknown }) {
  const values = parseSocials(socials);
  const links = SOCIAL_KEYS.flatMap((key) => {
    const href = values[key] ? socialHref(key, values[key]) : null;
    return href ? [{ key, href }] : [];
  });
  if (links.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-3 text-sm">
      {links.map(({ key, href }) => (
        <li key={key}>
          <a href={href} rel="noopener noreferrer me" target={key === "email" ? undefined : "_blank"} className="text-slate-600 underline-offset-2 hover:underline">
            {SOCIAL_LABEL[key]}
          </a>
        </li>
      ))}
    </ul>
  );
}
