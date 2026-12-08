"use client";
import { useActionState } from "react";
import { loginAction, filiacaoAction, contatoAction, changePassword } from "@/app/actions";

type S = { error?: string; ok?: boolean } | undefined;

export function LoginForm() {
  const [s, act, pending] = useActionState<S, FormData>(loginAction as never, undefined);
  return (
    <form className="stack" action={act}>
      {s?.error && <div className="alert bad">{s.error}</div>}
      <label>CPF ou e-mail<input name="login" required autoComplete="username" placeholder="Seu CPF (só números) ou e-mail" /></label>
      <label>Senha<input name="password" type="password" required autoComplete="current-password" /></label>
      <button className="btn" disabled={pending}>{pending ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}

export function FiliacaoForm({ academies }: { academies: { id: string; name: string; city: string }[] }) {
  const [s, act, pending] = useActionState<S, FormData>(filiacaoAction as never, undefined);
  if (s?.ok) return <div className="alert ok"><b>Solicitação enviada!</b><br />A Federação vai analisar seu cadastro. Quando aprovado, você poderá entrar na Área do Filiado com seu e-mail e senha.</div>;
  return (
    <form className="stack" action={act}>
      {s?.error && <div className="alert bad">{s.error}</div>}
      <label>Tipo de filiação
        <select name="tipo" required defaultValue="ALUNO" onChange={(e) => { document.querySelectorAll<HTMLElement>("[data-tipo]").forEach((el) => (el.hidden = el.dataset.tipo !== e.target.value)); }}>
          <option value="ALUNO">Aluno / Atleta</option>
          <option value="PROFESSOR">Professor / Responsável por academia</option>
        </select>
      </label>
      <label>Nome completo<input name="name" required /></label>
      <div className="row"><label>CPF<input name="cpf" required inputMode="numeric" placeholder="000.000.000-00" /></label><label>Data de nascimento<input name="birthDate" type="date" required /></label></div>
      <div className="row"><label>Telefone / WhatsApp<input name="phone" required /></label><label>Cidade<input name="city" required /></label></div>
      <div data-tipo="ALUNO"><label>Academia onde treina
        <select name="academyId"><option value="">Selecione…</option>{academies.map((a) => <option key={a.id} value={a.id}>{a.name} — {a.city}</option>)}</select>
      </label></div>
      <div data-tipo="PROFESSOR" hidden className="stack">
        <div className="row"><label>Nome da academia<input name="academyName" /></label><label>Cidade da academia<input name="academyCity" /></label></div>
        <div className="row"><label>Endereço<input name="academyAddress" /></label><label>Instagram da academia<input name="academyInstagram" placeholder="@academia" /></label></div>
      </div>
      <div className="row"><label>E-mail (será seu login)<input name="email" type="email" required /></label><label>Crie uma senha<input name="password" type="password" minLength={8} required /></label></div>
      <label className="check"><input type="checkbox" name="lgpd" /> <span>Autorizo a FFMTE a tratar meus dados pessoais para fins de filiação, emissão de carteirinha, graduação e competições, conforme a LGPD e a <a className="textlink" style={{ margin: 0 }} href="/privacidade" target="_blank">Política de Privacidade</a>.</span></label>
      <button className="btn" disabled={pending}>{pending ? "Enviando…" : "Enviar solicitação de filiação"}</button>
    </form>
  );
}

export function ContatoForm() {
  const [s, act, pending] = useActionState<S, FormData>(contatoAction as never, undefined);
  if (s?.ok) return <div className="alert ok">Mensagem enviada! A equipe da Federação responderá pelo e-mail informado.</div>;
  return (
    <form className="stack" action={act}>
      <label>Nome completo<input name="name" required /></label>
      <label>E-mail para resposta<input name="email" type="email" required /></label>
      <label>Assunto<select name="subject" required><option value="">Selecione um assunto</option><option>Filiação</option><option>Graduação e certificação</option><option>Eventos e competições</option><option>Documentação</option><option>Assunto administrativo</option><option>Outro</option></select></label>
      <label>Mensagem<textarea name="message" rows={5} required /></label>
      <button className="btn" disabled={pending}>Enviar mensagem</button>
    </form>
  );
}

export function PasswordForm() {
  const [s, act] = useActionState<S, FormData>(changePassword as never, undefined);
  return (
    <form className="stack" action={act} style={{ maxWidth: 360 }}>
      {s?.error && <div className="alert bad">{s.error}</div>}{s?.ok && <div className="alert ok">Senha alterada.</div>}
      <label>Nova senha<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
      <label>Repita a nova senha<input name="confirm" type="password" minLength={8} required autoComplete="new-password" /></label>
      <button className="btn secondary sm">Alterar senha</button>
    </form>
  );
}
