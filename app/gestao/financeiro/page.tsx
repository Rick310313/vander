import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { fmtMoney } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/permissions";
import { setPayment, generateAnnuities } from "../actions";
export const dynamic = "force-dynamic";
export default async function P({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireModule("financeiro");
  const { status } = await searchParams;
  const year = String(new Date().getFullYear());
  const [list, sum] = await Promise.all([
    db.payment.findMany({ where: status ? { status } : {}, include: { user: { include: { academy: true } } }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: 300 }),
    db.payment.groupBy({ by: ["status"], where: { reference: year }, _sum: { amount: true }, _count: true }),
  ]);
  const s = Object.fromEntries(sum.map((x) => [x.status, x]));
  return (
    <>
      <h1>Financeiro</h1>
      <div className="stats">
        <div className="stat"><b>{fmtMoney(s.PAGO?._sum.amount ?? 0)}</b><span>Recebido em {year} ({s.PAGO?._count ?? 0})</span></div>
        <div className="stat"><b>{fmtMoney(s.ABERTO?._sum.amount ?? 0)}</b><span>Em aberto ({s.ABERTO?._count ?? 0})</span></div>
        <div className="stat"><b>{s.ISENTO?._count ?? 0}</b><span>Isentos</span></div>
      </div>
      <details className="box"><summary>Gerar anuidades para todos os filiados ativos</summary>
        <form action={generateAnnuities} className="inline" style={{ marginTop: 12 }}><input name="year" defaultValue={String(+year + 1)} style={{ width: 90 }} /><input name="amount" type="number" step="0.01" defaultValue="120" style={{ width: 110 }} /><button className="btn sm">Gerar</button></form>
      </details>
      <form className="inline" style={{ margin: "12px 0" }}><select name="status" defaultValue={status ?? ""} style={{ width: 180 }}><option value="">Todos</option><option value="ABERTO">Em aberto</option><option value="PAGO">Pagos</option><option value="ISENTO">Isentos</option></select><button className="btn sm secondary">Filtrar</button></form>
      <div className="table-wrap"><table><thead><tr><th>Filiado</th><th>Academia</th><th>Tipo</th><th>Ref.</th><th>Valor</th><th>Situação</th></tr></thead><tbody>
        {list.map((p) => <tr key={p.id}><td>{p.user.name}</td><td className="muted small">{p.user.academy?.name}</td><td>{p.kind}</td><td>{p.reference}</td><td>{fmtMoney(p.amount)}</td><td><form action={setPayment} className="inline"><input type="hidden" name="id" value={p.id} /><select name="status" defaultValue={p.status} style={{ width: 120, padding: 6 }}>{["ABERTO", "PAGO", "ISENTO"].map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}</select><button className="btn sm secondary">OK</button></form></td></tr>)}
      </tbody></table></div>
    </>
  );
}
