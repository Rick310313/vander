import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { saveDocument } from "../actions";
export const dynamic = "force-dynamic";
export default async function P() {
  await requireModule("documentos");
  const list = await db.document.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <h1>Documentos institucionais</h1><p className="muted">Atas, relatórios, regulamentos e comunicados. Documentos marcados como públicos aparecem na página “A Federação”.</p>
      <details className="box"><summary>➕ Novo documento</summary>
        <form action={saveDocument} className="stack" style={{ marginTop: 12 }}>
          <div className="row3"><label>Título<input name="title" required /></label><label>Tipo<select name="kind">{["ATA", "RELATORIO", "COMUNICADO", "REGULAMENTO", "ESTATUTO"].map((k) => <option key={k}>{k}</option>)}</select></label><label>Arquivo PDF<input name="file" type="file" accept="application/pdf,image/*" /></label></div><div className="row"><label>…ou link (Drive etc.)<input name="url" /></label></div>
          <label>Texto / pauta<textarea name="body" rows={4} /></label>
          <label className="check"><input type="checkbox" name="public" /> Documento público (aparece no site)</label>
          <button className="btn sm">Salvar</button>
        </form>
      </details>
      <div className="table-wrap" style={{ marginTop: 12 }}><table><thead><tr><th>Data</th><th>Tipo</th><th>Título</th><th>Acesso</th></tr></thead><tbody>
        {list.map((d) => <tr key={d.id}><td>{fmtDate(d.createdAt)}</td><td>{d.kind}</td><td>{d.url ? <a className="textlink" href={d.url} target="_blank" rel="noreferrer">{d.title}</a> : d.title}{d.body && <div className="muted small">{d.body}</div>}</td><td><span className={"pill " + (d.restricted ? "warn" : "ok")}>{d.restricted ? "Restrito" : "Público"}</span></td></tr>)}
      </tbody></table></div>
    </>
  );
}
