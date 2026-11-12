import { z } from "zod";
import { socialsSchema } from "./profile";

const imageUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^(\/(?![/\\])|https?:\/\/)/i.test(v), "Use an uploaded image or an https:// link");

export const authorFormSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(100),
  slug: z.string().trim().max(80),
  avatar: imageUrl,
  jobTitle: z.string().trim().max(100),
  credentials: z.string().trim().max(100),
  shortBio: z.string().trim().max(400),
  bio: z.looseObject({ type: z.literal("doc") }).nullable(),
  expertise: z.array(z.string().trim().min(1).max(40)).max(20),
  location: z.string().trim().max(100),
  socials: socialsSchema,
  userId: z.string().max(40).nullable(),
});

export type AuthorForm = z.infer<typeof authorFormSchema>;
