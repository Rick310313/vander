import Side from "@/components/Side";
import { requireRole } from "@/lib/auth";
export default async function L({ children }: { children: React.ReactNode }) {
  const u = await requireRole("PROFESSOR");
  return <div className="panel"><Side user={u} items={[{ group: "Área do Professor" }, { href: "/professor", label: "🏠 Painel" }, { href: "/professor#perfil", label: "👤 Meu cadastro" }, { href: "/professor#carteirinha", label: "🪪 Carteirinha e certificado" }, { href: "/professor#alunos", label: "👥 Meus alunos" }, { href: "/professor#novo", label: "➕ Cadastrar aluno" }, { href: "/professor#exames", label: "🥋 Exames de graduação" }, { href: "/professor#eventos", label: "📅 Eventos" }, { href: "/professor#imagens", label: "🖼 Foto e logo" }, { href: "/professor#academia", label: "🏛 Minha academia" }]} /><div className="main">{children}</div></div>;
}
