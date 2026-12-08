# Como colocar o site da FFMTE no ar

Custo inicial: **R$ 0** nos planos gratuitos da Vercel e da Neon (suficiente para começar). Só o domínio é pago (~R$ 40/ano no registro.br).

## 1. Código no GitHub
1. Crie um repositório **privado** no GitHub (ex.: `ffmte-site`).
2. Envie esta pasta para ele (ou peça ao Claude para enviar).

## 2. Banco de dados (Neon)
1. Crie uma conta em https://neon.tech e um projeto (região: São Paulo, se disponível).
2. Copie a *connection string* (começa com `postgresql://` e termina com `?sslmode=require`).

## 3. Hospedagem (Vercel)
1. Entre em https://vercel.com com a conta do GitHub → **Add New → Project** → importe o repositório.
2. Em **Environment Variables**, cadastre:

| Variável | Valor |
|---|---|
| `DATABASE_URL` | a connection string da Neon |
| `SITE_URL` | `https://www.ffmte.com.br` (ou o endereço da Vercel até ter o domínio) |
| `ADMIN_EMAIL` | e-mail do Vander |
| `ADMIN_NAME` | nome do Vander |
| `ADMIN_PASSWORD` | uma senha provisória (ele troca no 1º acesso) |

3. Clique em **Deploy**. O build cria as tabelas, as graduações iniciais e a conta do presidente.
4. Em **Storage → Create → Blob**, crie um Blob Store e conecte ao projeto (isso libera o envio de fotos, logos e PDFs). Faça **Redeploy**.

## 4. Domínio
1. Registre `ffmte.com.br` (ou outro) em https://registro.br.
2. Na Vercel: **Settings → Domains → Add** e siga as instruções de DNS mostradas.
3. Atualize `SITE_URL` para o domínio final e faça Redeploy.

## 5. Primeiro acesso do Vander
1. Abrir `/login`, entrar com `ADMIN_EMAIL` e a senha provisória → criar senha nova.
2. **Gestão → Configurações do site**: e-mail, telefone, WhatsApp, Instagram, CNPJ, foto e nome do presidente, textos, chave Pix da anuidade.
3. **Gestão → Graduações**: conferir os níveis com o gradebook oficial.
4. **Gestão → Academias**: cadastrar as academias filiadas com logo.
5. **Gestão → Equipe e permissões**: criar as contas dos funcionários e ajudantes.
6. Publicar a primeira notícia e os eventos do calendário.

## Atualizações
Cada alteração enviada ao GitHub publica o site sozinha. Mudanças no banco ficam em `prisma/migrations` e são aplicadas no deploy (`prisma migrate deploy`).

## Backup
A Neon guarda histórico automático (plano gratuito: 24 h). Para backups maiores, ative o plano pago ou exporte periodicamente com `pg_dump`.

## Cadastro de professores (link para o grupo)
- Link: `SITE_URL/cadastro-professor` (ex.: https://www.ffmte.com.br/cadastro-professor). Também aparece em **Gestão → Filiações** com botões "Copiar link" e "Enviar no WhatsApp".
- O professor preenche: nome completo, CPF (validado), nascimento, e-mail, WhatsApp (opcional), graduação, cargo, equipe, cidade, foto (obrigatória), logo da equipe (opcional) e cria uma senha.
- As fotos são diminuídas no próprio celular antes do envio (fotos grandes viram ~150–300 KB). Aceita JPG, PNG e WEBP. Precisa do Blob Store (passo 3.4).
- O cadastro fica em **Gestão → Filiações** para aprovar. Depois de aprovado, o professor entra em **Área do Filiado** com **CPF + senha** e vê os dados, a foto e a logo.
