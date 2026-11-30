import { revalidatePath } from "next/cache";
import { ImportError } from "@/importers/starbucks/homepage";
import { getCurrentUser } from "@/lib/auth/guard";
import { importPage, sourceFromZip } from "@/site-pages/import-page";

// Upload one Starbucks-…-Package.zip; it becomes a draft page (Admins and Editors, same origin only).
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return Response.json({ error: "Cross-site upload refused" }, { status: 403 });
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) return Response.json({ error: "Not allowed" }, { status: 403 });
  if (Number(request.headers.get("content-length") ?? 0) > 61 * 1024 * 1024) return Response.json({ error: "Page packages must be 60 MB or smaller" }, { status: 413 });

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "Expected a .zip file" }, { status: 400 });
  }
  if (!(file instanceof File)) return Response.json({ error: "Expected a .zip file" }, { status: 400 });

  try {
    const result = await importPage(sourceFromZip(new Uint8Array(await file.arrayBuffer())), user.id);
    revalidatePath("/admin/pages");
    return Response.json(result);
  } catch (error) {
    if (error instanceof ImportError) return Response.json({ error: error.message }, { status: 422 });
    console.error("Page package import failed", error);
    return Response.json({ error: "Import failed" }, { status: 500 });
  }
}
