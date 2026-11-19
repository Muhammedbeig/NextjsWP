import { getCurrentUser } from "@/lib/auth/guard";
import { PACKAGE_NAME, readPackageFile } from "@/site-packages/store";

// Download a saved site package (Admin only).
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const user = await getCurrentUser();
  const { name } = await params;
  if (user?.role !== "ADMIN" || !PACKAGE_NAME.test(name)) return new Response("Not found", { status: 404 });
  try {
    const data = await readPackageFile(name);
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${name}.zip"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
