import Link from "next/link";
export default function NotFound() {
  return <main className="wrap"><div className="auth" style={{ textAlign: "center" }}><div className="eyebrow">Erro 404</div><h1>Página não encontrada</h1><p className="muted">O endereço pode ter mudado ou a página foi removida.</p><Link className="btn" href="/" style={{ marginTop: 12 }}>Voltar ao início</Link></div></main>;
}
