import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { addResult, deleteResult } from "../actions";
export const dynamic = "force-dynamic";
export default async function P() {
  await requireModule("resultados");
  const [events, athletes] = await Promise.all([
    db.event.findMany({ where: { type: "CAMPEONATO" }, orderBy: { date: "desc" }, include: { results: { orderBy: [{ category: "asc" }, { position: "asc" }] } } }),
    db.user.findMany({ where: { role: "ALUNO", status: "ATIVO" }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <h1>Resultados e ranking</h1><p className="muted">Pontuação automática: 1º = 10, 2º = 6, 3º = 3, participação = 1.</p>
      {events.map((e) => (
        <details key={e.id} className="box" open={e.results.length === 0 && e.date < new Date()}><summary>{fmtDate(e.date)} — {e.title} <span className="muted small">{e.results.length} resultados</span></summary>
          <form action={addResult} className="inline" style={{ margin: "12px 0" }}>
            <input type="hidden" name="eventId" value={e.id} />
            <select name="userId" style={{ width: 200 }}><option value="">Atleta não filiado…</option>{athletes.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
            <input name="athleteName" placeholder="Nome (se não filiado)" style={{ width: 170 }} /><input name="academyName" placeholder="Academia" style={{ width: 140 }} />
            <input name="category" placeholder="Categoria" required style={{ width: 170 }} /><input name="position" type="number" min={1} placeholder="Pos." required style={{ width: 70 }} />
            <button className="btn sm">Lançar</button>
          </form>
          {e.results.length > 0 && <div className="table-wrap"><table><tbody>{e.results.map((r) => <tr key={r.id}><td>{r.category}</td><td>{r.position}º</td><td>{r.athleteName}</td><td className="muted">{r.academyName}</td><td>{r.points} pts</td><td><form action={deleteResult}><input type="hidden" name="id" value={r.id} /><button className="btn sm danger">Remover</button></form></td></tr>)}</tbody></table></div>}
        </details>
      ))}
    </>
  );
}
