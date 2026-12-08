import { cache } from "react";
import { db } from "./db";

// Textos e contatos do site, editáveis em Gestão → Configurações do site.
export const SETTINGS = [
  { group: "Contatos oficiais", items: [
    { key: "contato_email", label: "E-mail oficial", def: "" },
    { key: "contato_telefone", label: "Telefone", def: "" },
    { key: "contato_whatsapp", label: "WhatsApp (só números, com DDD)", def: "" },
    { key: "contato_endereco", label: "Endereço / sede", def: "Rio de Janeiro • RJ" },
    { key: "contato_horario", label: "Horário de atendimento", def: "" },
    { key: "cnpj", label: "CNPJ", def: "" },
  ] },
  { group: "Redes sociais", items: [
    { key: "instagram", label: "Instagram (link)", def: "https://www.instagram.com/ffmte" },
    { key: "facebook", label: "Facebook (link)", def: "" },
    { key: "youtube", label: "YouTube (link)", def: "" },
  ] },
  { group: "Página inicial", items: [
    { key: "hero_titulo", label: "Título principal", def: "Muay Thai Esportivo" },
    { key: "hero_texto", label: "Texto de apresentação", def: "Unindo atletas, professores e academias pelo desenvolvimento do Muay Thai no Estado do Rio de Janeiro.", long: true },
    { key: "hero_imagem", label: "Imagem de destaque", def: "/img/hero.jpg", image: true },
  ] },
  { group: "Presidência", items: [
    { key: "presidente_nome", label: "Nome do presidente", def: "Vander Valverde dos Santos" },
    { key: "presidente_foto", label: "Foto do presidente", def: "/img/presidente.jpg", image: true },
    { key: "presidente_mensagem", label: "Palavra do Presidente", def: "O Muay Thai é muito mais que um esporte. É uma ferramenta de transformação, disciplina e inclusão. Nosso compromisso é fortalecer nossas academias, valorizar nossos professores, apoiar nossos atletas e desenvolver o Muay Thai em todo o estado do Rio de Janeiro.", long: true },
  ] },
  { group: "A Federação", items: [
    { key: "missao", label: "Missão", def: "Organizar, regulamentar e desenvolver o Muay Thai esportivo no Estado do Rio de Janeiro, promovendo competições oficiais, padronizando o sistema de graduação e apoiando academias, professores e atletas filiados.", long: true },
    { key: "historia", label: "Nossa história", def: "", long: true },
    { key: "valores", label: "Valores", def: "Tradição, técnica, evolução, disciplina e respeito.", long: true },
  ] },
  { group: "Filiação e pagamentos", items: [
    { key: "anuidade_aluno", label: "Anuidade padrão — aluno (R$)", def: "120" },
    { key: "anuidade_professor", label: "Anuidade padrão — professor/academia (R$)", def: "250" },
    { key: "pagamento_instrucoes", label: "Como pagar (chave Pix, dados bancários…)", def: "", long: true },
  ] },
] as const;

type Key = (typeof SETTINGS)[number]["items"][number]["key"];
export type Settings = Record<Key, string>;

export const getSettings = cache(async (): Promise<Settings> => {
  const rows = await db.siteSetting.findMany();
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const out: Record<string, string> = {};
  for (const g of SETTINGS) for (const i of g.items) out[i.key] = saved[i.key] ?? i.def;
  return out as Settings;
});

export const siteUrl = () => (process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
