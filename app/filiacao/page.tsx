import { db } from "@/lib/db";
import { FiliacaoForm } from "@/components/Forms";
export const metadata = { title: "Filiação" };
export const dynamic = "force-dynamic";
export default async function Filiacao() {
  const academies = await db.academy.findMany({ where: { status: "ATIVO" }, orderBy: { name: "asc" }, select: { id: true, name: true, city: true } });
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Faça parte da FFMTE</div><h1>Solicitar filiação</h1><p className="sub">Preencha o cadastro. Após a aprovação da Federação você recebe acesso à Área do Filiado, carteirinha digital e inscrições em eventos e graduações.</p></div></section>
      <section className="section"><div className="wrap grid g2" style={{ alignItems: "start" }}>
        <div className="card"><FiliacaoForm academies={academies} /></div>
        <div>
          <div className="card"><h3>Como funciona</h3><p>1. Você envia a solicitação.<br />2. A Federação confere os dados (e, para alunos, confirma com o professor da academia).<br />3. Após aprovação, a anuidade é gerada e o acesso é liberado.</p></div>
          <div className="card" style={{ marginTop: 16 }}><h3>É professor?</h3><p>Use o cadastro de professores, com foto e logo da equipe: <a className="textlink" style={{ margin: 0 }} href="/cadastro-professor">Cadastro de Professores →</a></p></div>
          <div className="card" style={{ marginTop: 16 }}><h3>Academias</h3><p>Professores podem cadastrar a academia junto com a própria filiação. A academia aparece na lista pública depois de aprovada.</p></div>
        </div>
      </div></section>
    </main>
  );
}
