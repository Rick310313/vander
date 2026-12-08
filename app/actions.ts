"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { login, logout, currentUser, hashPassword, homeFor, audit } from "@/lib/auth";
import { str } from "@/lib/format";
import { isValidCpf, onlyDigits } from "@/lib/cpf";
import { uploadFile } from "@/lib/upload";

export async function loginAction(_: unknown, f: FormData) {
  const r = await login(str(f, "login") || str(f, "email"), str(f, "password"));
  if ("error" in r) return { error: r.error };
  redirect(homeFor(r.user.role));
}

export async function logoutAction() {
  await logout();
  redirect("/");
}

export async function filiacaoAction(_: unknown, f: FormData) {
  const tipo = str(f, "tipo"); // ALUNO | PROFESSOR
  const email = str(f, "email").toLowerCase();
  const password = str(f, "password");
  if (password.length < 8) return { error: "A senha deve ter pelo menos 8 caracteres." };
  if (await db.user.findUnique({ where: { email } })) return { error: "Já existe um cadastro com este e-mail." };
  const cpf = onlyDigits(str(f, "cpf"));
  if (!isValidCpf(cpf)) return { error: "CPF inválido. Confira os números." };
  if (await db.user.findUnique({ where: { cpf } })) return { error: "Já existe um cadastro com este CPF." };
  if (!f.get("lgpd")) return { error: "É preciso aceitar o termo de uso de dados (LGPD)." };
  const user = await db.user.create({
    data: {
      name: str(f, "name"), email, passwordHash: await hashPassword(password),
      role: tipo === "PROFESSOR" ? "PROFESSOR" : "ALUNO", status: "PENDENTE",
      cpf, phone: str(f, "phone") || null, city: str(f, "city") || null,
      birthDate: str(f, "birthDate") ? new Date(str(f, "birthDate")) : null,
      academyId: tipo === "ALUNO" ? str(f, "academyId") || null : null,
    },
  });
  if (tipo === "PROFESSOR" && str(f, "academyName")) {
    await db.academy.create({ data: { name: str(f, "academyName"), city: str(f, "academyCity") || str(f, "city") || "—", address: str(f, "academyAddress") || null, instagram: str(f, "academyInstagram") || null, ownerId: user.id, status: "PENDENTE" } });
  }
  await audit(user.id, "filiacao.solicitada", user.role);
  return { ok: true };
}

// Cadastro de professores pelo link público /cadastro-professor.
// Fica PENDENTE até a Federação aprovar; depois o professor entra com CPF + senha.
export async function cadastroProfessorAction(_: unknown, f: FormData) {
  const name = str(f, "name");
  const team = str(f, "teamName");
  const email = str(f, "email").toLowerCase();
  const cpf = onlyDigits(str(f, "cpf"));
  const password = str(f, "password");
  const birth = str(f, "birthDate");
  if (name.split(/\s+/).length < 2) return { error: "Escreva o nome completo (nome e sobrenome)." };
  if (!team) return { error: "Escreva o nome da sua equipe." };
  if (!isValidCpf(cpf)) return { error: "CPF inválido. Confira os 11 números." };
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "E-mail inválido. Confira o endereço." };
  if (!birth || isNaN(Date.parse(birth))) return { error: "Informe a data de nascimento." };
  if (password.length < 8) return { error: "A senha precisa ter pelo menos 8 letras ou números." };
  if (password !== str(f, "confirm")) return { error: "As duas senhas não estão iguais. Digite de novo." };
  if (!f.get("lgpd")) return { error: "Marque a caixinha de autorização de uso dos dados (LGPD)." };
  const lastHour = await db.auditLog.count({ where: { action: "cadastro.professor", createdAt: { gte: new Date(Date.now() - 36e5) } } });
  if (lastHour >= 100) return { error: "Muitos cadastros ao mesmo tempo. Tente de novo daqui a pouco." };
  if (await db.user.findUnique({ where: { cpf } })) return { error: "Este CPF já tem cadastro. Use \"Entrar\" com seu CPF e senha, ou fale com a Federação." };
  if (await db.user.findUnique({ where: { email } })) return { error: "Este e-mail já tem cadastro. Use outro e-mail ou fale com a Federação." };
  let photoUrl: string | null, logoUrl: string | null;
  try {
    photoUrl = await uploadFile(f.get("photo"), "professores", ["image"]);
    logoUrl = await uploadFile(f.get("logo"), "equipes", ["image"]);
  } catch (e) {
    return { error: (e as Error).message };
  }
  if (!photoUrl) return { error: "Envie a sua foto." };
  const user = await db.user.create({
    data: {
      name, email, cpf, passwordHash: await hashPassword(password), role: "PROFESSOR", status: "PENDENTE",
      birthDate: new Date(birth + "T12:00:00"), phone: str(f, "phone") || null, city: str(f, "city") || null,
      graduationTitle: str(f, "graduationTitle") || null, cargo: str(f, "cargo") || null, photoUrl,
    },
  });
  await db.academy.create({ data: { name: team, city: str(f, "city") || "—", logoUrl, ownerId: user.id, status: "PENDENTE" } });
  await audit(user.id, "cadastro.professor", team);
  return { ok: true };
}

export async function contatoAction(_: unknown, f: FormData) {
  await db.contactMessage.create({ data: { name: str(f, "name"), email: str(f, "email"), subject: str(f, "subject"), message: str(f, "message") } });
  return { ok: true };
}

export async function registerEvent(f: FormData) {
  const u = await currentUser();
  if (!u) redirect("/login");
  const eventId = str(f, "eventId");
  const ev = await db.event.findUnique({ where: { id: eventId } });
  if (!ev || !ev.registrationOpen || ev.date < new Date()) redirect(`/agenda/${eventId}`);
  await db.eventRegistration.upsert({
    where: { eventId_userId: { eventId, userId: u.id } },
    create: { eventId, userId: u.id, category: str(f, "category") || null },
    update: {},
  });
  revalidatePath(`/agenda/${eventId}`);
  redirect(`/agenda/${eventId}?ok=1`);
}

export async function changePassword(_: unknown, f: FormData) {
  const u = await currentUser();
  if (!u) redirect("/login");
  const p = str(f, "password");
  if (p.length < 8) return { error: "A senha deve ter pelo menos 8 caracteres." };
  if (p !== str(f, "confirm")) return { error: "As senhas não conferem." };
  const forced = u.mustChangePassword;
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await hashPassword(p), mustChangePassword: false } });
  await audit(u.id, "senha.alterada");
  if (forced) redirect(homeFor(u.role));
  return { ok: true };
}
