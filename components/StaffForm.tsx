"use client";
import { useActionState } from "react";
import { saveStaff } from "@/app/gestao/actions";
import { MODULES } from "@/lib/permissions";
type S = { error?: string; ok?: boolean; msg?: string } | undefined;
type Staff = { id: string; name: string; email: string; cargo: string | null; role: string; permissions: string; status: string };
export default function StaffForm({ staff, canDelegate }: { staff?: Staff; canDelegate: boolean }) {
  const [s, act, pending] = useActionState<S, FormData>(saveStaff as never, undefined);
  const has = new Set((staff?.permissions ?? "").split(","));
  return (
    <form className="stack" action={act}>
      {s?.error && <div className="alert bad">{s.error}</div>}{s?.ok && <div className="alert ok">{s.msg}</div>}
      {staff && <input type="hidden" name="id" value={staff.id} />}
      <div className="row"><label>Nome<input name="name" defaultValue={staff?.name} required /></label>
        {staff ? <label>E-mail<input value={staff.email} disabled /></label> : <label>E-mail (login)<input name="email" type="email" required /></label>}</div>
      <div className="row3">
        <label>Cargo / função<input name="cargo" defaultValue={staff?.cargo ?? ""} placeholder="Ex.: Secretária, Ajudante de eventos" /></label>
        <label>Tipo de acesso<select name="role" defaultValue={staff?.role ?? "EQUIPE"}><option value="EQUIPE">Funcionário / Ajudante</option><option value="DIRETORIA">Diretoria</option></select></label>
        <label>Situação<select name="status" defaultValue={staff?.status ?? "ATIVO"}><option value="ATIVO">Ativo</option><option value="INATIVO">Desativado</option></select></label>
      </div>
      <div><p className="small" style={{ margin: "4px 0 8px" }}>O que esta pessoa pode acessar:</p>
        <div className="grid" style={{ gap: 8 }}>
          {MODULES.filter((m) => canDelegate || m.key !== "equipe").map((m) => (
            <label key={m.key} className="check"><input type="checkbox" name="perm" value={m.key} defaultChecked={has.has(m.key)} /><span>{m.label}<small>{m.desc}</small></span></label>
          ))}
        </div>
      </div>
      <button className="btn" disabled={pending}>{staff ? "Salvar permissões" : "Criar conta"}</button>
    </form>
  );
}
