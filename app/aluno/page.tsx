import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { fmtDate, fmtMoney } from "@/lib/format";
import { EVENT_TYPES, STATUS_LABEL } from "@/lib/permissions";
import Prajied from "@/components/Prajied";
import Carteirinha from "@/components/Carteirinha";
import { PasswordForm } from "@/components/Forms";
import { getSettings, siteUrl } from "@/lib/settings";
export const dynamic = "force-dynamic";
export default async function Aluno() {
  const u = await requireRole("ALUNO");
  const [regs, open, payments, grads, results, next] = await Promise.all([
    db.eventRegistration.findMany({ where: { userId: u.id }, include: { event: true }, orderBy: { createdAt: "desc" } }),
    db.event.findMany({ where: { published: true, registrationOpen: true, date: { gte: new Date() }, registrations: { none: { userId: u.id } } }, orderBy: { date: "asc" }, take: 5 }),
    db.payment.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" } }),
    db.graduationRequest.findMany({ where: { studentId: u.id }, orderBy: { createdAt: "desc" } }),
    db.result.findMany({ where: { userId: u.id }, include: { event: true } }),
    u.graduation ? db.graduation.findFirst({ where: { order: { gt: u.graduation.order } }, orderBy: { order: "asc" } }) : db.graduation.findFirst({ orderBy: { order: "asc" } }),
  ]);
  const st = await getSettings();
  const gradNames = Object.fromEntries((await db.graduation.findMany()).map((g) => [g.id, g.name]));
  const anuidade = payments.find((p) => p.kind === "ANUIDADE" && p.reference === String(new Date().getFullYear()));
  return (
    <>
      <h1>Olá, {u.name.split(" ")[0]}!</h1><p className="muted">Bem-vindo(a) à sua Área do Aluno.</p>
      <div className="stats">
        <div className="stat"><span>Graduação atual</span><b style={{ fontSize: 18 }}>{u.graduation ? <><Prajied c1={u.graduation.color} c2={u.graduation.color2} c3={u.graduation.color3} /> {u.graduation.name}</> : "—"}</b></div>
        <div className="stat"><span>Próxima graduação</span><b style={{ fontSize: 18 }}>{next?.name ?? "—"}</b></div>
        <div className="stat"><span>Anuidade {new Date().getFullYear()}</span><b style={{ fontSize: 18 }}>{anuidade ? STATUS_LABEL[anuidade.status] : "—"}</b></div>
        <div className="stat"><span>Pódios</span><b>{results.filter((r) => r.position <= 3).length}</b></div>
      </div>
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div id="carteirinha">
          <h2>Carteirinha digital</h2>
          <Carteirinha u={u} />
        </div>
        <div>
          <h2>Histórico de graduação</h2>
          {grads.length ? <div className="table-wrap"><table><thead><tr><th>Graduação</th><th>Exame</th><th>Situação</th></tr></thead><tbody>{grads.map((g) => <tr key={g.id}><td>{gradNames[g.toGraduationId]}</td><td>{fmtDate(g.examDate)}</td><td><span className={"pill " + (g.status === "APROVADO" ? "ok" : g.status === "RECUSADO" ? "bad" : "warn")}>{STATUS_LABEL[g.status]}</span></td></tr>)}</tbody></table></div> : <p className="muted">Nenhum exame registrado ainda. Seu professor faz a indicação para o exame.</p>}
          {results.length > 0 && <><h2>Meus resultados</h2><div className="table-wrap"><table><tbody>{results.map((r) => <tr key={r.id}><td>{r.event.title}</td><td>{r.category}</td><td><b>{r.position}º</b></td></tr>)}</tbody></table></div></>}
        </div>
      </div>
      <h2 id="eventos">Minhas inscrições</h2>
      {regs.length ? <div className="table-wrap"><table><thead><tr><th>Evento</th><th>Data</th><th>Categoria</th><th>Situação</th></tr></thead><tbody>{regs.map((r) => <tr key={r.id}><td><Link href={`/agenda/${r.eventId}`}>{r.event.title}</Link></td><td>{fmtDate(r.event.date)}</td><td>{r.category ?? "—"}</td><td>{STATUS_LABEL[r.status]}</td></tr>)}</tbody></table></div> : <p className="muted">Você ainda não se inscreveu em eventos.</p>}
      <h2>Inscrições abertas</h2>
      {open.map((e) => <Link key={e.id} href={`/agenda/${e.id}`} className="event-row"><div className="datebox"><b>{new Date(e.date).getDate()}</b><small>{EVENT_TYPES[e.type]}</small></div><div><h3>{e.title}</h3><p>{e.location} • {fmtDate(e.date)}</p></div><span className="btn sm">Inscrever-se</span></Link>)}
      {!open.length && <p className="muted">Nenhum evento com inscrição aberta.</p>}
      <h2 id="financeiro">Anuidade e taxas</h2>
      <div className="table-wrap"><table><thead><tr><th>Tipo</th><th>Referência</th><th>Valor</th><th>Situação</th></tr></thead><tbody>{payments.map((p) => <tr key={p.id}><td>{p.kind}</td><td>{p.reference}</td><td>{fmtMoney(p.amount)}</td><td><span className={"pill " + (p.status === "ABERTO" ? "warn" : "ok")}>{STATUS_LABEL[p.status]}</span></td></tr>)}</tbody></table></div>
      {st.pagamento_instrucoes ? <div className="card" style={{ marginTop: 12 }}><h3>Como pagar</h3><p style={{ whiteSpace: "pre-line" }}>{st.pagamento_instrucoes}</p><p className="small" style={{ marginTop: 8 }}>Depois de pagar, envie o comprovante pelo <Link className="textlink" style={{ margin: 0 }} href="/contato">Fale conosco</Link>.</p></div> : <p className="muted small">Para pagar a anuidade, fale com a Federação pelo <Link className="textlink" style={{ margin: 0 }} href="/contato">Fale conosco</Link>.</p>}
      <h2 id="conta">Minha conta</h2>
      <div className="card" style={{ maxWidth: 520 }}><p>E-mail: {u.email}<br />Telefone: {u.phone ?? "—"}<br />Cidade: {u.city ?? "—"}<br />Filiado desde: {fmtDate(u.createdAt)}</p><div style={{ marginTop: 14 }}><PasswordForm /></div></div>
    </>
  );
}
