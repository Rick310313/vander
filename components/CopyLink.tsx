"use client";
import { useEffect, useState } from "react";
export function CopyLink({ url }: { url: string }) {
  const [full, setFull] = useState(url);
  const [ok, setOk] = useState(false);
  useEffect(() => { if (!url.startsWith("http")) setFull(location.origin + url); }, [url]);
  return (
    <div className="linkbox" style={{ marginTop: 12 }}>
      <code>{full}</code>
      <button type="button" className="btn sm" onClick={() => navigator.clipboard?.writeText(full).then(() => { setOk(true); setTimeout(() => setOk(false), 2000); })}>{ok ? "Copiado ✔" : "Copiar link"}</button>
      <a className="btn sm secondary" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent("Professores, façam o cadastro na FFMTE por este link (CPF, foto e logo da equipe): " + full)}`}>Enviar no WhatsApp</a>
    </div>
  );
}
