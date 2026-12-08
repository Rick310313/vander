import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { MODULES, ROLE_LABEL, STATUS_LABEL } from "@/lib/permissions";
import StaffForm from "@/components/StaffForm";
import { resetPassword } from "../actions";
export const dynamic = "force-dynamic";
export default async function P({ searchParams }: { searchParams: Promise<{ senha?: string }> }) {
  const me = await requireModule("equipe");
  const { senha } = await searchParams;
  const staff = await db.user.findMany({ where: { role: { in: ["ADMIN", "EQUIPE", "DIRETORIA"] } }, orderBy: [{ role: "asc" }, { name: "asc" }] });
  const label = Object.fromEntries(MODULES.map((m) => [m.key, m.label]));
  return (
    <>
      <h1>Equipe e permissões</h1>
      <p className="muted">Crie contas para funcionários, ajudantes e diretoria, e escolha exatamente o que cada um pode acessar na Área da Gestão.</p>
      {senha && <div className="alert ok" style={{ marginTop: 12 }}>Nova senha provisória — {senha}</div>}
      <details className="box" open><summary>➕ Nova conta de equipe</summary><div style={{ marginTop: 12 }}><StaffForm canDelegate={me.role === "ADMIN"} /></div></details>
      <h2>Contas</h2>
      {staff.map((s) => (
        <details key={s.id} className="box">
          <summary>{s.name} — {s.cargo || ROLE_LABEL[s.role]} <span className={"pill " + (s.status === "ATIVO" ? "ok" : "bad")}>{STATUS_LABEL[s.status]}</span> <span className="muted small">{s.role === "ADMIN" ? "Acesso total" : s.permissions.split(",").filter(Boolean).map((p) => label[p]).join(", ") || "Sem permissões"}</span></summary>
          {s.role === "ADMIN" ? <p className="muted" style={{ marginTop: 10 }}>Conta do presidente: acesso total, não editável aqui.</p> : <div style={{ marginTop: 12 }}>
            <StaffForm staff={s} canDelegate={me.role === "ADMIN"} />
            <form action={resetPassword} style={{ marginTop: 8 }}><input type="hidden" name="id" value={s.id} /><button className="btn sm secondary">Redefinir senha</button></form>
          </div>}
        </details>
      ))}
    </>
  );
}
