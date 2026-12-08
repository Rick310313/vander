import Side, { type NavItem } from "@/components/Side";
import { requireRole } from "@/lib/auth";
import { MODULES, permsOf } from "@/lib/permissions";
const ICON: Record<string, string> = { filiacoes: "📝", usuarios: "👥", academias: "🏛", graduacoes: "🥋", eventos: "📅", resultados: "🏆", noticias: "📰", financeiro: "💳", documentos: "📁", mensagens: "✉️", site: "🌐", equipe: "🔐" };
const HREF: Record<string, string> = { usuarios: "filiados" };
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await requireRole("ADMIN", "EQUIPE", "DIRETORIA");
  const p = permsOf(u);
  const items: NavItem[] = [{ group: "Área da Gestão" }, { href: "/gestao", label: "📊 Visão geral" }, ...MODULES.filter((m) => p.has(m.key)).map((m) => ({ href: `/gestao/${HREF[m.key] ?? m.key}`, label: `${ICON[m.key]} ${m.label}` }))];
  return <div className="panel"><Side user={u} items={items} /><div className="main">{children}</div></div>;
}
