// Módulos da Área da Gestão. O presidente (ADMIN) tem acesso a todos;
// funcionários/ajudantes (EQUIPE) e diretoria (DIRETORIA) só aos que forem liberados.
export const MODULES = [
  { key: "filiacoes", label: "Filiações", desc: "Aprovar ou recusar novos filiados" },
  { key: "usuarios", label: "Filiados", desc: "Editar cadastros de alunos e professores" },
  { key: "academias", label: "Academias", desc: "Cadastrar e aprovar academias filiadas" },
  { key: "graduacoes", label: "Graduações", desc: "Níveis de prajied e pedidos de exame" },
  { key: "eventos", label: "Eventos", desc: "Agenda, campeonatos e inscrições" },
  { key: "resultados", label: "Resultados e ranking", desc: "Lançar resultados oficiais" },
  { key: "noticias", label: "Notícias", desc: "Publicar notícias e comunicados" },
  { key: "financeiro", label: "Financeiro", desc: "Anuidades e taxas" },
  { key: "documentos", label: "Documentos", desc: "Atas, regulamentos e relatórios" },
  { key: "mensagens", label: "Fale conosco", desc: "Responder mensagens recebidas" },
  { key: "site", label: "Configurações do site", desc: "Contatos, redes sociais, textos e imagens do site" },
  { key: "equipe", label: "Equipe e permissões", desc: "Criar contas de funcionários e definir acessos" },
] as const;

export type ModuleKey = (typeof MODULES)[number]["key"];

export function permsOf(u: { role: string; permissions: string }): Set<string> {
  if (u.role === "ADMIN") return new Set(MODULES.map((m) => m.key));
  if (u.role !== "EQUIPE" && u.role !== "DIRETORIA") return new Set();
  return new Set(u.permissions.split(",").map((s) => s.trim()).filter(Boolean));
}

export function can(u: { role: string; permissions: string } | null, m: ModuleKey) {
  return !!u && permsOf(u).has(m);
}

export const ROLE_LABEL: Record<string, string> = {
  ADMIN: "Presidente / Administrador",
  EQUIPE: "Equipe",
  DIRETORIA: "Diretoria",
  PROFESSOR: "Professor",
  ALUNO: "Aluno / Atleta",
};

export const STATUS_LABEL: Record<string, string> = {
  PENDENTE: "Pendente",
  ATIVO: "Ativo",
  INATIVO: "Inativo",
  RECUSADO: "Recusado",
  APROVADO: "Aprovado",
  CONFIRMADA: "Confirmada",
  CANCELADA: "Cancelada",
  ABERTO: "Em aberto",
  PAGO: "Pago",
  ISENTO: "Isento",
};

export const EVENT_TYPES: Record<string, string> = {
  CAMPEONATO: "Campeonato",
  GRADUACAO: "Graduação",
  SEMINARIO: "Seminário",
  CURSO: "Curso",
  REUNIAO: "Reunião",
};
