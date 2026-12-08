import { db } from "@/lib/db";
import { situacao } from "@/lib/carteira";
import { ROLE_LABEL } from "@/lib/permissions";
export const metadata = { title: "Validar carteirinha" };
export const dynamic = "force-dynamic";
export default async function Validar({ searchParams }: { searchParams: Promise<{ n?: string }> }) {
  const { n } = await searchParams;
  const num = n ? parseInt(n, 10) : NaN;
  const u = Number.isFinite(num) ? await db.user.findUnique({ where: { memberNumber: num }, include: { graduation: true, academy: true, ownedAcademies: true } }) : null;
  const sit = u ? await situacao(u.id) : null;
  const ok = u?.status === "ATIVO" && !!sit?.regular;
  return (
    <main className="wrap"><div className="auth">
      <div className="eyebrow">Autenticidade</div><h1 style={{ margin: "6px 0 18px" }}>Validar carteirinha</h1>
      <form className="inline"><input name="n" defaultValue={n} placeholder="Nº de registro" inputMode="numeric" style={{ flex: 1 }} /><button className="btn">Consultar</button></form>
      {n && (u && ["ALUNO", "PROFESSOR"].includes(u.role) ? (
        <div className={"alert " + (ok ? "ok" : "bad")} style={{ marginTop: 16, display: "flex", gap: 14, alignItems: "flex-start" }}>
          {u.photoUrl && <img src={u.photoUrl} alt="" style={{ width: 72, aspectRatio: "4/5", objectFit: "cover", borderRadius: 8 }} />}
          <div><b>{u.name}</b><br />{u.role === "PROFESSOR" ? u.cargo || ROLE_LABEL.PROFESSOR : "Atleta"} • Registro nº {u.memberNumber}<br />
            {u.graduationTitle || u.graduation?.name || "Sem graduação"}{(u.ownedAcademies[0] ?? u.academy) ? ` • ${(u.ownedAcademies[0] ?? u.academy)!.name}` : ""}<br />
            <b>{u.status !== "ATIVO" ? "❌ Filiação inativa" : sit?.regular ? `✅ Filiação regular até ${sit.validade}` : "⚠️ Filiado com anuidade pendente"}</b></div>
        </div>
      ) : <div className="alert bad" style={{ marginTop: 16 }}>Registro não encontrado.</div>)}
    </div></main>
  );
}
