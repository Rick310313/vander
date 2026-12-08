import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
export const metadata = { title: "A Federação" };
export const dynamic = "force-dynamic";
export default async function Federacao() {
  const s = await getSettings();
  const diretoria = await db.user.findMany({ where: { role: { in: ["ADMIN", "DIRETORIA"] }, status: "ATIVO", cargo: { not: null } }, orderBy: { role: "asc" } });
  const docs = await db.document.findMany({ where: { restricted: false }, orderBy: { createdAt: "desc" } });
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Conheça a entidade</div><h1>A Federação</h1><p className="sub">Federação Fluminense de Muay Thai Esportivo — FFMTE.</p></div></section>
      <section className="section"><div className="wrap grid g2">
        <div className="prose">
          <h2>Nossa missão</h2>
          {s.missao.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}
          {s.historia && <><h2>Nossa história</h2>{s.historia.split(/\n+/).map((p, i) => <p key={i}>{p}</p>)}</>}
          <h2>Valores</h2>
          <p>{s.valores}</p>
        </div>
        <div>
          <div className="card"><h3>Diretoria</h3>
            {diretoria.length ? diretoria.map((d) => <p key={d.id} style={{ padding: "6px 0", borderBottom: "1px solid var(--line)" }}><b style={{ color: "#fff" }}>{d.name}</b> — {d.cargo}</p>) : <p>Composição da diretoria em atualização.</p>}
          </div>
          <div className="card" style={{ marginTop: 16 }}><h3>Estatuto, regulamentos e comunicados</h3>
            {docs.length ? docs.map((d) => <p key={d.id}>{d.url ? <a className="textlink" href={d.url}>{d.title}</a> : d.title}</p>) : <p>Documentos oficiais em breve.</p>}
          </div>
          <div className="card" style={{ marginTop: 16 }}><h3>Quer fazer parte?</h3><p>Filie-se como atleta, professor ou academia.</p><Link className="textlink" href="/filiacao">Solicitar filiação →</Link></div>
        </div>
      </div></section>
    </main>
  );
}
