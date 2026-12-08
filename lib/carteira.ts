import QRCode from "qrcode";
import { db } from "./db";
import { siteUrl } from "./settings";

// Situação da carteirinha: regular quando a anuidade do ano está paga ou isenta.
export async function situacao(userId: string) {
  const year = String(new Date().getFullYear());
  const p = await db.payment.findFirst({ where: { userId, kind: "ANUIDADE", reference: year } });
  const regular = p?.status === "PAGO" || p?.status === "ISENTO";
  return { regular, validade: `31/12/${year}`, year };
}

export const validarUrl = (n: number | null | undefined) => `${siteUrl()}/validar?n=${n ?? ""}`;

export async function qrDataUrl(n: number | null | undefined) {
  return QRCode.toDataURL(validarUrl(n), { margin: 1, width: 220, color: { dark: "#0a1830", light: "#ffffff" } });
}
