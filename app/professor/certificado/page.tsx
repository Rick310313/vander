import Link from "next/link";
import { db } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { qrDataUrl, situacao, validarUrl } from "@/lib/carteira";
import { getSettings } from "@/lib/settings";
import PrintButton from "@/components/PrintButton";
export const metadata = { title: "Certificado de credenciamento" };
export const dynamic = "force-dynamic";
export default async function Certificado() {
  const u = await requireRole("PROFESSOR");
  const ac = await db.academy.findFirst({ where: { ownerId: u.id } });
  const [s, qr, st] = await Promise.all([situacao(u.id), qrDataUrl(u.memberNumber), getSettings()]);
  const hoje = new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "America/Sao_Paulo" });
  return (
    <>
      <div className="noprint inline" style={{ marginBottom: 16 }}>
        <Link className="btn secondary sm" href="/professor">← Voltar</Link>
        <PrintButton />
        {!s.regular && <span className="pill warn">Anuidade {s.year} pendente: o certificado aparece como não regular.</span>}
      </div>
      <div className="certificado">
        <img className="cert-logo" src="/img/logo-ffmte.png" alt="FFMTE" />
        <div className="cert-eyebrow">Federação Fluminense de Muay Thai Esportivo</div>
        <h1>Certificado de Credenciamento</h1>
        <p className="cert-txt">A FFMTE certifica que</p>
        <div className="cert-nome">{u.name}</div>
        <p className="cert-txt">
          é profissional filiado(a) a esta Federação, sob o registro <b>nº {u.memberNumber ?? "—"}</b>,
          com graduação <b>{u.graduationTitle || u.graduation?.name || "—"}</b>, na função de <b>{u.cargo || "Professor"}</b>
          {ac ? <>, responsável pela equipe <b>{ac.name}</b></> : null}, estando {s.regular ? <>apto(a) a ministrar aulas de Muay Thai Esportivo, com validade até <b>{s.validade}</b></> : <><b>com pendência de anuidade</b> no ano de {s.year}</>}.
        </p>
        <div className="cert-rodape">
          <div className="cert-ass"><div className="linha" />{st.presidente_nome || "Presidente"}<br /><small>Presidente da FFMTE</small></div>
          <div className="cert-qr"><img src={qr} alt="QR code" /><small>Valide em<br />{validarUrl(u.memberNumber).replace(/^https?:\/\//, "")}</small></div>
        </div>
        <p className="cert-data">Rio de Janeiro, {hoje}.</p>
      </div>
    </>
  );
}
