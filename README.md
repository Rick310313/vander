# FFMTE ONE — Portal da Federação Fluminense de Muay Thai Esportivo

Next.js 15 (App Router, server actions) + Prisma + PostgreSQL. Hospedagem recomendada: Vercel + Neon.
**Para publicar na Cloudflare, siga o [DEPLOY-CLOUDFLARE.md](DEPLOY-CLOUDFLARE.md).** (Na Vercel: [DEPLOY.md](DEPLOY.md).)

## Rodar localmente
```bash
npm install
cp .env.example .env          # ajuste DATABASE_URL para um Postgres local
npx prisma migrate deploy
npm run setup                 # graduações iniciais + conta do presidente (ADMIN_EMAIL/ADMIN_PASSWORD)
npm run dev                   # http://localhost:3000
```
Para testar com dados fictícios (APAGA o banco; só funciona com banco em localhost): `npm run seed:demo` (senha das contas demo: ffmte2026).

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
- Uploads: Cloudflare R2 (binding `UPLOADS`); na Vercel, Vercel Blob (`BLOB_READ_WRITE_TOKEN`); localmente, pasta `./uploads`.

## Pendências conhecidas
- Níveis de graduação são iniciais — ajustar pelo gradebook oficial.
- E-mails automáticos (aprovação, senha) e pagamento online ainda não estão integrados; hoje o pagamento é por instrução (Pix) e baixa manual no Financeiro.
- `public/img/hero.jpg` vem do mockup; pode ser trocada em Configurações do site.
