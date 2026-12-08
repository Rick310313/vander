import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import Prajied from "@/components/Prajied";
import { saveGraduation, decideExam } from "../actions";
export const dynamic = "force-dynamic";
type G = Awaited<ReturnType<typeof db.graduation.findMany>>[number];
function Form({ g, order }: { g?: G; order?: number }) {
  return (
    <form action={saveGraduation} className="stack">
      {g && <input type="hidden" name="id" value={g.id} />}
      <div className="row3"><label>Ordem<input name="order" type="number" defaultValue={g?.order ?? order} required /></label><label>Nome<input name="name" defaultValue={g?.name} required /></label><label>Tempo mínimo (meses)<input name="minMonths" type="number" defaultValue={g?.minMonths ?? 3} /></label></div>
      <div className="row3"><label>Cor 1<input name="color" type="color" defaultValue={g?.color ?? "#ffffff"} /></label><label>Cor 2 (opcional)<input name="color2" defaultValue={g?.color2 ?? ""} placeholder="#ff0000" /></label><label>Cor 3 (opcional)<input name="color3" defaultValue={g?.color3 ?? ""} placeholder="#ffffff" /></label></div>
      <label>Conteúdo técnico do exame (gradebook)<textarea name="curriculum" rows={5} defaultValue={g?.curriculum ?? ""} /></label>
      <button className="btn sm">{g ? "Salvar" : "Adicionar graduação"}</button>
    </form>
  );
}
export default async function P() {
  await requireModule("graduacoes");
  const [levels, reqs] = await Promise.all([db.graduation.findMany({ orderBy: { order: "asc" } }), db.graduationRequest.findMany({ where: { status: "PENDENTE" }, include: { student: { include: { academy: true, graduation: true } }, professor: true }, orderBy: { createdAt: "asc" } })]);
  const gname = Object.fromEntries(levels.map((g) => [g.id, g.name]));
  return (
    <>
      <h1>Graduações</h1>
      <h2>Exames a homologar</h2>
      <div className="table-wrap"><table><thead><tr><th>Aluno</th><th>Academia / Professor</th><th>De → Para</th><th>Exame</th><th></th></tr></thead><tbody>
        {reqs.map((r) => <tr key={r.id}><td><b>{r.student.name}</b></td><td className="small">{r.student.academy?.name}<br />{r.professor.name}</td><td className="small">{r.student.graduation?.name ?? "—"} → <b>{gname[r.toGraduationId]}</b></td><td>{fmtDate(r.examDate)}</td>
          <td><div className="inline">{["APROVADO", "RECUSADO"].map((d) => <form key={d} action={decideExam}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="decision" value={d} /><button className={"btn sm " + (d === "APROVADO" ? "ok" : "danger")}>{d === "APROVADO" ? "Homologar" : "Recusar"}</button></form>)}</div></td></tr>)}
        {!reqs.length && <tr><td colSpan={5} className="muted">Nenhum exame pendente.</td></tr>}
      </tbody></table></div>
      <h2>Níveis de graduação</h2>
      <p className="muted small">Estes níveis vão ser preenchidos com o conteúdo oficial dos gradebooks da FFMTE.</p>
      {levels.map((g) => <details key={g.id} className="box"><summary>{g.order}. <Prajied c1={g.color} c2={g.color2} c3={g.color3} /> {g.name}</summary><div style={{ marginTop: 12 }}><Form g={g} /></div></details>)}
      <details className="box"><summary>➕ Nova graduação</summary><div style={{ marginTop: 12 }}><Form order={(levels.at(-1)?.order ?? 0) + 1} /></div></details>
    </>
  );
}
