# Como colocar o site da FFMTE na Cloudflare

Tudo fica na Cloudflare: o site roda no **Workers**, o banco de dados é o **D1** e as fotos, logos e PDFs ficam no **R2**.

## Quanto custa
| Item | Custo |
|---|---|
| Cloudflare Workers **Paid** | US$ 5/mês (~R$ 30) |
| D1 (banco de dados) | incluído no plano (5 GB) |
| R2 (fotos e logos) | grátis até 10 GB |
| Domínio `.com.br` (registro.br) | ~R$ 40/ano |

Por que o plano pago: no plano grátis cada acesso pode usar só 10 milissegundos de processamento, e a conferência segura da senha no login usa mais que isso.

## 1. Preparar a Cloudflare (uma vez só)
1. **Workers & Pages → Plans**: assine o **Workers Paid**.
2. **Storage & Databases → D1 → Create database**, nome `ffmte-db`. Copie o **Database ID** e coloque em `wrangler.jsonc`, no lugar de `COLE_AQUI_O_DATABASE_ID`.
3. **R2 → Create bucket**, nome `ffmte-uploads`.

## 2. Ligar o GitHub
**Workers & Pages → Create → Import a repository** → escolha o repositório (`vander`).
- **Project name:** `ffmte-site`
- **Build command:** `npx opennextjs-cloudflare build`
- **Deploy command:** `npx wrangler d1 migrations apply ffmte-db --remote && npx opennextjs-cloudflare deploy`

Clique em **Deploy**. O deploy cria as tabelas no D1.

## 3. Variáveis do site
No Worker `ffmte-site` → **Settings → Variables and Secrets → Add**:

| Variável | Tipo | Valor |
|---|---|---|
| `SITE_URL` | Text | `https://ffmte-site.<sua-conta>.workers.dev` (depois, o domínio) |
| `ADMIN_EMAIL` | Text | e-mail do Vander |
| `ADMIN_NAME` | Text | nome do Vander |
| `ADMIN_PASSWORD` | **Secret** | senha provisória (ele troca no 1º acesso) |

Salve (**Deploy**). No primeiro acesso ao site ele cria sozinho os níveis de graduação e a conta do presidente.

## 4. Primeiro acesso do Vander
Entrar em `/login` com `ADMIN_EMAIL` e a senha provisória, criar a senha nova e preencher **Configurações do site**, **Graduações** e **Academias**.

## 5. Domínio
1. Registre `ffmte.com.br` no https://registro.br.
2. Na Cloudflare: **Add a site** → `ffmte.com.br` → plano Free. Troque no registro.br os servidores DNS pelos dois que a Cloudflare mostrar.
3. No Worker `ffmte-site` → **Settings → Domains & Routes → Add → Custom domain** → `www.ffmte.com.br` (e `ffmte.com.br`).
4. Atualize `SITE_URL` para o domínio final.

## Atualizações
Cada alteração enviada ao GitHub publica o site sozinha, e as mudanças do banco (pasta `migrations/`) são aplicadas no deploy.

## Se o deploy falhar no passo das tabelas
Se aparecer erro de permissão no `d1 migrations apply`, crie as tabelas pelo painel: **D1 → ffmte-db → Console**, cole o conteúdo de `migrations/0001_inicial.sql` e clique em **Execute**. Depois troque o Deploy command para só `npx opennextjs-cloudflare deploy`.

## Backup
O D1 guarda o histórico dos últimos 30 dias (**Time Travel**) e permite voltar o banco a qualquer momento desse período.
