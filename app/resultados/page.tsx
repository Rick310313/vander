import Link from "next/link";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/format";
export const metadata = { title: "Resultados e ranking" };
export const dynamic = "force-dynamic";
export default async function Resultados() {
  const year = new Date().getFullYear();
  const [events, results] = await Promise.all([
    db.event.findMany({ where: { results: { some: {} } }, orderBy: { date: "desc" }, include: { _count: { select: { results: true } } } }),
    db.result.findMany({ where: { event: { date: { gte: new Date(`${year}-01-01`) } } } }),
  ]);
  const map = new Map<string, { name: string; academy: string; points: number; golds: number }>();
  for (const r of results) {
    const k = r.userId ?? r.athleteName;
    const cur = map.get(k) ?? { name: r.athleteName, academy: r.academyName ?? "", points: 0, golds: 0 };
    cur.points += r.points; if (r.position === 1) cur.golds++;
    map.set(k, cur);
  }
  const ranking = [...map.values()].sort((a, b) => b.points - a.points || b.golds - a.golds).slice(0, 20);
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Resultados homologados</div><h1>Resultados e ranking</h1><p className="sub">Pontuação: 1º lugar 10 pts, 2º 6 pts, 3º 3 pts (ajustável pela Federação).</p></div></section>
      <section className="section"><div className="wrap grid g2">
        <div><h2>Ranking estadual {year}</h2><div className="table-wrap"><table><thead><tr><th>#</th><th>Atleta</th><th>Academia</th><th>Ouros</th><th>Pontos</th></tr></thead><tbody>
          {ranking.map((r, i) => <tr key={r.name + i}><td>{i + 1}</td><td>{r.name}</td><td className="muted">{r.academy}</td><td>{r.golds}</td><td><b>{r.points}</b></td></tr>)}
        </tbody></table></div></div>
        <div><h2>Eventos com resultado</h2>{events.map((e) => <Link key={e.id} href={`/agenda/${e.id}`} className="card" style={{ display: "block", marginBottom: 12 }}><h3>{e.title}</h3><p>{fmtDate(e.date)} • {e._count.results} resultados</p></Link>)}</div>
      </div></section>
    </main>
  );
}
