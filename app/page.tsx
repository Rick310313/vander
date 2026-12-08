import Link from "next/link";
import { db } from "@/lib/db";
import { dayMonth, fmtDate } from "@/lib/format";
import { EVENT_TYPES } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function Home() {
  const s = await getSettings();
  const [news, events, academies, lastResults] = await Promise.all([
    db.news.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 3 }),
    db.event.findMany({ where: { published: true, date: { gte: new Date() } }, orderBy: { date: "asc" }, take: 4 }),
    db.academy.findMany({ where: { status: "ATIVO" }, orderBy: { name: "asc" }, take: 8 }),
    db.event.findFirst({ where: { results: { some: {} } }, orderBy: { date: "desc" } }),
  ]);
  return (
    <main>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow">Federação Fluminense de</div>
            <h1>{(() => { const w = s.hero_titulo.split(" "); return <>{w.slice(0, -1).join(" ")}<br /><span>{w.at(-1)}</span></>; })()}</h1>
            <p>{s.hero_texto}</p>
            <div className="actions">
              <Link className="btn" href="/federacao">🏛 Conheça a Federação →</Link>
              <Link className="btn secondary" href="/login">👤 Acesse a Área do Filiado →</Link>
            </div>
            <div className="values"><span>Tradição</span><span>Técnica</span><span>Evolução</span><span>Respeito</span></div>
          </div>
          {s.hero_imagem ? <div className="hero-img"><img src={s.hero_imagem} alt="Muay Thai FFMTE" /></div> : <div className="hero-img" style={{ display: "grid", placeItems: "center", background: "#fff" }}><img src="/img/logo-ffmte.png" alt="FFMTE" style={{ objectFit: "contain", width: "60%" }} /></div>}
        </div>
      </section>

      <section className="section">
        <div className="wrap grid">
          <div className="card">
            <div className="section-head" style={{ marginBottom: 12 }}><h3>📰 Últimas notícias</h3><Link className="textlink" href="/noticias">Ver todas →</Link></div>
            {news.map((n) => (
              <Link key={n.id} href={`/noticias/${n.slug}`} style={{ display: "block", padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                <b style={{ fontSize: 14 }}>{n.title}</b><br /><span className="muted small">{n.category} • {fmtDate(n.publishedAt)}</span>
              </Link>
            ))}
            {!news.length && <p>Em breve, notícias e comunicados oficiais da Federação.</p>}
          </div>
          <div className="card">
            <div className="section-head" style={{ marginBottom: 12 }}><h3>📅 Próximos eventos</h3><Link className="textlink" href="/agenda">Ver todos →</Link></div>
            {events.slice(0, 3).map((e) => (
              <Link key={e.id} href={`/agenda/${e.id}`} style={{ display: "block", padding: "8px 0", borderBottom: "1px solid var(--line)" }}>
                <b style={{ fontSize: 14 }}>{e.title}</b><br /><span className="muted small">{EVENT_TYPES[e.type]} • {fmtDate(e.date)} • {e.location}</span>
              </Link>
            ))}
            {!events.length && <p>O calendário oficial será divulgado em breve.</p>}
          </div>
          <div className="card">
            <div className="section-head" style={{ marginBottom: 12 }}><h3>🏆 Resultados oficiais</h3><Link className="textlink" href="/resultados">Ver todos →</Link></div>
            {lastResults ? (<><b style={{ fontSize: 14 }}>{lastResults.title}</b><p>Confira os resultados homologados e o ranking estadual atualizado.</p><Link className="textlink" href="/resultados">Ver resultados →</Link></>) : <p>Os resultados homologados aparecerão aqui.</p>}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="eyebrow">Mensagem institucional</div>
          <h2>Palavra do Presidente</h2>
          <div className="president" style={{ marginTop: 18 }}>
            {s.presidente_foto ? <img src={s.presidente_foto} alt={s.presidente_nome || "Presidente da FFMTE"} style={{ width: "100%", aspectRatio: "4/5", objectFit: "cover", borderRadius: 14 }} /> : <div className="president-photo" style={{ background: "#fff" }}><img src="/img/logo-ffmte.png" alt="FFMTE" /></div>}
            <div>
              <blockquote>“{s.presidente_mensagem}”</blockquote>
              {s.presidente_nome && <p style={{ fontWeight: 800, margin: 0 }}>{s.presidente_nome}</p>}
              <p style={{ color: "var(--blue-t)", fontWeight: 800, margin: 0 }}>Presidente da FFMTE</p>
              <Link className="btn secondary sm" style={{ marginTop: 14 }} href="/federacao">Conheça a nossa história →</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head"><div><div className="eyebrow">Nossa comunidade</div><h2>Academias filiadas</h2></div><Link className="textlink" href="/academias">Ver todas →</Link></div>
          <div className="grid g4">
            {academies.map((a) => (
              <article key={a.id} className="academy"><div className="academy-logo">{a.logoUrl ? <img src={a.logoUrl} alt={a.name} /> : a.name.toUpperCase()}</div><h3>{a.name}</h3><p>{a.city} / RJ</p></article>
            ))}
          </div>
          {!academies.length && <div className="join"><div><h2>Sua academia na FFMTE</h2><p>As academias filiadas aparecerão aqui. Professor, cadastre a sua academia junto com a sua filiação.</p></div><Link className="btn" href="/filiacao">Filiar minha academia</Link></div>}
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="section-head"><div><div className="eyebrow">Calendário institucional</div><h2>Agenda oficial</h2></div><Link className="textlink" href="/agenda">Calendário completo →</Link></div>
          {events.map((e) => { const d = dayMonth(e.date); return (
            <Link key={e.id} href={`/agenda/${e.id}`} className="event-row"><div className="datebox"><b>{d.day}</b><small>{d.month}</small></div><div><h3>{e.title}</h3><p>{e.location}</p></div><span className="pill">{EVENT_TYPES[e.type]}</span></Link>
          ); })}
          {!events.length && <p className="muted">Nenhum evento agendado no momento. Acompanhe também o nosso Instagram.</p>}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="eyebrow">Acesso seguro</div><h2>Área do Filiado</h2>
          <p className="sub" style={{ marginBottom: 20 }}>Um ambiente individual para consultar dados, graduações, carteirinha digital e inscrições.</p>
          <div className="grid">
            <article className="card"><div className="icon">♙</div><h3>Alunos e atletas</h3><p>Carteirinha digital, graduação atual, histórico, anuidade e inscrições em eventos.</p><Link className="textlink" href="/login">Entrar →</Link></article>
            <article className="card"><div className="icon">✦</div><h3>Professores e mestres</h3><p>Gestão da academia, alunos vinculados, indicação para exame de graduação e inscrições.</p><Link className="textlink" href="/login">Acesso profissional →</Link></article>
            <article className="card"><div className="icon">▣</div><h3>Gestão e diretoria</h3><p>Painel administrativo com permissões por cargo para presidente, diretoria e equipe.</p><Link className="textlink" href="/login">Acesso restrito →</Link></article>
          </div>
          <div className="join" style={{ marginTop: 22 }}>
            <div><div className="eyebrow">Faça parte da FFMTE</div><h2>Fortaleça a comunidade do Muay Thai</h2><p>Atletas, professores e academias podem solicitar a filiação online e acompanhar a aprovação.</p></div>
            <Link className="btn" href="/filiacao">Quero me filiar</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
