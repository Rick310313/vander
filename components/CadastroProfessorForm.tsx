"use client";
import { useActionState, useEffect, useRef, useState, startTransition, type FormEvent } from "react";
import Link from "next/link";
import { cadastroProfessorAction } from "@/app/actions";
import { isValidCpf, onlyDigits } from "@/lib/cpf";
import { ImagePicker } from "./ImagePicker";

type S = { error?: string; ok?: boolean } | undefined;

const GRADUACOES = ["Grão Mestre", "Mestre", "Kru (Professor)", "Professor", "Instrutor", "Monitor", "Prajied Preta e Branca (Professor)", "Prajied Preta (Instrutor)"];
const CARGOS = ["Presidente", "Vice-presidente", "Diretor técnico", "Diretor", "Professor", "Instrutor", "Árbitro", "Responsável pela equipe"];

const maskCpf = (v: string) => {
  const d = onlyDigits(v).slice(0, 11);
  return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1-$2");
};

export function CadastroProfessorForm() {
  const files = useRef<Record<string, File | null>>({});
  const [s, act, pending] = useActionState<S, FormData>(cadastroProfessorAction as never, undefined);
  const [cpf, setCpf] = useState("");
  const [localErr, setLocalErr] = useState<string | null>(null);
  const errRef = useRef<HTMLDivElement>(null);
  const cpfDone = onlyDigits(cpf).length === 11;
  const err = localErr ?? s?.error;
  useEffect(() => { if (err) errRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [err, s]);

  if (s?.ok) return (
    <div className="alert ok">
      <b>Cadastro enviado! ✅</b><br />
      A Federação vai conferir seus dados. Quando for aprovado, entre na <b>Área do Filiado</b> usando <b>seu CPF</b> e a <b>senha que você criou</b>.
      <br /><br /><Link className="btn" href="/login">Ir para a Área do Filiado</Link>
    </div>
  );

  // onSubmit (e não action=) para o formulário NÃO ser apagado quando aparece um erro.
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setLocalErr(null);
    if (!isValidCpf(String(fd.get("cpf")))) return void setLocalErr("CPF inválido. Confira os 11 números.");
    if (fd.get("password") !== fd.get("confirm")) return void setLocalErr("As duas senhas não estão iguais. Digite de novo.");
    if (!files.current.photo) return void setLocalErr("Falta a sua foto. Toque no quadro \"Sua foto\" para escolher.");
    fd.set("photo", files.current.photo);
    if (files.current.logo) fd.set("logo", files.current.logo); else fd.delete("logo");
    startTransition(() => act(fd));
  }

  return (
    <form className="stack" onSubmit={submit}>
      {err && <div ref={errRef} className="alert bad" role="alert">{err}</div>}

      <h3 style={{ margin: "4px 0 0" }}>1. Seus dados</h3>
      <label>Nome completo<input name="name" required autoComplete="name" placeholder="Ex.: João da Silva Souza" /></label>
      <div className="row">
        <label>CPF (será o seu login)
          <input name="cpf" required inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" value={cpf} onChange={(e) => setCpf(maskCpf(e.target.value))} />
          {cpfDone && (isValidCpf(cpf) ? <small style={{ color: "#8ee6b3" }}>CPF válido ✔</small> : <small style={{ color: "#ff9a9d" }}>Esse CPF não existe. Confira os números.</small>)}
        </label>
        <label>Data de nascimento<input name="birthDate" type="date" required max={new Date().toISOString().slice(0, 10)} /></label>
      </div>
      <div className="row">
        <label>E-mail<input name="email" type="email" required autoComplete="email" placeholder="seuemail@exemplo.com" /></label>
        <label>WhatsApp <span className="muted">(opcional)</span><input name="phone" inputMode="tel" autoComplete="tel" placeholder="(21) 90000-0000" /></label>
      </div>
      <div className="row">
        <label>Graduação<input name="graduationTitle" list="grads" required placeholder="Ex.: Mestre, Kru, Professor" /></label>
        <label>Cargo / função<input name="cargo" list="cargos" required placeholder="Ex.: Professor, Presidente" /></label>
      </div>
      <datalist id="grads">{GRADUACOES.map((g) => <option key={g} value={g} />)}</datalist>
      <datalist id="cargos">{CARGOS.map((g) => <option key={g} value={g} />)}</datalist>

      <h3 style={{ margin: "10px 0 0" }}>2. Sua equipe</h3>
      <div className="row">
        <label>Nome da equipe<input name="teamName" required placeholder="Ex.: FSE Sulacap" /></label>
        <label>Cidade / bairro<input name="city" required placeholder="Ex.: Rio de Janeiro – Sulacap" /></label>
      </div>

      <h3 style={{ margin: "10px 0 0" }}>3. Foto e logo</h3>
      <p className="muted small" style={{ margin: 0 }}>Pode escolher direto da galeria do celular. Aceitamos <b>JPG ou PNG</b>. Se a foto for grande, o site diminui sozinho. Se der erro, tire um <b>print</b> da imagem e envie o print.</p>
      <div className="pics">
        <ImagePicker name="photo" label="Sua foto" required hint="De frente, com o rosto aparecendo." onReady={(n, f) => (files.current[n] = f)} />
        <ImagePicker name="logo" label="Logo da equipe" logo hint="Se a equipe tiver logo." onReady={(n, f) => (files.current[n] = f)} />
      </div>

      <h3 style={{ margin: "10px 0 0" }}>4. Crie sua senha</h3>
      <div className="row">
        <label>Senha (mínimo 8 letras ou números)<input name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
        <label>Repita a senha<input name="confirm" type="password" minLength={8} required autoComplete="new-password" /></label>
      </div>
      <p className="muted small" style={{ margin: 0 }}>Para entrar no site você vai usar o <b>CPF</b> e esta <b>senha</b>. Guarde a senha: o CPF sozinho não dá acesso, para ninguém entrar no seu lugar.</p>

      <label className="check"><input type="checkbox" name="lgpd" required /> <span>Autorizo a FFMTE a usar meus dados para o cadastro de profissionais, carteirinha, graduações e eventos, conforme a LGPD e a <a className="textlink" style={{ margin: 0 }} href="/privacidade" target="_blank">Política de Privacidade</a>.</span></label>
      <button className="btn" disabled={pending}>{pending ? "Enviando… aguarde" : "Enviar meu cadastro"}</button>
    </form>
  );
}
