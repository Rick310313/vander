// Roda antes do "npx wrangler deploy" padrão da Cloudflare (Workers Builds).
// Lá a variável WORKERS_CI existe: aplica as migrações no D1 e monta o site.
// No computador não faz nada (npm run deploy / cf:preview já montam o site).
import { execSync } from "node:child_process";
if (process.env.WORKERS_CI) {
  const run = (c) => execSync(c, { stdio: "inherit" });
  run("npx wrangler d1 migrations apply ffmte-db --remote");
  run("npx opennextjs-cloudflare build");
}
