import Link from "next/link";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
export const metadata = { title: "Notícias" };
export const dynamic = "force-dynamic";
export default async function Noticias() {
  const news = await db.news.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Comunicação oficial</div><h1>Notícias e comunicados</h1></div></section>
      <section className="section"><div className="wrap grid">
        {news.map((n) => (
          <Link key={n.id} href={`/noticias/${n.slug}`} className="card">
            <div className="thumb">{n.imageUrl ? <img src={n.imageUrl} alt="" /> : "FFMTE"}</div>
            <span className="pill">{n.category}</span><h3 style={{ marginTop: 10 }}>{n.title}</h3><p>{n.excerpt}</p><p className="small" style={{ marginTop: 8 }}>{fmtDate(n.publishedAt)}</p>
          </Link>
        ))}
        {!news.length && <p className="muted">Nenhuma notícia publicada.</p>}
      </div></section>
    </main>
  );
}
