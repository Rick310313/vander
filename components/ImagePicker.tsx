"use client";
import { useRef, useState } from "react";

// Campo de imagem pensado para quem tem dificuldade com upload:
// - aceita foto direto da galeria ou da câmera do celular;
// - mostra a prévia na hora;
// - diminui a foto sozinho (fotos de celular de 10 MB viram ~300 KB), então "arquivo muito grande" quase nunca acontece.
const MAX_INPUT = 25 * 1024 * 1024;
const OK_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

async function shrink(file: File, maxSide: number, keepAlpha: boolean): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = bad; i.src = url; });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const ctx = c.getContext("2d")!;
    if (!keepAlpha) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(img, 0, 0, w, h);
    const type = keepAlpha ? "image/png" : "image/jpeg";
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, type, 0.85));
    if (!blob) throw new Error("toBlob");
    const base = file.name.replace(/\.[^.]+$/, "") || "imagem";
    return new File([blob], `${base}.${keepAlpha ? "png" : "jpg"}`, { type });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function ImagePicker({ name, label, hint, required, logo, current, onReady }: {
  name: string; label: string; hint?: string; required?: boolean; logo?: boolean; current?: string | null;
  onReady: (name: string, f: File | null) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(current ?? null);
  const [msg, setMsg] = useState<{ t: "ok" | "bad" | "info"; s: string } | null>(null);

  async function pick(file: File | undefined) {
    setMsg(null);
    if (!file) return;
    if (file.type && !OK_TYPES.includes(file.type)) {
      setMsg({ t: "bad", s: "Esse arquivo não é uma foto aceita. Escolha uma imagem JPG ou PNG (PDF não serve aqui)." });
      onReady(name, null); return;
    }
    if (file.size > MAX_INPUT) {
      setMsg({ t: "bad", s: "Essa imagem é grande demais (mais de 25 MB). Tire um print da foto e envie o print." });
      onReady(name, null); return;
    }
    setMsg({ t: "info", s: "Preparando a imagem…" });
    try {
      // Logos PNG mantêm o fundo transparente; fotos viram JPG.
      const keepAlpha = !!logo && file.type === "image/png";
      let out = await shrink(file, logo ? 1000 : 1400, keepAlpha);
      if (out.size > 1.5 * 1024 * 1024) out = await shrink(file, 800, false);
      setPreview(URL.createObjectURL(out));
      onReady(name, out);
      setMsg({ t: "ok", s: "Imagem pronta ✔" });
    } catch {
      setMsg({ t: "bad", s: "Não conseguimos abrir essa imagem. Tente outra foto, ou tire um print dela e envie o print." });
      onReady(name, null);
    }
  }

  return (
    <div className="imgpick">
      <span className="imgpick-label">{label}{required ? " *" : ""}</span>
      <button type="button" className={"imgpick-box" + (logo ? " logo" : "")} onClick={() => ref.current?.click()}>
        {preview ? <img src={preview} alt="" /> : <span>📷<br />Toque aqui para escolher</span>}
      </button>
      <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden onChange={(e) => pick(e.target.files?.[0])} />
      {preview && <button type="button" className="btn secondary sm" onClick={() => ref.current?.click()}>Trocar imagem</button>}
      {msg ? <small className={"imgpick-msg " + msg.t}>{msg.s}</small> : hint && <small className="muted">{hint}</small>}
    </div>
  );
}
