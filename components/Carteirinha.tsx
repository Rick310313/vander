import { qrDataUrl, situacao, validarUrl } from "@/lib/carteira";

type U = { id: string; name: string; photoUrl?: string | null; memberNumber: number | null; role: string; cargo?: string | null; graduationTitle?: string | null; graduation?: { name: string } | null; academy?: { name: string } | null };

export default async function Carteirinha({ u, equipe }: { u: U; equipe?: string | null }) {
  const [s, qr] = await Promise.all([situacao(u.id), qrDataUrl(u.memberNumber)]);
  const tipo = u.role === "PROFESSOR" ? u.cargo || "Professor" : "Atleta";
  return (
    <div className="carteirinha cart2">
      <div className="top"><img src="/img/logo-ffmte.png" alt="" /><div><b>FFMTE</b><br /><small className="muted">Federação Fluminense de Muay Thai Esportivo</small></div></div>
      <div className="cart-body">
        {u.photoUrl ? <img className="cart-foto" src={u.photoUrl} alt={`Foto de ${u.name}`} /> : <div className="cart-foto vazio">Sem foto</div>}
        <div>
          <div className="nm">{u.name}</div>
          <div className="cart-tipo">{tipo}</div>
          <dl>
            <dt>Registro</dt><dd>nº {u.memberNumber ?? "—"}</dd>
            <dt>Graduação</dt><dd>{u.graduationTitle || u.graduation?.name || "—"}</dd>
            <dt>{u.role === "PROFESSOR" ? "Equipe" : "Academia"}</dt><dd>{equipe ?? u.academy?.name ?? "—"}</dd>
            <dt>Situação</dt><dd>{s.regular ? `✅ Regular até ${s.validade}` : "⚠️ Anuidade pendente"}</dd>
          </dl>
        </div>
      </div>
      <div className="cart-qr"><img src={qr} alt="QR code de validação" /><small>Aponte a câmera para validar<br />{validarUrl(u.memberNumber).replace(/^https?:\/\//, "")}</small></div>
    </div>
  );
}
