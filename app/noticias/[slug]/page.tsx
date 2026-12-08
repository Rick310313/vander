import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
export const dynamic = "force-dynamic";
export default async function Noticia({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const n = await db.news.findUnique({ where: { slug } });
  if (!n || !n.published) notFound();
  return (
    <main>
      <section className="page-head"><div className="wrap"><Link className="textlink" href="/noticias">← Notícias</Link><h1>{n.title}</h1><p className="muted">{n.category} • {fmtDate(n.publishedAt)}</p></div></section>
      <section className="section"><div className="wrap prose">
        {n.imageUrl && <img src={n.imageUrl} alt="" style={{ borderRadius: 14, marginBottom: 20 }} />}
        {n.body.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}
      </div></section>
    </main>
  );
}
