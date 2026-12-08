import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { MODULES, permsOf } from "@/lib/permissions";
export const dynamic = "force-dynamic";
export default async function Gestao({ searchParams }: { searchParams: Promise<{ negado?: string }> }) {
  const u = await requireRole("ADMIN", "EQUIPE", "DIRETORIA");
  const { negado } = await searchParams;
  const p = permsOf(u);
  const year = String(new Date().getFullYear());
  const [ativos, pend, acads, exams, next, msgs, open, logs] = await Promise.all([
    db.user.count({ where: { status: "ATIVO", role: { in: ["ALUNO", "PROFESSOR"] } } }),
    db.user.count({ where: { status: "PENDENTE" } }),
    db.academy.count({ where: { status: "ATIVO" } }),
    db.graduationRequest.count({ where: { status: "PENDENTE" } }),
    db.event.findMany({ where: { date: { gte: new Date() } }, orderBy: { date: "asc" }, take: 4, include: { _count: { select: { registrations: true } } } }),
    db.contactMessage.count({ where: { handled: false } }),
    db.payment.aggregate({ where: { reference: year, status: "ABERTO" }, _count: true }),
    db.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
  ]);
  const names = Object.fromEntries((await db.user.findMany({ where: { id: { in: logs.map((l) => l.userId!).filter(Boolean) } }, select: { id: true, name: true } })).map((x) => [x.id, x.name]));
  return (
    <>
      <h1>Área da Gestão</h1><p className="muted">Visão geral da Federação</p>
      {negado && <div className="alert bad" style={{ marginTop: 12 }}>Você não tem permissão para acessar “{MODULES.find((m) => m.key === negado)?.label}”. Fale com o presidente.</div>}
      <div className="stats">
        <div className="stat"><b>{ativos}</b><span>Filiados ativos</span></div>
        <div className="stat"><b>{pend}</b><span>Filiações pendentes</span>{p.has("filiacoes") && <><br /><Link className="textlink" href="/gestao/filiacoes">Analisar →</Link></>}</div>
        <div className="stat"><b>{acads}</b><span>Academias filiadas</span></div>
        <div className="stat"><b>{exams}</b><span>Exames de graduação a homologar</span></div>
        <div className="stat"><b>{open._count}</b><span>Anuidades {year} em aberto</span></div>
        <div className="stat"><b>{msgs}</b><span>Mensagens não respondidas</span></div>
      </div>
      <div className="grid g2" style={{ alignItems: "start" }}>
        <div><h2>Próximos eventos</h2>{next.map((e) => <div key={e.id} className="card" style={{ marginBottom: 10 }}><h3>{e.title}</h3><p>{fmtDate(e.date)} • {e._count.registrations} inscrições</p></div>)}</div>
        {u.role === "ADMIN" && <div><h2>Atividade recente</h2><div className="table-wrap"><table><tbody>{logs.map((l) => <tr key={l.id}><td className="small">{fmtDate(l.createdAt)}</td><td className="small">{l.userId ? names[l.userId] : "—"}</td><td className="small">{l.action}{l.detail ? ` (${l.detail})` : ""}</td></tr>)}</tbody></table></div></div>}
      </div>
    </>
  );
}
