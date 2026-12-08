import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { fmtDate, fmtMoney } from "@/lib/format";
import { EVENT_TYPES } from "@/lib/permissions";
import { registerEvent } from "@/app/actions";
export const dynamic = "force-dynamic";
export default async function Evento({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params; const { ok } = await searchParams;
  const e = await db.event.findUnique({ where: { id }, include: { results: { orderBy: [{ category: "asc" }, { position: "asc" }] } } });
  if (!e || !e.published) notFound();
  const u = await currentUser();
  const reg = u ? await db.eventRegistration.findUnique({ where: { eventId_userId: { eventId: e.id, userId: u.id } } }) : null;
  const future = e.date >= new Date();
  return (
    <main>
      <section className="page-head"><div className="wrap"><Link className="textlink" href="/agenda">← Agenda</Link><div className="eyebrow" style={{ marginTop: 10 }}>{EVENT_TYPES[e.type]}</div><h1>{e.title}</h1><p className="muted">📅 {fmtDate(e.date)} • 📍 {e.location}{e.fee ? ` • 💳 ${fmtMoney(e.fee)}` : ""}</p></div></section>
      <section className="section"><div className="wrap grid g2">
        <div className="prose">{(e.description ?? "").split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}</div>
        <div className="card">
          <h3>Inscrição</h3>
          {ok && <div className="alert ok">Inscrição enviada! Acompanhe pela sua área.</div>}
          {!future ? <p>Evento encerrado.</p> : !e.registrationOpen ? <p>Inscrições fechadas.</p> : !u ? <p>Faça <Link className="textlink" href="/login">login na Área do Filiado</Link> para se inscrever.</p> : reg ? <p>Você já está inscrito(a). Situação: <b>{reg.status}</b></p> : (
            <form className="stack" action={registerEvent}>
              <input type="hidden" name="eventId" value={e.id} />
              {e.type === "CAMPEONATO" && <label>Categoria (idade / peso)<input name="category" placeholder="Ex.: Adulto masculino -71kg" required /></label>}
              <button className="btn">Confirmar inscrição</button>
            </form>
          )}
        </div>
      </div>
      {e.results.length > 0 && <div className="wrap"><h2>Resultados</h2><div className="table-wrap"><table><thead><tr><th>Categoria</th><th>Pos.</th><th>Atleta</th><th>Academia</th></tr></thead><tbody>{e.results.map((r) => <tr key={r.id}><td>{r.category}</td><td>{r.position}º</td><td>{r.athleteName}</td><td>{r.academyName}</td></tr>)}</tbody></table></div></div>}
      </section>
    </main>
  );
}
