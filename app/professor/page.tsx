import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/permissions";
import Prajied from "@/components/Prajied";
import Carteirinha from "@/components/Carteirinha";
import { AddStudentForm, MyImagesForm } from "@/components/ProfForms";
import { formatCpf } from "@/lib/cpf";
import { requestExam, updateAcademy } from "./actions";
export const dynamic = "force-dynamic";
export default async function Professor() {
  const u = await requireRole("PROFESSOR");
  const ac = await db.academy.findFirst({ where: { ownerId: u.id } });
  const [students, reqs, grads, events] = await Promise.all([
    ac ? db.user.findMany({ where: { academyId: ac.id, role: "ALUNO" }, include: { graduation: true, payments: true }, orderBy: { name: "asc" } }) : [],
    db.graduationRequest.findMany({ where: { professorId: u.id }, include: { student: true }, orderBy: { createdAt: "desc" }, take: 20 }),
    db.graduation.findMany({ orderBy: { order: "asc" } }),
    db.event.findMany({ where: { published: true, date: { gte: new Date() } }, orderBy: { date: "asc" }, take: 5, include: { registrations: { include: { user: true } } } }),
  ]);
  const gname = Object.fromEntries(grads.map((g) => [g.id, g.name]));
  const year = String(new Date().getFullYear());
  const ids = new Set(students.map((s) => s.id));
  return (
    <>
      <h1>Área do Professor</h1>
      {ac?.status === "PENDENTE" && <div className="alert info" style={{ marginTop: 12 }}>Sua equipe está em análise pela Federação.</div>}
      <div className="card perfil" id="perfil" style={{ marginTop: 14 }}>
        {u.photoUrl ? <img className="foto" src={u.photoUrl} alt={`Foto de ${u.name}`} /> : <div className="foto" style={{ display: "grid", placeItems: "center", color: "var(--muted)", fontSize: 13 }}>Sem foto</div>}
        <div>
          <div className="eyebrow">Meu cadastro</div>
          <h2 style={{ margin: "4px 0 0" }}>{u.name}</h2>
          <dl>
            <dt>Graduação</dt><dd>{u.graduationTitle || u.graduation?.name || "—"}</dd>
            <dt>Cargo</dt><dd>{u.cargo || "Professor"}</dd>
            <dt>Equipe</dt><dd>{ac?.name ?? "—"}</dd>
            <dt>CPF</dt><dd>{formatCpf(u.cpf)}</dd>
            <dt>Nascimento</dt><dd>{fmtDate(u.birthDate)}</dd>
            <dt>E-mail</dt><dd>{u.email}</dd>
            <dt>Registro</dt><dd>{u.memberNumber ?? "—"}</dd>
          </dl>
        </div>
        {ac?.logoUrl ? <img className="logo" src={ac.logoUrl} alt={`Logo ${ac.name}`} /> : <span />}
      </div>
      <h2 id="carteirinha">Carteirinha e certificado</h2>
      <div className="grid g2" style={{ alignItems: "start" }}>
        <Carteirinha u={u} equipe={ac?.name} />
        <div className="card"><h3>Certificado de credenciamento</h3><p>Documento oficial da FFMTE com seu registro, graduação e validade, e QR code para conferência. Pode ser impresso ou salvo em PDF.</p><Link className="btn" style={{ marginTop: 14 }} href="/professor/certificado">Ver certificado</Link></div>
      </div>
      <div className="stats">
        <div className="stat"><b>{students.filter((s) => s.status === "ATIVO").length}</b><span>Alunos ativos</span></div>
        <div className="stat"><b>{students.filter((s) => s.status === "PENDENTE").length}</b><span>Aguardando aprovação</span></div>
        <div className="stat"><b>{reqs.filter((r) => r.status === "PENDENTE").length}</b><span>Exames pendentes</span></div>
        <div className="stat"><b>{students.filter((s) => !s.payments.some((p) => p.reference === year && p.status !== "ABERTO")).length}</b><span>Anuidades em aberto</span></div>
      </div>
      <h2 id="alunos">Meus alunos</h2>
      <div className="table-wrap"><table><thead><tr><th>Aluno</th><th>Graduação</th><th>Situação</th><th>Indicar para exame</th></tr></thead><tbody>
        {students.map((s) => (
          <tr key={s.id}>
            <td><b>{s.name}</b><br /><span className="muted small">Reg. {s.memberNumber ?? "—"}</span></td>
            <td>{s.graduation ? <><Prajied c1={s.graduation.color} c2={s.graduation.color2} c3={s.graduation.color3} /> {s.graduation.name}</> : "—"}</td>
            <td><span className={"pill " + (s.status === "ATIVO" ? "ok" : "warn")}>{STATUS_LABEL[s.status]}</span></td>
            <td>{s.status === "ATIVO" && (reqs.some((r) => r.studentId === s.id && r.status === "PENDENTE") ? <span className="muted small">Exame solicitado</span> : (
              <form action={requestExam} className="inline"><input type="hidden" name="studentId" value={s.id} /><input type="date" name="examDate" style={{ width: 150, padding: 6 }} /><button className="btn sm">Indicar</button></form>
            ))}</td>
          </tr>
        ))}
        {!students.length && <tr><td colSpan={4} className="muted">Nenhum aluno vinculado.</td></tr>}
      </tbody></table></div>
      <h2 id="novo">Cadastrar aluno</h2>
      <div className="card"><AddStudentForm grads={grads} /></div>
      <h2 id="exames">Exames de graduação solicitados</h2>
      <div className="table-wrap"><table><thead><tr><th>Aluno</th><th>Para</th><th>Data do exame</th><th>Situação</th></tr></thead><tbody>
        {reqs.map((r) => <tr key={r.id}><td>{r.student.name}</td><td>{gname[r.toGraduationId]}</td><td>{fmtDate(r.examDate)}</td><td><span className={"pill " + (r.status === "APROVADO" ? "ok" : r.status === "RECUSADO" ? "bad" : "warn")}>{STATUS_LABEL[r.status]}</span></td></tr>)}
        {!reqs.length && <tr><td colSpan={4} className="muted">Nenhum exame solicitado.</td></tr>}
      </tbody></table></div>
      <h2 id="eventos">Próximos eventos e alunos inscritos</h2>
      {events.map((e) => { const mine = e.registrations.filter((r) => ids.has(r.userId)); return <div key={e.id} className="card" style={{ marginBottom: 10 }}><h3><Link href={`/agenda/${e.id}`}>{e.title}</Link></h3><p>{fmtDate(e.date)} • {e.location} • {mine.length} aluno(s) seu(s) inscrito(s){mine.length ? ": " + mine.map((r) => r.user.name).join(", ") : ""}</p></div>; })}
      <h2 id="imagens">Trocar foto ou logo</h2>
      <div className="card"><MyImagesForm photoUrl={u.photoUrl} logoUrl={ac?.logoUrl} /></div>
      <h2 id="academia">Minha academia</h2>
      <form className="card stack" action={updateAcademy}>
        <div className="row"><label>Nome<input name="name" defaultValue={ac?.name} required /></label><label>Cidade<input name="city" defaultValue={ac?.city} required /></label></div>
        <div className="row"><label>Endereço<input name="address" defaultValue={ac?.address ?? ""} /></label><label>Instagram<input name="instagram" defaultValue={ac?.instagram ?? ""} /></label></div>
        <button className="btn secondary">Salvar dados da academia</button>
      </form>
    </>
  );
}
