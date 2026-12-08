import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { saveNews, deleteNews } from "../actions";
export const dynamic = "force-dynamic";
type N = Awaited<ReturnType<typeof db.news.findMany>>[number];
function Form({ n }: { n?: N }) {
  return (
    <form action={saveNews} className="stack">
      {n && <input type="hidden" name="id" value={n.id} />}
      <div className="row3"><label>Título<input name="title" defaultValue={n?.title} required /></label><label>Categoria<select name="category" defaultValue={n?.category ?? "Notícia"}>{["Notícia", "Comunicado", "Graduação", "Campeonato", "Curso"].map((c) => <option key={c}>{c}</option>)}</select></label><label>Imagem<input name="imageFile" type="file" accept="image/*" /><input type="hidden" name="imageUrl" value={n?.imageUrl ?? ""} /></label></div>
      <label>Resumo<input name="excerpt" defaultValue={n?.excerpt} required /></label>
      <label>Texto completo<textarea name="body" rows={7} defaultValue={n?.body} required /></label>
      <label className="check"><input type="checkbox" name="published" defaultChecked={n?.published ?? true} /> Publicar no site</label>
      <button className="btn sm">{n ? "Salvar" : "Publicar notícia"}</button>
    </form>
  );
}
export default async function P() {
  await requireModule("noticias");
  const list = await db.news.findMany({ orderBy: { publishedAt: "desc" } });
  return (
    <>
      <h1>Notícias e comunicados</h1>
      <details className="box"><summary>➕ Nova notícia</summary><div style={{ marginTop: 12 }}><Form /></div></details>
      {list.map((n) => <details key={n.id} className="box"><summary>{fmtDate(n.publishedAt)} — {n.title} {!n.published && <span className="pill warn">rascunho</span>}</summary><div style={{ marginTop: 12 }}><Form n={n} /><form action={deleteNews} style={{ marginTop: 8 }}><input type="hidden" name="id" value={n.id} /><button className="btn sm danger">Excluir</button></form></div></details>)}
    </>
  );
}
