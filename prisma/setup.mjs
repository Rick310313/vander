// Instalação inicial (segura para rodar várias vezes; roda a cada deploy).
// - Cria os níveis de graduação se o banco estiver vazio.
// - Cria a conta do presidente a partir de ADMIN_EMAIL / ADMIN_PASSWORD se ainda não existir nenhum administrador.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
const db = new PrismaClient();

if ((await db.graduation.count()) === 0) {
  // Níveis iniciais — ajustar em Gestão → Graduações conforme o gradebook oficial da FFMTE.
  const G = [
    ["Prajied Branca", "#ffffff", null, 0], ["Prajied Branca e Vermelha", "#ffffff", "#d62828", 3], ["Prajied Vermelha", "#d62828", null, 4],
    ["Prajied Vermelha e Azul-clara", "#d62828", "#7cc6fe", 6], ["Prajied Azul-clara", "#7cc6fe", null, 6], ["Prajied Azul-clara e Azul-escura", "#7cc6fe", "#1d3fbb", 8],
    ["Prajied Azul-escura", "#1d3fbb", null, 10], ["Prajied Azul-escura e Preta", "#1d3fbb", "#111111", 12], ["Prajied Preta (Instrutor)", "#111111", null, 12],
    ["Prajied Preta e Branca (Professor)", "#111111", "#ffffff", 24],
    ["Prajied Vermelha, Preta e Branca (Grão-Mestre)", "#d62828", "#111111", 60, "#ffffff"],
  ];
  for (const [i, [name, color, color2, minMonths, color3]] of G.entries()) await db.graduation.create({ data: { order: i + 1, name, color, color3: color3 ?? null, color2, minMonths } });
  console.log("setup: graduações iniciais criadas");
}

// Grão-mestre (incluída em 08/12/2026): garante o nível também em bancos já criados.
if ((await db.graduation.count()) > 0 && !(await db.graduation.findFirst({ where: { name: { contains: "Grão-Mestre" } } }))) {
  const last = await db.graduation.findFirst({ orderBy: { order: "desc" } });
  await db.graduation.create({ data: { order: (last?.order ?? 0) + 1, name: "Prajied Vermelha, Preta e Branca (Grão-Mestre)", color: "#d62828", color2: "#111111", color3: "#ffffff", minMonths: 60 } });
  console.log("setup: graduação de grão-mestre incluída");
}

if ((await db.user.count({ where: { role: "ADMIN" } })) === 0) {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const pass = process.env.ADMIN_PASSWORD;
  if (email && pass) {
    await db.user.create({ data: { email, name: process.env.ADMIN_NAME || "Presidente FFMTE", cargo: "Presidente", role: "ADMIN", status: "ATIVO", mustChangePassword: true, passwordHash: await bcrypt.hash(pass, 10) } });
    console.log(`setup: conta do presidente criada (${email}). A senha deve ser trocada no primeiro acesso.`);
  } else console.warn("setup: nenhum administrador. Defina ADMIN_EMAIL e ADMIN_PASSWORD e faça novo deploy.");
}
await db.$disconnect();
