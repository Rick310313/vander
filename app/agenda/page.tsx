import Link from "next/link";
import { db } from "@/lib/db";
import { dayMonth } from "@/lib/format";
import { EVENT_TYPES } from "@/lib/permissions";
export const metadata = { title: "Agenda" };
export const dynamic = "force-dynamic";
export default async function Agenda({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  const { tipo } = await searchParams;
  const now = new Date();
  const where = { published: true, ...(tipo ? { type: tipo } : {}) };
  const [next, past] = await Promise.all([
    db.event.findMany({ where: { ...where, date: { gte: now } }, orderBy: { date: "asc" } }),
    db.event.findMany({ where: { ...where, date: { lt: now } }, orderBy: { date: "desc" }, take: 10 }),
  ]);
  const Row = ({ e }: { e: (typeof next)[number] }) => { const d = dayMonth(e.date); return (
    <Link href={`/agenda/${e.id}`} className="event-row"><div className="datebox"><b>{d.day}</b><small>{d.month}</small></div><div><h3>{e.title}</h3><p>{e.location}</p></div><span className="pill">{EVENT_TYPES[e.type]}</span></Link>
  ); };
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Calendário institucional</div><h1>Agenda e eventos</h1><p className="sub">Campeonatos, graduações, cursos e seminários da Federação.</p>
        <div className="inline" style={{ marginTop: 16 }}><Link className={"btn sm" + (tipo ? " secondary" : "")} href="/agenda">Todos</Link>{Object.entries(EVENT_TYPES).filter(([k]) => k !== "REUNIAO").map(([k, v]) => <Link key={k} className={"btn sm" + (tipo === k ? "" : " secondary")} href={`/agenda?tipo=${k}`}>{v}</Link>)}</div>
      </div></section>
      <section className="section"><div className="wrap">
        <h2>Próximos</h2>{next.map((e) => <Row key={e.id} e={e} />)}{!next.length && <p className="muted">Nenhum evento agendado.</p>}
        {past.length > 0 && <><h2 style={{ marginTop: 40 }}>Realizados</h2>{past.map((e) => <Row key={e.id} e={e} />)}</>}
      </div></section>
    </main>
  );
}
