import { put } from "@vercel/blob";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");
export const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", pdf: "application/pdf" };
const MAX = 4 * 1024 * 1024;
const TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif", "application/pdf": "pdf" };

// Envia um arquivo do formulário e devolve a URL pública (ou null se nenhum arquivo foi escolhido).
// Na Cloudflare usa o bucket R2 ligado como UPLOADS (ver wrangler.jsonc).
// Na Vercel usa o Vercel Blob (BLOB_READ_WRITE_TOKEN). Fora da Vercel salva na pasta ./uploads
// (servida por app/arquivos/[...path]/route.ts).
export async function uploadFile(v: FormDataEntryValue | null, folder: string, kinds: ("image" | "pdf")[] = ["image", "pdf"]): Promise<string | null> {
  if (!v || typeof v === "string" || v.size === 0) return null;
  const ext = TYPES[v.type];
  const imgOnly = !kinds.includes("pdf");
  if (!ext || (imgOnly && ext === "pdf") || (!kinds.includes("image") && ext !== "pdf"))
    throw new Error(imgOnly ? "Formato de imagem não aceito. Use foto JPG ou PNG." : "Formato de arquivo não aceito (use JPG, PNG, WEBP ou PDF).");
  if (v.size > MAX) throw new Error("Arquivo muito grande (máximo 4 MB). Tente uma foto menor ou tire um print dela.");
  const name = `${folder}/${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}.${ext}`;
  const r2 = uploadsBucket();
  if (r2) {
    await r2.put(name, await v.arrayBuffer(), { httpMetadata: { contentType: v.type } });
    return `/arquivos/${name}`;
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const r = await put(name, v, { access: "public", contentType: v.type });
    return r.url;
  }
  if (process.env.VERCEL) throw new Error("Upload não configurado: crie um Blob Store na Vercel.");
  const dest = path.join(UPLOAD_DIR, name);
  await mkdir(path.dirname(dest), { recursive: true });
  await writeFile(dest, Buffer.from(await v.arrayBuffer()));
  return `/arquivos/${name}`;
}

type R2Like = {
  put(k: string, v: ArrayBuffer, o?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(k: string): Promise<{ arrayBuffer(): Promise<ArrayBuffer>; httpMetadata?: { contentType?: string } } | null>;
};
// Bucket R2 da Cloudflare, se o site estiver rodando lá.
export function uploadsBucket(): R2Like | null {
  try {
    return ((getCloudflareContext().env as Record<string, unknown>).UPLOADS as R2Like) ?? null;
  } catch {
    return null;
  }
}
