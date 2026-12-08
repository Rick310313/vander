import { getCloudflareContext } from "@opennextjs/cloudflare";
import { MIGRATIONS } from "./migrations";

type D1 = { prepare(q: string): { bind(...v: unknown[]): unknown; all(): Promise<{ results: Record<string, unknown>[] }> }; batch(s: unknown[]): Promise<unknown> };

// Aplica no D1 as migrações de /migrations que ainda não rodaram (mesma tabela que o wrangler usa).
// Assim o banco fica pronto no primeiro acesso, sem comando extra no deploy.
let pending: Promise<void> | null = null;

// Roda uma vez por servidor; as consultas esperam terminar (ver lib/db.ts).
export function migrateD1(): Promise<void> {
  pending ??= run().catch((e) => { pending = null; throw e; });
  return pending;
}

async function run() {
  let d1: D1 | undefined;
  try { d1 = (getCloudflareContext().env as Record<string, unknown>).DB as D1; } catch { return; }
  if (!d1) return;
  await d1.prepare(`CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)`).all();
  const done = new Set((await d1.prepare("SELECT name FROM d1_migrations").all()).results.map((r) => String(r.name)));
  for (const m of MIGRATIONS) {
    if (done.has(m.name)) continue;
    // Banco que já tinha as tabelas (migração aplicada pelo console): só registra.
    const exists = m.name.startsWith("0001") && (await d1.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='User'`).all()).results.length > 0;
    const stmts = exists ? [] : m.statements.map((s) => d1!.prepare(s));
    stmts.push(d1.prepare("INSERT OR IGNORE INTO d1_migrations (name) VALUES (?)").bind(m.name) as never);
    await d1.batch(stmts);
  }
}
