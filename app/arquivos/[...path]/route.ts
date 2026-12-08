import { readFile } from "fs/promises";
import path from "path";
import { UPLOAD_DIR, MIME, uploadsBucket } from "@/lib/upload";

export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const r2 = uploadsBucket();
  if (r2) {
    const key = parts.join("/");
    const type = MIME[key.split(".").pop()?.toLowerCase() ?? ""];
    const obj = type && !parts.some((p) => p === ".." || p === "") ? await r2.get(key) : null;
    if (!obj) return new Response("Não encontrado", { status: 404 });
    return new Response(await obj.arrayBuffer(), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
  }
  const file = path.resolve(UPLOAD_DIR, ...parts);
  if (!file.startsWith(UPLOAD_DIR + path.sep)) return new Response("Não encontrado", { status: 404 });
  const type = MIME[path.extname(file).slice(1).toLowerCase()];
  if (!type) return new Response("Não encontrado", { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(file)), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Não encontrado", { status: 404 });
  }
}
