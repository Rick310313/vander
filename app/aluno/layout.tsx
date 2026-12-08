import Side from "@/components/Side";
import { requireRole } from "@/lib/auth";
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await requireRole("ALUNO");
  return <div className="panel"><Side user={u} items={[{ group: "Área do Aluno" }, { href: "/aluno", label: "🏠 Meu painel" }, { href: "/aluno#carteirinha", label: "🪪 Carteirinha digital" }, { href: "/aluno#eventos", label: "📅 Eventos e inscrições" }, { href: "/aluno#financeiro", label: "💳 Anuidade" }, { href: "/aluno#conta", label: "⚙️ Minha conta" }]} /><div className="main">{children}</div></div>;
}
