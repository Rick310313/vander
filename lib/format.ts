export const fmtDate = (d: Date | string | null | undefined) =>
  d ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—";
export const fmtMoney = (n: number | null | undefined) =>
  n == null ? "—" : n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const dayMonth = (d: Date) => {
  const x = new Date(d);
  return { day: x.toLocaleDateString("pt-BR", { day: "2-digit", timeZone: "America/Sao_Paulo" }), month: x.toLocaleDateString("pt-BR", { month: "short", timeZone: "America/Sao_Paulo" }).replace(".", "").toUpperCase() };
};
export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
