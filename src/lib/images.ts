import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_WIDTH = 2400;

// Detected from the bytes, never from the client's MIME type.
const FORMATS = {
  jpeg: { ext: "jpg", mime: "image/jpeg" },
  png: { ext: "png", mime: "image/png" },
  webp: { ext: "webp", mime: "image/webp" },
  gif: { ext: "gif", mime: "image/gif" },
  heif: { ext: "avif", mime: "image/avif" },
} as const;

export type ProcessedImage = { data: Buffer; ext: string; mime: string; width: number; height: number };

export class ImageError extends Error {}

// Re-encodes the image (drops metadata and anything hidden in the file), fixes rotation, limits the width.
export async function processImage(input: Buffer): Promise<ProcessedImage> {
  let format: string | undefined;
  try {
    format = (await sharp(input).metadata()).format;
  } catch {
    throw new ImageError("This file is not an image we can read.");
  }
  const target = format && format in FORMATS ? FORMATS[format as keyof typeof FORMATS] : null;
  if (!target) throw new ImageError("Use a JPEG, PNG, WebP, GIF or AVIF image.");

  let pipeline = sharp(input, { animated: format === "gif" })
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true });
  pipeline =
    format === "jpeg" ? pipeline.jpeg({ quality: 82, mozjpeg: true })
    : format === "png" ? pipeline.png()
    : format === "webp" ? pipeline.webp({ quality: 82 })
    : format === "gif" ? pipeline.gif()
    : pipeline.avif({ quality: 60 });

  const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
  return { data, ext: target.ext, mime: target.mime, width: info.width, height: info.pageHeight ?? info.height };
}

export function uploadPath(ext: string, now = new Date()): string {
  const month = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  return `${month}/${randomUUID()}.${ext}`;
}
