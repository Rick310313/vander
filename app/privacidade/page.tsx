import { getSettings } from "@/lib/settings";
export const metadata = { title: "Política de Privacidade" };
export const dynamic = "force-dynamic";
export default async function P() {
  const s = await getSettings();
  return (
    <main>
      <section className="page-head"><div className="wrap"><div className="eyebrow">LGPD</div><h1>Política de Privacidade</h1></div></section>
      <section className="section"><div className="wrap prose">
        <p>A Federação Fluminense de Muay Thai Esportivo (FFMTE){s.cnpj ? `, CNPJ ${s.cnpj},` : ""} trata dados pessoais de atletas, professores e responsáveis por academias de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).</p>
        <h2>Quais dados coletamos</h2>
        <p>Nome, CPF, data de nascimento, telefone, e-mail, cidade, academia, graduação, inscrições em eventos, resultados esportivos e situação da anuidade.</p>
        <h2>Para que usamos</h2>
        <p>Para analisar e manter a filiação, emitir e validar a carteirinha, registrar graduações, organizar competições e rankings, cobrar anuidades e taxas e enviar comunicados da Federação.</p>
        <h2>O que fica público</h2>
        <p>Resultados oficiais e ranking (nome do atleta e academia), lista de academias filiadas e a validação da carteirinha (nome, situação da filiação, graduação e academia). CPF, telefone, e-mail e data de nascimento nunca são publicados.</p>
        <h2>Quem tem acesso</h2>
        <p>Apenas pessoas autorizadas da Federação, cada uma limitada às funções que exerce, e o professor responsável pela academia do aluno. Os acessos ficam registrados.</p>
        <h2>Seus direitos</h2>
        <p>Você pode pedir acesso, correção ou exclusão dos seus dados, ou revogar o consentimento, pelo Fale Conosco{s.contato_email ? ` ou pelo e-mail ${s.contato_email}` : ""}. Dados necessários para obrigações legais ou histórico esportivo oficial podem ser mantidos pelo prazo exigido.</p>
        <h2>Menores de idade</h2>
        <p>A filiação de menores de 18 anos deve ser feita com o conhecimento e autorização do responsável legal.</p>
      </div></section>
    </main>
  );
}
