// Dados de DEMONSTRAÇÃO — APAGA TUDO do banco. Só para testes locais.
// Rode: npm run seed:demo
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
if (!/^file:|localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "")) {
  console.error("seed-demo recusado: só roda com banco local (arquivo ou localhost). Ele apaga todos os dados.");
  process.exit(1);
}
const db = new PrismaClient();
const pw = await bcrypt.hash("ffmte2026", 10);
const d = (days) => new Date(Date.now() + days * 864e5);

for (const t of ["siteSetting", "auditLog", "contactMessage", "document", "payment", "result", "eventRegistration", "event", "news", "graduationRequest", "session"]) await db[t].deleteMany();
await db.academy.updateMany({ data: { ownerId: null } });
await db.user.deleteMany(); await db.academy.deleteMany(); await db.graduation.deleteMany();

// PROVISÓRIO: substituir pelos níveis oficiais dos gradebooks da FFMTE
const G = [
  ["Prajied Branca", "#ffffff", null, 0, "Iniciante"],
  ["Prajied Branca e Vermelha", "#ffffff", "#d62828", 3, "Postura, guarda, socos básicos"],
  ["Prajied Vermelha", "#d62828", null, 4, "Chutes e joelhadas básicos"],
  ["Prajied Vermelha e Azul-clara", "#d62828", "#7cc6fe", 6, "Combinações e defesas"],
  ["Prajied Azul-clara", "#7cc6fe", null, 6, "Clinch básico"],
  ["Prajied Azul-clara e Azul-escura", "#7cc6fe", "#1d3fbb", 8, "Contra-ataques"],
  ["Prajied Azul-escura", "#1d3fbb", null, 10, "Estratégia de combate"],
  ["Prajied Azul-escura e Preta", "#1d3fbb", "#111111", 12, "Aptidão para auxiliar aulas"],
  ["Prajied Preta (Instrutor)", "#111111", null, 12, "Instrutor"],
  ["Prajied Preta e Branca (Professor)", "#111111", "#ffffff", 24, "Professor"],
  ["Prajied Vermelha, Preta e Branca (Grão-Mestre)", "#d62828", "#111111", 60, "Grão-Mestre", "#ffffff"],
];
const grads = [];
for (const [i, [name, color, color2, minMonths, description, color3]] of G.entries()) grads.push(await db.graduation.create({ data: { order: i + 1, name, color, color2, color3: color3 ?? null, minMonths, description } }));

let n = 1000;
const user = (data) => db.user.create({ data: { passwordHash: pw, status: "ATIVO", memberNumber: data.status === "PENDENTE" ? null : ++n, ...data } });

const vander = await user({ name: "Vander (Presidente)", email: "presidente@ffmte.com.br", role: "ADMIN", cargo: "Presidente" });
await user({ name: "Secretaria FFMTE", email: "secretaria@ffmte.com.br", role: "EQUIPE", cargo: "Secretária", permissions: "filiacoes,usuarios,financeiro,mensagens" });
await user({ name: "Ajudante de Eventos", email: "eventos@ffmte.com.br", role: "EQUIPE", cargo: "Ajudante de eventos", permissions: "eventos,resultados,noticias" });
await user({ name: "Diretor Técnico", email: "diretoria@ffmte.com.br", role: "DIRETORIA", cargo: "Diretor técnico", permissions: "graduacoes,documentos,academias" });

const cities = ["Rio de Janeiro", "Niterói", "São Gonçalo", "Duque de Caxias", "Nova Iguaçu", "Petrópolis", "Volta Redonda", "Macaé"];
const profs = [], acads = [];
for (let i = 0; i < 8; i++) {
  const p = await user({ name: `Professor Exemplo ${i + 1}`, email: `professor${i + 1}@exemplo.com`, role: "PROFESSOR", graduationId: grads[9 - (i % 2)].id, city: cities[i] });
  const a = await db.academy.create({ data: { name: `Academia Exemplo ${i + 1}`, city: cities[i], ownerId: p.id, status: "ATIVO", instagram: "@academia_exemplo" } });
  await db.user.update({ where: { id: p.id }, data: { academyId: a.id } });
  profs.push(p); acads.push(a);
}
const alunos = [];
for (let i = 0; i < 24; i++) alunos.push(await user({ name: `Aluno Exemplo ${i + 1}`, email: i === 0 ? "aluno@exemplo.com" : `aluno${i + 1}@exemplo.com`, role: "ALUNO", academyId: acads[i % 8].id, graduationId: grads[i % 6].id, city: cities[i % 8], birthDate: new Date(2000 + (i % 10), i % 12, 10) }));
await user({ name: "Novo Aluno Pendente", email: "pendente@exemplo.com", role: "ALUNO", status: "PENDENTE", academyId: acads[0].id, cpf: "52998224725", phone: "(21) 90000-0000" });
const pp = await user({ name: "Professor Pendente", email: "profpendente@exemplo.com", role: "PROFESSOR", status: "PENDENTE", phone: "(21) 90000-0001" });
await db.academy.create({ data: { name: "CT Nova Filiada", city: "Cabo Frio", ownerId: pp.id, status: "PENDENTE" } });

const year = String(new Date().getFullYear());
for (const [i, u] of [...profs, ...alunos].entries()) await db.payment.create({ data: { userId: u.id, reference: year, amount: u.role === "PROFESSOR" ? 250 : 120, status: i % 4 === 0 ? "ABERTO" : "PAGO", paidAt: i % 4 ? d(-30) : null } });

await db.graduationRequest.create({ data: { studentId: alunos[0].id, professorId: profs[0].id, toGraduationId: grads[1].id, examDate: d(20) } });
await db.graduationRequest.create({ data: { studentId: alunos[8].id, professorId: profs[0].id, toGraduationId: grads[1].id, examDate: d(-40), status: "APROVADO" } });

const past = await db.event.create({ data: { title: "Campeonato FFMTE — 1ª Etapa Estadual", type: "CAMPEONATO", date: d(-35), location: "Rio de Janeiro — RJ", description: "Primeira etapa do circuito estadual.", registrationOpen: false } });
const cats = ["Adulto Masculino -71kg", "Adulto Feminino -57kg", "Juvenil -60kg"];
for (const [c, cat] of cats.entries()) for (let pos = 1; pos <= 3; pos++) { const a = alunos[(c * 3 + pos) % 24]; await db.result.create({ data: { eventId: past.id, userId: a.id, athleteName: a.name, academyName: acads[((c * 3 + pos) % 24) % 8].name, category: cat, position: pos, points: [0, 10, 6, 3][pos] } }); }
await db.event.create({ data: { title: "Campeonato FFMTE — Etapa Estadual", type: "CAMPEONATO", date: d(25), location: "Niterói — RJ", fee: 80, description: "Etapa do circuito estadual de Muay Thai Esportivo.\n\nCategorias por idade e peso. Pesagem no dia anterior. Regulamento completo será publicado pela Federação." } });
await db.event.create({ data: { title: "Graduação Oficial FFMTE", type: "GRADUACAO", date: d(18), location: "Rio de Janeiro — RJ", fee: 60, description: "Exame de graduação para alunos indicados pelos professores filiados." } });
await db.event.create({ data: { title: "Seminário de Arbitragem", type: "SEMINARIO", date: d(40), location: "São Gonçalo — RJ", description: "Formação e reciclagem de árbitros e juízes." } });
await db.event.create({ data: { title: "Curso de Formação de Instrutores", type: "CURSO", date: d(60), location: "Rio de Janeiro — RJ", fee: 150, description: "Curso para graduados aptos a instrutor." } });

const news = [
  ["FFMTE realiza mais uma graduação com grande participação de academias", "Graduação", "Evento reuniu alunos de diversas academias filiadas do estado."],
  ["Inscrições abertas para a Etapa Estadual", "Campeonato", "Atletas filiados já podem se inscrever pela Área do Filiado."],
  ["Comunicado: anuidade " + year, "Comunicado", "Confira prazos e valores da anuidade dos filiados."],
  ["Nova plataforma FFMTE ONE", "Notícia", "Filiação, carteirinha digital e inscrições agora são online."],
];
for (const [i, [title, category, excerpt]] of news.entries()) await db.news.create({ data: { title, category, excerpt, body: excerpt + "\n\nTexto completo da notícia (conteúdo de demonstração).", slug: "noticia-" + (i + 1), publishedAt: d(-i * 6) } });

await db.document.create({ data: { title: "Estatuto da FFMTE", kind: "ESTATUTO", restricted: false } });
await db.document.create({ data: { title: "Ata da reunião de diretoria", kind: "ATA", body: "Pauta: calendário de eventos e anuidade." } });
await db.contactMessage.create({ data: { name: "Interessado", email: "contato@exemplo.com", subject: "Filiação", message: "Gostaria de saber como filiar minha academia." } });
console.log("Seed ok. Senha de todas as contas demo: ffmte2026");
await db.$disconnect();
