import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/permissions";
import { approveMember, rejectMember } from "../actions";
import { getSettings } from "@/lib/settings";
import { formatCpf } from "@/lib/cpf";
import { CopyLink } from "@/components/CopyLink";
export const dynamic = "force-dynamic";
export default async function P() {
  await requireModule("filiacoes");
  const s = await getSettings();
  const list = await db.user.findMany({ where: { status: "PENDENTE" }, include: { academy: true, ownedAcademies: true }, orderBy: { createdAt: "asc" } });
  return (
    <>
      <h1>Filiações pendentes</h1><p className="muted">Ao aprovar, o filiado recebe número de registro, acesso à área dele e a anuidade do ano é gerada.</p>
      <div className="card" style={{ marginTop: 14 }}><h3>🔗 Link de cadastro de professores</h3><p>Mande este link no grupo dos professores. Cada um preenche os dados, foto e logo; o cadastro aparece aqui para você aprovar. Depois eles entram com CPF e senha.</p>
        <CopyLink url={`${process.env.SITE_URL ?? ""}/cadastro-professor`} /></div>
      <div className="table-wrap" style={{ marginTop: 18 }}><table><thead><tr><th>Nome</th><th>Tipo</th><th>Academia</th><th>Contato</th><th>Pedido</th><th>Decisão</th></tr></thead><tbody>
        {list.map((u) => (
          <tr key={u.id}>
            <td><div className="inline" style={{ alignItems: "center" }}>{(u.photoUrl || u.ownedAcademies[0]?.logoUrl) && <span className="thumbs">{u.photoUrl && <a href={u.photoUrl} target="_blank"><img src={u.photoUrl} alt="Foto" /></a>}{u.ownedAcademies[0]?.logoUrl && <a href={u.ownedAcademies[0].logoUrl} target="_blank"><img src={u.ownedAcademies[0].logoUrl} alt="Logo" /></a>}</span>}<span><b>{u.name}</b><br /><span className="muted small">CPF {formatCpf(u.cpf)} • nasc. {fmtDate(u.birthDate)}</span>{(u.graduationTitle || u.cargo) && <><br /><span className="muted small">{[u.graduationTitle, u.cargo].filter(Boolean).join(" • ")}</span></>}</span></div></td>
            <td>{ROLE_LABEL[u.role]}</td>
            <td>{u.academy?.name ?? u.ownedAcademies[0]?.name ?? "—"}{u.ownedAcademies[0] && <><br /><span className="pill warn">academia nova</span></>}</td>
            <td className="small">{u.email}<br />{u.phone}</td>
            <td className="small">{fmtDate(u.createdAt)}</td>
            <td><div className="inline">
              <form action={approveMember} className="inline"><input type="hidden" name="id" value={u.id} /><input name="fee" defaultValue={u.role === "PROFESSOR" ? s.anuidade_professor : s.anuidade_aluno} style={{ width: 80, padding: 6 }} title="Valor da anuidade (R$)" /><button className="btn ok sm">Aprovar</button></form>
              <form action={rejectMember}><input type="hidden" name="id" value={u.id} /><button className="btn danger sm">Recusar</button></form>
            </div></td>
          </tr>
        ))}
        {!list.length && <tr><td colSpan={6} className="muted">Nenhuma filiação pendente. 🎉</td></tr>}
      </tbody></table></div>
    </>
  );
}
