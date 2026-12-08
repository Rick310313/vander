import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { PasswordForm } from "@/components/Forms";
export const metadata = { title: "Criar nova senha" };
export const dynamic = "force-dynamic";
export default async function P() {
  const u = await currentUser();
  if (!u) redirect("/login");
  return (
    <main className="wrap"><div className="auth">
      <div className="eyebrow">Primeiro acesso</div><h1 style={{ margin: "6px 0 10px" }}>Crie sua senha</h1>
      <p className="muted small" style={{ marginBottom: 16 }}>Olá, {u.name.split(" ")[0]}! Por segurança, troque a senha provisória por uma senha só sua (mínimo 8 caracteres).</p>
      <PasswordForm />
    </div></main>
  );
}
