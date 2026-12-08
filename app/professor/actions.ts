"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireRole, hashPassword, audit } from "@/lib/auth";
import { str } from "@/lib/format";
import crypto from "crypto";
import { isValidCpf, onlyDigits } from "@/lib/cpf";
import { uploadFile } from "@/lib/upload";

async function myAcademy(userId: string) {
  return db.academy.findFirst({ where: { ownerId: userId } });
}

export async function addStudent(_: unknown, f: FormData) {
  const u = await requireRole("PROFESSOR");
  const ac = await myAcademy(u.id);
  if (!ac) return { error: "Cadastre sua academia primeiro." };
  const email = str(f, "email").toLowerCase();
  if (await db.user.findUnique({ where: { email } })) return { error: "Já existe um cadastro com este e-mail." };
  const cpf = onlyDigits(str(f, "cpf")) || null;
  if (cpf && !isValidCpf(cpf)) return { error: "CPF inválido. Confira os números." };
  if (cpf && (await db.user.findUnique({ where: { cpf } }))) return { error: "Já existe um cadastro com este CPF." };
  const temp = crypto.randomBytes(5).toString("hex");
  await db.user.create({ data: { name: str(f, "name"), email, cpf, phone: str(f, "phone") || null, birthDate: str(f, "birthDate") ? new Date(str(f, "birthDate")) : null, city: ac.city, role: "ALUNO", status: "PENDENTE", mustChangePassword: true, academyId: ac.id, graduationId: str(f, "graduationId") || null, passwordHash: await hashPassword(temp) } });
  await audit(u.id, "professor.aluno_cadastrado", email);
  revalidatePath("/professor");
  return { ok: true, msg: `Aluno enviado para aprovação da Federação. Senha provisória: ${temp} (entregue ao aluno; ele poderá trocá-la ao entrar).` };
}

export async function requestExam(f: FormData) {
  const u = await requireRole("PROFESSOR");
  const ac = await myAcademy(u.id);
  const student = await db.user.findUnique({ where: { id: str(f, "studentId") } });
  if (!ac || !student || student.academyId !== ac.id) return;
  const next = await db.graduation.findFirst({ where: { order: { gt: student.graduationId ? (await db.graduation.findUnique({ where: { id: student.graduationId } }))!.order : 0 } }, orderBy: { order: "asc" } });
  if (!next) return;
  const exists = await db.graduationRequest.findFirst({ where: { studentId: student.id, status: "PENDENTE" } });
  if (!exists) await db.graduationRequest.create({ data: { studentId: student.id, professorId: u.id, toGraduationId: next.id, examDate: str(f, "examDate") ? new Date(str(f, "examDate")) : null, notes: str(f, "notes") || null } });
  revalidatePath("/professor");
}

export async function updateAcademy(f: FormData) {
  const u = await requireRole("PROFESSOR");
  const ac = await myAcademy(u.id);
  const data = { name: str(f, "name"), city: str(f, "city"), address: str(f, "address") || null, instagram: str(f, "instagram") || null };
  if (ac) await db.academy.update({ where: { id: ac.id }, data });
  else await db.academy.create({ data: { ...data, ownerId: u.id, status: "PENDENTE" } });
  revalidatePath("/professor");
}

// Professor troca a própria foto e/ou a logo da equipe.
export async function updateMyImages(_: unknown, f: FormData) {
  const u = await requireRole("PROFESSOR");
  try {
    const photoUrl = await uploadFile(f.get("photo"), "professores", ["image"]);
    const logoUrl = await uploadFile(f.get("logo"), "equipes", ["image"]);
    if (!photoUrl && !logoUrl) return { error: "Escolha uma foto ou uma logo antes de salvar." };
    if (photoUrl) await db.user.update({ where: { id: u.id }, data: { photoUrl } });
    if (logoUrl) {
      const ac = await myAcademy(u.id);
      if (ac) await db.academy.update({ where: { id: ac.id }, data: { logoUrl } });
    }
    await audit(u.id, "professor.imagens");
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/professor", "layout");
  return { ok: true };
}
