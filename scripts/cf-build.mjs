// Monta o site durante a instalação (npm ci) na Cloudflare (Workers Builds, onde existe WORKERS_CI).
// Assim o "npx wrangler deploy" padrão já encontra o site pronto e só publica.
// No computador não faz nada (npm run deploy / cf:preview já montam o site).
import { execSync } from "node:child_process";
if (process.env.WORKERS_CI && !process.env.OPEN_NEXT_DEPLOY) {
  execSync("node scripts/gen-migrations.mjs", { stdio: "inherit" });
  execSync("npx opennextjs-cloudflare build", { stdio: "inherit" });
}
