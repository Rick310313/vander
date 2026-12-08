import bcrypt from "bcryptjs";
import { db } from "./db";

// Instalação inicial, feita sozinha no primeiro acesso ao site (e conferida uma vez por servidor):
// - cria os níveis de graduação se o banco estiver vazio (e garante o de Grão-Mestre);
// - cria a conta do presidente a partir de ADMIN_EMAIL / ADMIN_PASSWORD se ainda não houver administrador.
const LEVELS: [string, string, string | null, number, string?][] = [
  ["Prajied Branca", "#ffffff", null, 0], ["Prajied Branca e Vermelha", "#ffffff", "#d62828", 3], ["Prajied Vermelha", "#d62828", null, 4],
  ["Prajied Vermelha e Azul-clara", "#d62828", "#7cc6fe", 6], ["Prajied Azul-clara", "#7cc6fe", null, 6], ["Prajied Azul-clara e Azul-escura", "#7cc6fe", "#1d3fbb", 8],
  ["Prajied Azul-escura", "#1d3fbb", null, 10], ["Prajied Azul-escura e Preta", "#1d3fbb", "#111111", 12], ["Prajied Preta (Instrutor)", "#111111", null, 12],
  ["Prajied Preta e Branca (Professor)", "#111111", "#ffffff", 24],
  ["Prajied Vermelha, Preta e Branca (Grão-Mestre)", "#d62828", "#111111", 60, "#ffffff"],
];

let done = false;

export async function ensureSetup() {
  if (done) return;
  if ((await db.graduation.count()) === 0) {
    for (const [i, [name, color, color2, minMonths, color3]] of LEVELS.entries())
      await db.graduation.create({ data: { order: i + 1, name, color, color2, color3: color3 ?? null, minMonths } }).catch(() => {}); // outra requisição pode ter criado ao mesmo tempo
  } else if (!(await db.graduation.findFirst({ where: { name: { contains: "Grão-Mestre" } } }))) {
    const last = await db.graduation.findFirst({ orderBy: { order: "desc" } });
    await db.graduation.create({ data: { order: (last?.order ?? 0) + 1, name: LEVELS.at(-1)![0], color: "#d62828", color2: "#111111", color3: "#ffffff", minMonths: 60 } }).catch(() => {});
  }
  let adminOk = (await db.user.count({ where: { role: "ADMIN" } })) > 0;
  if (!adminOk) {
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const pass = process.env.ADMIN_PASSWORD;
    if (email && pass) {
      const cpf = process.env.ADMIN_CPF?.replace(/\D/g, "") || null; // permite entrar também pelo CPF
      const grad = await db.graduation.findFirst({ where: { name: { contains: "Grão-Mestre" } } });
      await db.user.create({ data: { email, cpf, graduationId: grad?.id ?? null, name: process.env.ADMIN_NAME || "Presidente FFMTE", cargo: "Presidente", role: "ADMIN", status: "ATIVO", mustChangePassword: true, passwordHash: await bcrypt.hash(pass, 10) } }).catch(() => {});
      adminOk = true;
    }
  }
  done = adminOk;
}
