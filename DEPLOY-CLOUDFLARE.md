# Como colocar o site da FFMTE na Cloudflare

O site roda no **Cloudflare Workers**, as fotos/logos/PDFs ficam no **Cloudflare R2** e o banco de dados continua na **Neon** (a Cloudflare não tem banco PostgreSQL próprio).

## Quanto custa
| Item | Custo |
|---|---|
| Cloudflare Workers **Paid** | US$ 5/mês (~R$ 30) |
| Cloudflare R2 (fotos e logos) | grátis até 10 GB |
| Neon (banco de dados) | grátis no começo |
| Domínio `.com.br` (registro.br) | ~R$ 40/ano |

Por que o plano pago de US$ 5: no plano grátis cada acesso pode usar só 10 milissegundos de processamento, e a conferência de senha segura do login usa mais que isso. Com o plano grátis o login falharia.

## 1. Código no GitHub
Crie um repositório **privado** (ex.: `ffmte-site`) e envie esta pasta para ele.

## 2. Banco de dados (Neon)
1. Crie uma conta em https://neon.tech e um projeto (região mais perto do Brasil disponível).
2. Copie a *connection string* (começa com `postgresql://` e termina com `?sslmode=require`).

## 3. Cloudflare
1. Crie a conta em https://dash.cloudflare.com e assine **Workers Paid** (Workers & Pages → Plans).
2. **R2 → Create bucket** com o nome exato `ffmte-uploads`.
3. **Workers & Pages → Create → Import a repository** → escolha o repositório do GitHub.
   - **Build command:** `npx prisma migrate deploy && node prisma/setup.mjs && npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
   - Em **Build variables**, cadastre `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD` (o build cria as tabelas e a conta do presidente).
4. Depois do primeiro deploy, no Worker `ffmte-site` → **Settings → Variables and Secrets**, cadastre (marque como *Secret* os que têm senha):

| Variável | Valor |
|---|---|
| `DATABASE_URL` | a connection string da Neon (Secret) |
| `SITE_URL` | `https://www.ffmte.com.br` (ou o endereço `.workers.dev` até ter o domínio) |
| `ADMIN_EMAIL` | e-mail do Vander |
| `ADMIN_NAME` | nome do Vander |
| `ADMIN_PASSWORD` | senha provisória (Secret; ele troca no 1º acesso) |

5. Clique em **Deploy** de novo. O site aparece em `https://ffmte-site.<sua-conta>.workers.dev`.

## 4. Domínio
1. Registre `ffmte.com.br` em https://registro.br.
2. Na Cloudflare: **Add a site** → `ffmte.com.br` → plano Free. Ela mostra dois *nameservers*.
3. No registro.br, troque os servidores DNS do domínio por esses dois (pode levar algumas horas).
4. No Worker `ffmte-site` → **Settings → Domains & Routes → Add → Custom domain** → `www.ffmte.com.br` (e `ffmte.com.br`).
5. Atualize `SITE_URL` para o domínio final e faça Deploy.

## 5. Primeiro acesso do Vander
Igual ao DEPLOY.md: entrar em `/login` com `ADMIN_EMAIL` e a senha provisória, trocar a senha, preencher Configurações do site, Graduações e Academias.

## Atualizações
Cada alteração enviada ao GitHub publica o site sozinha (o build também aplica as mudanças do banco).

## Testar no computador antes de publicar (opcional)
```bash
npm install
cp .env.example .dev.vars   # ajuste DATABASE_URL
npm run cf:preview          # abre em http://localhost:8787 já no "simulador" da Cloudflare
```
Ou publicar direto do computador: `npx wrangler login` e depois `npm run deploy`.
