"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const LINKS = [
  ["/", "Início"], ["/federacao", "A Federação"], ["/noticias", "Notícias"], ["/agenda", "Agenda"],
  ["/resultados", "Resultados"], ["/graduacoes", "Graduações"], ["/academias", "Academias filiadas"],
  ["/filiacao", "Filiação"], ["/contato", "Fale conosco"],
];

export default function Header({ user }: { user: { name: string; home: string } | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="topbar">
      <div className="wrap nav" style={{ position: "relative" }}>
        <Link className="brand" href="/" aria-label="FFMTE ONE início">
          <img src="/img/logo-ffmte.png" alt="Logomarca FFMTE" />
          <span><strong>FFMTE <span>ONE</span></strong><small>FEDERAÇÃO FLUMINENSE DE<br />MUAY THAI ESPORTIVO</small></span>
        </Link>
        <nav className={"links" + (open ? " open" : "")} aria-label="Menu principal" onClick={() => setOpen(false)}>
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} className={(href === "/" ? path === "/" : path.startsWith(href)) ? "on" : ""}>{label}</Link>
          ))}
        </nav>
        <div className="inline">
          {user ? (
            <Link className="btn" href={user.home}>👤 {user.name.split(" ")[0]}</Link>
          ) : (
            <Link className="btn" href="/login">👤 Área do Filiado</Link>
          )}
          <button className="menu-btn" aria-label="Abrir menu" onClick={() => setOpen(!open)}>☰</button>
        </div>
      </div>
    </header>
  );
}
