import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/settings";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = siteUrl();
  const fixed = ["", "/federacao", "/noticias", "/agenda", "/resultados", "/graduacoes", "/academias", "/filiacao", "/cadastro-professor", "/contato", "/validar", "/privacidade"].map((p) => ({ url: u + p }));
  const [news, events] = await Promise.all([db.news.findMany({ where: { published: true }, select: { slug: true, publishedAt: true } }), db.event.findMany({ where: { published: true }, select: { id: true } })]);
  return [...fixed, ...news.map((n) => ({ url: `${u}/noticias/${n.slug}`, lastModified: n.publishedAt })), ...events.map((e) => ({ url: `${u}/agenda/${e.id}` }))];
}
