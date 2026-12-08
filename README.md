# FFMTE ONE — Portal da Federação Fluminense de Muay Thai Esportivo

Next.js 15 (App Router, server actions) + Prisma, rodando na **Cloudflare**: Workers (site), **D1** (banco de dados) e R2 (fotos, logos e PDFs).
**Para publicar, siga o [DEPLOY-CLOUDFLARE.md](DEPLOY-CLOUDFLARE.md).**

## Rodar no computador
```bash
npm install
cp .env.example .dev.vars              # ADMIN_EMAIL / ADMIN_PASSWORD da conta do presidente
npm run cf:preview                     # banco D1 local + simulador da Cloudflare em http://localhost:8787
```
Sem o simulador também funciona: `DATABASE_URL="file:./dev.db"` no `.env`, `npm run db:local` e `npm run dev`.
Dados fictícios para teste (APAGA o banco local): `npm run seed:demo` (senha das contas demo: ffmte2026).

A instalação inicial (níveis de graduação e conta do presidente a partir de `ADMIN_EMAIL`/`ADMIN_PASSWORD`)
é feita sozinha no primeiro acesso ao site (`lib/setup.ts`).

## Mudanças no banco
O banco é descrito em `prisma/schema.prisma`. Depois de mudar o schema, gere um novo arquivo em `migrations/`
(numerado na sequência) com:
```bash
npx prisma migrate diff --from-local-d1 --to-schema-datamodel prisma/schema.prisma --script > migrations/000N_descricao.sql
```
As migrações são aplicadas no D1 a cada deploy (`wrangler d1 migrations apply ffmte-db --remote`).

## Estrutura
- **Site público**: início, A Federação, notícias, agenda com inscrição, resultados + ranking, graduações,
  academias filiadas, filiação online (LGPD), fale conosco, validação de carteirinha (`/validar`), política de privacidade.
- **Área do Aluno** (`/aluno`), **Área do Professor** (`/professor`), **Área da Gestão** (`/gestao`).
- Textos, contatos, redes sociais e imagens do site são editados em **Gestão → Configurações do site** (sem mexer no código).

## Permissões e segurança
- `ADMIN` (presidente) vê tudo. Contas `EQUIPE` e `DIRETORIA` só veem os módulos liberados em Gestão → Equipe e permissões.
  Só o presidente pode delegar a gestão da equipe. Toda ação no servidor confere a permissão.
- Senhas com bcrypt; sessões em cookie httpOnly; bloqueio após 8 tentativas de login erradas em 15 min;
  senhas provisórias exigem troca no primeiro acesso; cabeçalhos de segurança; log de atividades.
- Uploads: Cloudflare R2 (binding `UPLOADS`); fora da Cloudflare, pasta `./uploads`.

## Pendências conhecidas
- Níveis de graduação são iniciais — ajustar pelo gradebook oficial.
- E-mails automáticos (aprovação, senha) e pagamento online ainda não estão integrados; hoje o pagamento é por instrução (Pix) e baixa manual no Financeiro.
- `public/img/hero.jpg` vem do mockup; pode ser trocada em Configurações do site.
