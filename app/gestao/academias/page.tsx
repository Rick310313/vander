import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { STATUS_LABEL } from "@/lib/permissions";
import { saveAcademy } from "../actions";
export const dynamic = "force-dynamic";
type A = Awaited<ReturnType<typeof db.academy.findMany>>[number];
function Form({ a, profs }: { a?: A; profs: { id: string; name: string }[] }) {
  return (
    <form action={saveAcademy} className="stack">
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="row3"><label>Nome<input name="name" defaultValue={a?.name} required /></label><label>Cidade<input name="city" defaultValue={a?.city} required /></label><label>Situação<select name="status" defaultValue={a?.status ?? "ATIVO"}>{["ATIVO", "PENDENTE", "INATIVO"].map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select></label></div>
      <div className="row3"><label>Endereço<input name="address" defaultValue={a?.address ?? ""} /></label><label>Instagram<input name="instagram" defaultValue={a?.instagram ?? ""} /></label><label>Logotipo (imagem)<input name="logoFile" type="file" accept="image/*" /><input type="hidden" name="logoUrl" value={a?.logoUrl ?? ""} /></label></div>
      <label>Professor responsável<select name="ownerId" defaultValue={a?.ownerId ?? ""}><option value="">—</option>{profs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <button className="btn sm">{a ? "Salvar" : "Cadastrar academia"}</button>
    </form>
  );
}
export default async function P() {
  await requireModule("academias");
  const [list, profs] = await Promise.all([db.academy.findMany({ orderBy: [{ status: "desc" }, { name: "asc" }], include: { _count: { select: { members: true } } } }), db.user.findMany({ where: { role: { in: ["PROFESSOR", "ADMIN", "DIRETORIA"] }, status: { not: "INATIVO" } }, select: { id: true, name: true }, orderBy: { name: "asc" } })]);
  return (
    <>
      <h1>Academias</h1><p className="muted">Só academias com situação “Ativo” aparecem no site público.</p>
      <details className="box"><summary>➕ Nova academia</summary><div style={{ marginTop: 12 }}><Form profs={profs} /></div></details>
      {list.map((a) => <details key={a.id} className="box"><summary>{a.name} — {a.city} <span className={"pill " + (a.status === "ATIVO" ? "ok" : "warn")}>{STATUS_LABEL[a.status]}</span> <span className="muted small">{a._count.members} alunos</span></summary><div style={{ marginTop: 12 }}><Form a={a} profs={profs} /></div></details>)}
    </>
  );
}
