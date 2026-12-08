"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import crypto from "crypto";
import { db } from "@/lib/db";
import { requireModule, hashPassword, audit } from "@/lib/auth";
import { MODULES } from "@/lib/permissions";
import { str, slugify } from "@/lib/format";
import { SETTINGS } from "@/lib/settings";
import { uploadFile } from "@/lib/upload";

const done = (p: string) => revalidatePath(p, "layout");

async function nextMemberNumber() {
  const last = await db.user.findFirst({ where: { memberNumber: { not: null } }, orderBy: { memberNumber: "desc" } });
  return (last?.memberNumber ?? 1000) + 1;
}

// ---------- Filiações ----------
export async function approveMember(f: FormData) {
  const me = await requireModule("filiacoes");
  const id = str(f, "id");
  const u = await db.user.findUniqueOrThrow({ where: { id } });
  await db.user.update({ where: { id }, data: { status: "ATIVO", memberNumber: u.memberNumber ?? (await nextMemberNumber()) } });
  const fee = Number(str(f, "fee") || 0);
  const year = String(new Date().getFullYear());
  if (fee > 0 && !(await db.payment.findFirst({ where: { userId: id, kind: "ANUIDADE", reference: year } })))
    await db.payment.create({ data: { userId: id, kind: "ANUIDADE", reference: year, amount: fee } });
  await db.academy.updateMany({ where: { ownerId: id, status: "PENDENTE" }, data: { status: "ATIVO" } });
  await audit(me.id, "filiacao.aprovada", u.email);
  done("/gestao");
}
export async function rejectMember(f: FormData) {
  const me = await requireModule("filiacoes");
  await db.user.update({ where: { id: str(f, "id") }, data: { status: "RECUSADO" } });
  await audit(me.id, "filiacao.recusada", str(f, "id"));
  done("/gestao");
}

// ---------- Filiados ----------
export async function updateMember(f: FormData) {
  const me = await requireModule("usuarios");
  const id = str(f, "id");
  const target = await db.user.findUniqueOrThrow({ where: { id } });
  if (!["ALUNO", "PROFESSOR"].includes(target.role)) return;
  await db.user.update({ where: { id }, data: { status: str(f, "status"), role: str(f, "role") === "PROFESSOR" ? "PROFESSOR" : "ALUNO", graduationId: str(f, "graduationId") || null, academyId: str(f, "academyId") || null } });
  await audit(me.id, "filiado.editado", target.email);
  done("/gestao");
}

// ---------- Academias ----------
export async function saveAcademy(f: FormData) {
  const me = await requireModule("academias");
  const id = str(f, "id");
  const logo = await uploadFile(f.get("logoFile"), "academias");
  const data = { name: str(f, "name"), city: str(f, "city"), address: str(f, "address") || null, instagram: str(f, "instagram") || null, logoUrl: logo ?? (str(f, "logoUrl") || null), status: str(f, "status") || "ATIVO", ownerId: str(f, "ownerId") || null };
  if (id) await db.academy.update({ where: { id }, data }); else await db.academy.create({ data });
  await audit(me.id, "academia.salva", data.name);
  done("/");
}

// ---------- Graduações ----------
export async function saveGraduation(f: FormData) {
  await requireModule("graduacoes");
  const id = str(f, "id");
  const data = { order: Number(str(f, "order")), name: str(f, "name"), color: str(f, "color"), color2: str(f, "color2") || null, color3: str(f, "color3") || null, minMonths: Number(str(f, "minMonths") || 0), curriculum: str(f, "curriculum") || null };
  if (id) await db.graduation.update({ where: { id }, data }); else await db.graduation.create({ data });
  done("/");
}
export async function decideExam(f: FormData) {
  const me = await requireModule("graduacoes");
  const r = await db.graduationRequest.findUniqueOrThrow({ where: { id: str(f, "id") } });
  const approve = str(f, "decision") === "APROVADO";
  await db.graduationRequest.update({ where: { id: r.id }, data: { status: approve ? "APROVADO" : "RECUSADO" } });
  if (approve) await db.user.update({ where: { id: r.studentId }, data: { graduationId: r.toGraduationId } });
  await audit(me.id, "graduacao." + (approve ? "aprovada" : "recusada"), r.studentId);
  done("/");
}

// ---------- Eventos ----------
export async function saveEvent(f: FormData) {
  const me = await requireModule("eventos");
  const id = str(f, "id");
  const img = await uploadFile(f.get("imageFile"), "eventos");
  // datetime-local vem sem fuso: interpreta como horário de Brasília
  const data = { title: str(f, "title"), type: str(f, "type"), date: new Date(str(f, "date") + ":00-03:00"), location: str(f, "location"), description: str(f, "description") || null, imageUrl: img ?? (str(f, "imageUrl") || null), fee: str(f, "fee") ? Number(str(f, "fee")) : null, registrationOpen: !!f.get("registrationOpen"), published: !!f.get("published") };
  if (id) await db.event.update({ where: { id }, data }); else await db.event.create({ data });
  await audit(me.id, "evento.salvo", data.title);
  done("/");
}
export async function setRegistration(f: FormData) {
  await requireModule("eventos");
  await db.eventRegistration.update({ where: { id: str(f, "id") }, data: { status: str(f, "status") } });
  done("/gestao/eventos");
}

// ---------- Resultados ----------
const POINTS: Record<number, number> = { 1: 10, 2: 6, 3: 3 };
export async function addResult(f: FormData) {
  const me = await requireModule("resultados");
  const position = Number(str(f, "position"));
  const userId = str(f, "userId") || null;
  const u = userId ? await db.user.findUnique({ where: { id: userId }, include: { academy: true } }) : null;
  await db.result.create({ data: { eventId: str(f, "eventId"), userId, athleteName: u?.name ?? str(f, "athleteName"), academyName: u?.academy?.name ?? (str(f, "academyName") || null), category: str(f, "category"), position, points: POINTS[position] ?? 1 } });
  await audit(me.id, "resultado.lancado", str(f, "eventId"));
  done("/");
}
export async function deleteResult(f: FormData) {
  await requireModule("resultados");
  await db.result.delete({ where: { id: str(f, "id") } });
  done("/");
}

// ---------- Notícias ----------
export async function saveNews(f: FormData) {
  const me = await requireModule("noticias");
  const id = str(f, "id");
  const title = str(f, "title");
  const img = await uploadFile(f.get("imageFile"), "noticias");
  const data = { title, excerpt: str(f, "excerpt"), body: str(f, "body"), category: str(f, "category") || "Notícia", imageUrl: img ?? (str(f, "imageUrl") || null), published: !!f.get("published") };
  if (id) await db.news.update({ where: { id }, data });
  else await db.news.create({ data: { ...data, slug: slugify(title) + "-" + Date.now().toString(36) } });
  await audit(me.id, "noticia.salva", title);
  done("/");
}
export async function deleteNews(f: FormData) {
  await requireModule("noticias");
  await db.news.delete({ where: { id: str(f, "id") } });
  done("/");
}

// ---------- Financeiro ----------
export async function setPayment(f: FormData) {
  const me = await requireModule("financeiro");
  const status = str(f, "status");
  await db.payment.update({ where: { id: str(f, "id") }, data: { status, paidAt: status === "PAGO" ? new Date() : null } });
  await audit(me.id, "pagamento." + status, str(f, "id"));
  done("/gestao/financeiro");
}
export async function generateAnnuities(f: FormData) {
  const me = await requireModule("financeiro");
  const year = str(f, "year"); const amount = Number(str(f, "amount"));
  const users = await db.user.findMany({ where: { status: "ATIVO", role: { in: ["ALUNO", "PROFESSOR"] }, payments: { none: { kind: "ANUIDADE", reference: year } } } });
  await db.payment.createMany({ data: users.map((u) => ({ userId: u.id, kind: "ANUIDADE", reference: year, amount })) });
  await audit(me.id, "anuidades.geradas", `${year}: ${users.length}`);
  done("/gestao/financeiro");
}

// ---------- Documentos ----------
export async function saveDocument(f: FormData) {
  await requireModule("documentos");
  const file = await uploadFile(f.get("file"), "documentos");
  await db.document.create({ data: { title: str(f, "title"), kind: str(f, "kind"), url: file ?? (str(f, "url") || null), body: str(f, "body") || null, restricted: !f.get("public") } });
  done("/");
}

// ---------- Mensagens ----------
export async function toggleMessage(f: FormData) {
  await requireModule("mensagens");
  const m = await db.contactMessage.findUniqueOrThrow({ where: { id: str(f, "id") } });
  await db.contactMessage.update({ where: { id: m.id }, data: { handled: !m.handled } });
  done("/gestao/mensagens");
}

// ---------- Equipe e permissões ----------
const ALLOWED = new Set(MODULES.map((m) => m.key));
export async function saveStaff(_: unknown, f: FormData) {
  const me = await requireModule("equipe");
  const id = str(f, "id");
  const perms = f.getAll("perm").map(String).filter((p) => ALLOWED.has(p as never));
  // Só o presidente (ADMIN) pode dar a permissão "equipe" a outra pessoa.
  if (me.role !== "ADMIN" && perms.includes("equipe")) return { error: "Só o presidente pode delegar a gestão da equipe." };
  const role = str(f, "role") === "DIRETORIA" ? "DIRETORIA" : "EQUIPE";
  const base = { name: str(f, "name"), cargo: str(f, "cargo") || null, role, permissions: perms.join(","), status: str(f, "status") || "ATIVO" };
  if (id) {
    const t = await db.user.findUniqueOrThrow({ where: { id } });
    if (t.role === "ADMIN") return { error: "A conta do presidente não pode ser editada aqui." };
    await db.user.update({ where: { id }, data: base });
    if (base.status !== "ATIVO") await db.session.deleteMany({ where: { userId: id } });
    await audit(me.id, "equipe.editada", t.email);
    done("/gestao/equipe");
    return { ok: true, msg: "Permissões atualizadas." };
  }
  const email = str(f, "email").toLowerCase();
  if (await db.user.findUnique({ where: { email } })) return { error: "Já existe uma conta com este e-mail." };
  const temp = crypto.randomBytes(5).toString("hex");
  await db.user.create({ data: { ...base, email, passwordHash: await hashPassword(temp), mustChangePassword: true } });
  await audit(me.id, "equipe.criada", email);
  done("/gestao/equipe");
  return { ok: true, msg: `Conta criada para ${email}. Senha provisória: ${temp}` };
}
export async function resetPassword(f: FormData) {
  const me = await requireModule("equipe");
  const t = await db.user.findUniqueOrThrow({ where: { id: str(f, "id") } });
  if (t.role === "ADMIN") return;
  const temp = crypto.randomBytes(5).toString("hex");
  await db.user.update({ where: { id: t.id }, data: { passwordHash: await hashPassword(temp), mustChangePassword: true } });
  await db.session.deleteMany({ where: { userId: t.id } });
  await audit(me.id, "equipe.senha_redefinida", t.email);
  redirect(`/gestao/equipe?senha=${encodeURIComponent(t.email + ": " + temp)}`);
}

// ---------- Configurações do site ----------
export async function saveSettings(_: unknown, f: FormData) {
  const me = await requireModule("site");
  try {
    for (const g of SETTINGS) for (const i of g.items) {
      let v = str(f, i.key);
      if ("image" in i && i.image) {
        const up = await uploadFile(f.get(i.key + "_file"), "site");
        if (up) v = up;
        if (f.get(i.key + "_remove")) v = "";
      }
      await db.siteSetting.upsert({ where: { key: i.key }, create: { key: i.key, value: v }, update: { value: v } });
    }
  } catch (e) { return { error: (e as Error).message }; }
  await audit(me.id, "site.configuracoes");
  done("/");
  return { ok: true };
}
