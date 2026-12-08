import Link from "next/link";
import { CadastroProfessorForm } from "@/components/CadastroProfessorForm";
export const metadata = { title: "Cadastro de Professores", description: "Cadastro oficial de professores e responsáveis por equipe da FFMTE." };
export default function CadastroProfessor() {
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">Cadastro de profissionais</div><h1>Cadastro de Professores</h1><p className="sub">Preencha uma vez só. Depois da aprovação da Federação, você entra na Área do Filiado com o <b>seu CPF</b> e a <b>senha</b> criada aqui, e vê seus dados, sua foto e a logo da sua equipe.</p></div></section>
      <section className="section"><div className="wrap grid g21" style={{ alignItems: "start" }}>
        <div className="card"><CadastroProfessorForm /></div>
        <div>
          <div className="card"><h3>Leva uns 5 minutos</h3><p>Tenha em mãos:<br />• seu CPF<br />• uma foto sua<br />• a logo da equipe (se tiver)</p></div>
          <div className="card" style={{ marginTop: 16 }}><h3>Dúvidas com a foto?</h3><p>Toque no quadro, escolha a foto na galeria e espere aparecer <b>“Imagem pronta ✔”</b>. Se não funcionar, tire um print da foto e envie o print.</p></div>
          <div className="card" style={{ marginTop: 16 }}><h3>Já tem cadastro?</h3><p><Link className="textlink" href="/login">Entrar com CPF e senha →</Link></p></div>
        </div>
      </div></section>
    </main>
  );
}
