import { db } from "@/lib/db";
import Prajied from "@/components/Prajied";
export const metadata = { title: "Graduações" };
export const dynamic = "force-dynamic";
export default async function Graduacoes() {
  const levels = await db.graduation.findMany({ orderBy: { order: "asc" } });
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Sistema oficial</div><h1>Graduações (Prajied)</h1><p className="sub">O sistema de graduação padronizado da FFMTE. Os exames são feitos pelo professor responsável e homologados pela Federação.</p></div></section>
      <section className="section"><div className="wrap">
        <div className="table-wrap"><table><thead><tr><th>Nível</th><th>Prajied</th><th>Graduação</th><th>Tempo mínimo</th></tr></thead><tbody>
          {levels.map((g) => <tr key={g.id}><td>{g.order}</td><td><Prajied c1={g.color} c2={g.color2} c3={g.color3} /></td><td><b>{g.name}</b></td><td>{g.minMonths} meses</td></tr>)}
        </tbody></table></div>
      </div></section>
    </main>
  );
}
