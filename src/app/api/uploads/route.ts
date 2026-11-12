import { getCurrentUser } from "@/lib/auth/guard";
import { db } from "@/lib/db";
import { ImageError, MAX_UPLOAD_BYTES, processImage, uploadPath } from "@/lib/images";
import { saveUpload } from "@/lib/storage";

// Image upload for the editor, cover images and avatars. Signed-in users only, same origin only.
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not signed in" }, { status: 401 });

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return Response.json({ error: "Cross-site upload refused" }, { status: 403 });
  }

  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_UPLOAD_BYTES + 64 * 1024) return tooLarge();

  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return Response.json({ error: "Expected a file upload" }, { status: 400 });
  }
  if (!(file instanceof File)) return Response.json({ error: "Expected a file upload" }, { status: 400 });
  if (file.size > MAX_UPLOAD_BYTES) return tooLarge();

  try {
    const image = await processImage(Buffer.from(await file.arrayBuffer()));
    const url = await saveUpload(uploadPath(image.ext), image.data);
    const media = await db.media.create({
      data: {
        url,
        filename: file.name.slice(0, 200) || "image",
        mimeType: image.mime,
        width: image.width,
        height: image.height,
        size: image.data.length,
      },
    });
    return Response.json({ id: media.id, url, width: image.width, height: image.height });
  } catch (error) {
    if (error instanceof ImageError) return Response.json({ error: error.message }, { status: 415 });
    console.error("Upload failed", error);
    return Response.json({ error: "Upload failed" }, { status: 500 });
  }
}

function tooLarge() {
  return Response.json({ error: "Images must be 10 MB or smaller" }, { status: 413 });
}
