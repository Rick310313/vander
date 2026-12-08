import { ContatoForm } from "@/components/Forms";
import { getSettings } from "@/lib/settings";
export const metadata = { title: "Fale conosco" };
export const dynamic = "force-dynamic";
export default async function Contato() {
  const s = await getSettings();
  const wa = s.contato_whatsapp.replace(/\D/g, "");
  const cards = [
    s.contato_email && { icon: "✉", t: "E-mail oficial", v: <a className="textlink" style={{ margin: 0 }} href={`mailto:${s.contato_email}`}>{s.contato_email}</a> },
    (s.contato_telefone || wa) && { icon: "☎", t: "Telefone e atendimento", v: <>{s.contato_telefone}{wa && <><br /><a className="textlink" style={{ margin: 0 }} href={`https://wa.me/55${wa}`} target="_blank" rel="noreferrer">Chamar no WhatsApp</a></>}{s.contato_horario && <><br />{s.contato_horario}</>}</> },
    s.instagram && { icon: "◎", t: "Instagram", v: <a className="textlink" style={{ margin: 0 }} href={s.instagram} target="_blank" rel="noreferrer">{s.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, "@").replace(/\/.*$/, "")}</a> },
    s.contato_endereco && { icon: "⌂", t: "Sede", v: s.contato_endereco },
  ].filter(Boolean) as { icon: string; t: string; v: React.ReactNode }[];
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Canais institucionais</div><h1>Fale conosco</h1><p className="sub">Dúvidas sobre filiação, graduações, certificação, eventos e assuntos administrativos.</p></div></section>
      <section className="section"><div className="wrap grid g2" style={{ alignItems: "start" }}>
        <div className="card"><ContatoForm /></div>
        <div style={{ display: "grid", gap: 16 }}>{cards.map((c) => <div key={c.t} className="card"><div className="icon">{c.icon}</div><h3>{c.t}</h3><p>{c.v}</p></div>)}</div>
      </div></section>
    </main>
  );
}
