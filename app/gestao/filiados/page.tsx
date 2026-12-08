import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { STATUS_LABEL } from "@/lib/permissions";
import { updateMember } from "../actions";
export const dynamic = "force-dynamic";
export default async function P({ searchParams }: { searchParams: Promise<{ q?: string; tipo?: string }> }) {
  await requireModule("usuarios");
  const { q, tipo } = await searchParams;
  const [list, grads, acads] = await Promise.all([
    db.user.findMany({ where: { role: tipo ? tipo : { in: ["ALUNO", "PROFESSOR"] }, status: { not: "PENDENTE" }, ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { cpf: { contains: q.replace(/\D/g, "") || q } }] } : {}) }, include: { academy: true, graduation: true }, orderBy: { name: "asc" }, take: 200 }),
    db.graduation.findMany({ orderBy: { order: "asc" } }),
    db.academy.findMany({ orderBy: { name: "asc" } }),
  ]);
  return (
    <>
      <h1>Filiados</h1>
      <form className="inline" style={{ margin: "14px 0" }}><input name="q" defaultValue={q} placeholder="Buscar por nome, e-mail ou CPF" style={{ maxWidth: 320 }} /><select name="tipo" defaultValue={tipo ?? ""} style={{ maxWidth: 180 }}><option value="">Alunos e professores</option><option value="ALUNO">Alunos</option><option value="PROFESSOR">Professores</option></select><button className="btn sm">Buscar</button></form>
      <div className="table-wrap"><table><thead><tr><th>Reg.</th><th>Nome</th><th>Tipo</th><th>Graduação</th><th>Academia</th><th>Situação</th><th></th></tr></thead><tbody>
        {list.map((u) => (
          <tr key={u.id}><td>{u.memberNumber}</td><td><b>{u.name}</b><br /><span className="muted small">{u.email}</span></td>
            <td colSpan={5}>
              <form action={updateMember} className="inline">
                <input type="hidden" name="id" value={u.id} />
                <select name="role" defaultValue={u.role} style={{ width: 120 }}><option value="ALUNO">Aluno</option><option value="PROFESSOR">Professor</option></select>
                <select name="graduationId" defaultValue={u.graduationId ?? ""} style={{ width: 190 }}><option value="">—</option>{grads.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
                <select name="academyId" defaultValue={u.academyId ?? ""} style={{ width: 190 }}><option value="">—</option>{acads.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</select>
                <select name="status" defaultValue={u.status} style={{ width: 110 }}>{["ATIVO", "INATIVO", "RECUSADO"].map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}</select>
                <button className="btn sm secondary">Salvar</button>
              </form>
            </td>
          </tr>
        ))}
      </tbody></table></div>
    </>
  );
}
