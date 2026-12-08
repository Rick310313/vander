import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/Forms";
import { currentUser, homeFor } from "@/lib/auth";
export const metadata = { title: "Área do Filiado" };
export default async function Login() {
  const u = await currentUser();
  if (u) redirect(homeFor(u.role));
  return (
    <main className="wrap">
      <div className="auth">
        <div className="eyebrow">Acesso seguro</div><h1 style={{ margin: "6px 0 18px" }}>Área do Filiado</h1>
        <LoginForm />
        <p className="muted small" style={{ marginTop: 16 }}>Professores entram com o <b>CPF</b> e a senha criada no cadastro. Alunos, diretoria e equipe usam o mesmo acesso.</p>
        <p className="muted small">Professor ainda sem cadastro? <Link className="textlink" style={{ margin: 0 }} href="/cadastro-professor">Faça seu cadastro</Link>. Aluno? <Link className="textlink" style={{ margin: 0 }} href="/filiacao">Solicite sua filiação</Link>.</p>
      </div>
    </main>
  );
}
