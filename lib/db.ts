import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { migrateD1 } from "./migrate";

// Na Cloudflare o banco é o D1 (binding "DB" em wrangler.jsonc), usado pelo adaptador PrismaD1.
// Cada requisição usa o seu próprio cliente, porque o Worker não reaproveita objetos de outra requisição.
// No computador (npm run dev / next start) usa o arquivo SQLite de DATABASE_URL.
const g = globalThis as unknown as { prisma?: PrismaClient };
const perRequest = new WeakMap<object, PrismaClient>();

function cf(): { ctx: object; d1: unknown } | null {
  try {
    const c = getCloudflareContext();
    const d1 = (c.env as Record<string, unknown>).DB;
    return d1 ? { ctx: c.ctx as object, d1 } : null;
  } catch {
    return null;
  }
}

function client(): PrismaClient {
  const c = cf();
  if (c) {
    let p = perRequest.get(c.ctx);
    if (!p) {
      // Toda consulta espera o banco estar com as tabelas criadas (só demora no primeiro acesso).
      p = new PrismaClient({ adapter: new PrismaD1(c.d1 as never) }).$extends({
        query: { async $allOperations({ args, query }) { await migrateD1(); return query(args); } },
      }) as unknown as PrismaClient;
      perRequest.set(c.ctx, p);
    }
    return p;
  }
  return (g.prisma ??= new PrismaClient());
}

export const db = new Proxy({} as PrismaClient, {
  get(_, prop) {
    const c = client();
    const v = Reflect.get(c, prop, c);
    return typeof v === "function" ? v.bind(c) : v;
  },
});
