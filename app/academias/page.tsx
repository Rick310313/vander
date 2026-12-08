import { db } from "@/lib/db";
export const metadata = { title: "Academias filiadas" };
export const dynamic = "force-dynamic";
export default async function Academias({ searchParams }: { searchParams: Promise<{ cidade?: string }> }) {
  const { cidade } = await searchParams;
  const all = await db.academy.findMany({ where: { status: "ATIVO" }, orderBy: { name: "asc" }, include: { owner: true } });
  const cities = [...new Set(all.map((a) => a.city))].sort();
  const list = cidade ? all.filter((a) => a.city === cidade) : all;
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Nossa comunidade</div><h1>Academias filiadas</h1><p className="sub">Treine em uma academia reconhecida pela FFMTE.</p>
        <form className="inline" style={{ marginTop: 16 }}><select name="cidade" defaultValue={cidade ?? ""} style={{ maxWidth: 260 }}><option value="">Todas as cidades</option>{cities.map((c) => <option key={c}>{c}</option>)}</select><button className="btn sm">Filtrar</button></form>
      </div></section>
      <section className="section"><div className="wrap grid g4">
        {list.map((a) => (
          <article key={a.id} className="academy">
            <div className="academy-logo">{a.logoUrl ? <img src={a.logoUrl} alt={a.name} /> : a.name.toUpperCase()}</div>
            <h3>{a.name}</h3><p>{a.city} / RJ</p>{a.owner && <p>Prof. {a.owner.name}</p>}{a.address && <p>{a.address}</p>}
            {a.instagram && <a className="textlink" href={`https://instagram.com/${a.instagram.replace("@", "")}`} target="_blank" rel="noreferrer">{a.instagram}</a>}
          </article>
        ))}
      </div></section>
    </main>
  );
}
