import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { EVENT_TYPES, STATUS_LABEL } from "@/lib/permissions";
import { saveEvent, setRegistration } from "../actions";
export const dynamic = "force-dynamic";
type E = Awaited<ReturnType<typeof db.event.findMany>>[number];
function Form({ e }: { e?: E }) {
  return (
    <form action={saveEvent} className="stack">
      {e && <input type="hidden" name="id" value={e.id} />}
      <div className="row3"><label>Título<input name="title" defaultValue={e?.title} required /></label><label>Tipo<select name="type" defaultValue={e?.type ?? "CAMPEONATO"}>{Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label><label>Data e hora<input name="date" type="datetime-local" defaultValue={e ? new Date(e.date.getTime() - 3 * 36e5).toISOString().slice(0, 16) : ""} required /></label></div>
      <div className="row3"><label>Local<input name="location" defaultValue={e?.location} required /></label><label>Taxa de inscrição (R$)<input name="fee" type="number" step="0.01" defaultValue={e?.fee ?? ""} /></label><label>Imagem / cartaz<input name="imageFile" type="file" accept="image/*" /><input type="hidden" name="imageUrl" value={e?.imageUrl ?? ""} /></label></div>
      <label>Descrição / regulamento<textarea name="description" rows={4} defaultValue={e?.description ?? ""} /></label>
      <div className="inline"><label className="check"><input type="checkbox" name="published" defaultChecked={e?.published ?? true} /> Publicado no site</label><label className="check"><input type="checkbox" name="registrationOpen" defaultChecked={e?.registrationOpen ?? true} /> Inscrições abertas</label></div>
      <button className="btn sm">{e ? "Salvar" : "Criar evento"}</button>
    </form>
  );
}
export default async function P() {
  await requireModule("eventos");
  const list = await db.event.findMany({ orderBy: { date: "desc" }, include: { registrations: { include: { user: { include: { academy: true } } } } } });
  return (
    <>
      <h1>Eventos</h1>
      <details className="box" open={!list.length}><summary>➕ Novo evento</summary><div style={{ marginTop: 12 }}><Form /></div></details>
      {list.map((e) => (
        <details key={e.id} className="box"><summary>{fmtDate(e.date)} — {e.title} <span className="pill">{EVENT_TYPES[e.type]}</span> <span className="muted small">{e.registrations.length} inscrições</span></summary>
          <div style={{ marginTop: 12 }}><Form e={e} /></div>
          {e.registrations.length > 0 && <><h2>Inscrições</h2><div className="table-wrap"><table><thead><tr><th>Atleta</th><th>Academia</th><th>Categoria</th><th>Situação</th></tr></thead><tbody>
            {e.registrations.map((r) => <tr key={r.id}><td>{r.user.name}</td><td>{r.user.academy?.name}</td><td>{r.category}</td><td><form action={setRegistration} className="inline"><input type="hidden" name="id" value={r.id} /><select name="status" defaultValue={r.status} style={{ width: 130, padding: 6 }}>{["PENDENTE", "CONFIRMADA", "CANCELADA"].map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select><button className="btn sm secondary">OK</button></form></td></tr>)}
          </tbody></table></div></>}
        </details>
      ))}
    </>
  );
}
