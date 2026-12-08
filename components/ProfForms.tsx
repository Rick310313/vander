"use client";
import { useActionState, useRef, startTransition } from "react";
import { addStudent, updateMyImages } from "@/app/professor/actions";
import { ImagePicker } from "./ImagePicker";
type S = { error?: string; ok?: boolean; msg?: string } | undefined;
export function AddStudentForm({ grads }: { grads: { id: string; name: string }[] }) {
  const [s, act, pending] = useActionState<S, FormData>(addStudent as never, undefined);
  return (
    <form className="stack" action={act}>
      {s?.error && <div className="alert bad">{s.error}</div>}{s?.ok && <div className="alert ok">{s.msg}</div>}
      <div className="row"><label>Nome completo<input name="name" required /></label><label>E-mail<input name="email" type="email" required /></label></div>
      <div className="row3"><label>CPF<input name="cpf" /></label><label>Nascimento<input name="birthDate" type="date" /></label><label>Telefone<input name="phone" /></label></div>
      <label>Graduação atual<select name="graduationId"><option value="">Sem graduação (iniciante)</option>{grads.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
      <button className="btn" disabled={pending}>Cadastrar e enviar para aprovação</button>
    </form>
  );
}

export function MyImagesForm({ photoUrl, logoUrl }: { photoUrl?: string | null; logoUrl?: string | null }) {
  const files = useRef<Record<string, File | null>>({});
  const [s, act, pending] = useActionState<S, FormData>(updateMyImages as never, undefined);
  return (
    <form className="stack" onSubmit={(e) => { e.preventDefault(); const fd = new FormData(); for (const [k, v] of Object.entries(files.current)) if (v) fd.set(k, v); startTransition(() => act(fd)); }}>
      {s?.error && <div className="alert bad">{s.error}</div>}{s?.ok && <div className="alert ok">Imagens atualizadas ✔</div>}
      <div className="pics">
        <ImagePicker name="photo" label="Minha foto" current={photoUrl} onReady={(n, f) => (files.current[n] = f)} />
        <ImagePicker name="logo" label="Logo da equipe" logo current={logoUrl} onReady={(n, f) => (files.current[n] = f)} />
      </div>
      <button className="btn secondary" disabled={pending}>{pending ? "Salvando…" : "Salvar imagens"}</button>
    </form>
  );
}
