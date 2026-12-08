import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { db } from "./db";
import { ensureSetup } from "./setup";
import { can, type ModuleKey } from "./permissions";
import { onlyDigits } from "./cpf";

const COOKIE = "ffmte_session";
const DAYS = 14;

export async function hashPassword(p: string) {
  return bcrypt.hash(p, 10);
}

const MAX_FAILS = 8;
const WINDOW_MIN = 15;

// Entra com CPF (só números ou com pontos) ou com e-mail.
export async function login(identifier: string, password: string) {
  await ensureSetup();
  const raw = identifier.toLowerCase().trim();
  const isCpf = !raw.includes("@") && onlyDigits(raw).length === 11;
  const key = isCpf ? onlyDigits(raw) : raw;
  const fails = await db.auditLog.count({ where: { action: "login.falhou", detail: key, createdAt: { gte: new Date(Date.now() - WINDOW_MIN * 6e4) } } });
  if (fails >= MAX_FAILS) return { error: `Muitas tentativas. Aguarde ${WINDOW_MIN} minutos e tente de novo.` };
  const user = isCpf ? await db.user.findUnique({ where: { cpf: key } }) : await db.user.findUnique({ where: { email: key } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    await db.auditLog.create({ data: { action: "login.falhou", detail: key } });
    return { error: "CPF/e-mail ou senha incorretos. Confira e tente de novo." };
  }
  if (user.status === "PENDENTE") return { error: "Seu cadastro ainda está em análise pela Federação." };
  if (user.status !== "ATIVO") return { error: "Seu acesso está desativado. Fale com a Federação." };
  const id = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  await db.session.create({ data: { id, userId: user.id, expiresAt } });
  (await cookies()).set(COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", expires: expiresAt, path: "/" });
  await db.auditLog.create({ data: { userId: user.id, action: "login" } });
  return { user };
}

export async function logout() {
  const c = await cookies();
  const id = c.get(COOKIE)?.value;
  if (id) await db.session.deleteMany({ where: { id } });
  c.delete(COOKIE);
}

export async function currentUser() {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  const s = await db.session.findUnique({ where: { id }, include: { user: { include: { academy: true, graduation: true } } } });
  if (!s || s.expiresAt < new Date() || s.user.status !== "ATIVO") return null;
  return s.user;
}

export function homeFor(role: string) {
  if (role === "ALUNO") return "/aluno";
  if (role === "PROFESSOR") return "/professor";
  return "/gestao";
}

export async function requireRole(...roles: string[]) {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (u.mustChangePassword) redirect("/trocar-senha");
  if (!roles.includes(u.role)) redirect(homeFor(u.role));
  return u;
}

export async function requireModule(m: ModuleKey) {
  const u = await requireRole("ADMIN", "EQUIPE", "DIRETORIA");
  if (!can(u, m)) redirect("/gestao?negado=" + m);
  return u;
}

export async function audit(userId: string | null, action: string, detail?: string) {
  await db.auditLog.create({ data: { userId, action, detail } });
}
