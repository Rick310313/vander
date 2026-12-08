import Link from "next/link";
import { getSettings } from "@/lib/settings";
export default async function Footer() {
  const s = await getSettings();
  const wa = s.contato_whatsapp.replace(/\D/g, "");
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <img src="/img/logo-ffmte.png" alt="FFMTE" style={{ width: 90, background: "#fff", borderRadius: 10 }} />
            <p><strong style={{ color: "#fff" }}>FFMTE ONE</strong><br />Federação Fluminense de Muay Thai Esportivo<br />Tradição • Técnica • Evolução</p>
          </div>
          <div><h4>Links rápidos</h4><Link href="/">Início</Link><Link href="/federacao">A Federação</Link><Link href="/noticias">Notícias</Link><Link href="/agenda">Agenda</Link><Link href="/privacidade">Política de Privacidade</Link></div>
          <div><h4>Serviços</h4><Link href="/resultados">Resultados e ranking</Link><Link href="/graduacoes">Graduações</Link><Link href="/academias">Academias filiadas</Link><Link href="/filiacao">Seja um filiado</Link><Link href="/validar">Validar carteirinha</Link><Link href="/login">Área do Filiado</Link></div>
          <div><h4>Fale conosco</h4>
            <Link href="/contato">Formulário de contato</Link>
            {s.contato_email && <a href={`mailto:${s.contato_email}`}>{s.contato_email}</a>}
            {s.contato_telefone && <a href={`tel:${s.contato_telefone.replace(/[^\d+]/g, "")}`}>{s.contato_telefone}</a>}
            {wa && <a href={`https://wa.me/55${wa}`} target="_blank" rel="noreferrer">WhatsApp</a>}
            {s.instagram && <a href={s.instagram} target="_blank" rel="noreferrer">Instagram</a>}
            {s.facebook && <a href={s.facebook} target="_blank" rel="noreferrer">Facebook</a>}
            {s.youtube && <a href={s.youtube} target="_blank" rel="noreferrer">YouTube</a>}
            <span>{s.contato_endereco}</span>
          </div>
        </div>
        <div className="copy"><span>© {new Date().getFullYear()} FFMTE — Federação Fluminense de Muay Thai Esportivo{s.cnpj ? ` • CNPJ ${s.cnpj}` : ""}</span><span>Muay Thai no Estado do Rio de Janeiro</span></div>
      </div>
    </footer>
  );
}
