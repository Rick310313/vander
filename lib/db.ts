import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Na Cloudflare (Workers) cada requisição precisa da sua própria conexão com o banco:
// o Worker não deixa reaproveitar uma conexão aberta por outra requisição.
// Fora da Cloudflare (npm run dev / next start) usa um cliente só, como antes.
const g = globalThis as unknown as { prisma?: PrismaClient };
const perRequest = new WeakMap<object, PrismaClient>();

function make() {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
}

function client(): PrismaClient {
  let ctx: object | undefined;
  try { ctx = getCloudflareContext().ctx as object; } catch { ctx = undefined; }
  if (ctx && process.env.NODE_ENV === "production") {
    let c = perRequest.get(ctx);
    if (!c) { c = make(); perRequest.set(ctx, c); }
    return c;
  }
  return (g.prisma ??= make());
}

export const db = new Proxy({} as PrismaClient, {
  get(_, prop) {
    const c = client();
    const v = Reflect.get(c, prop, c);
    return typeof v === "function" ? v.bind(c) : v;
  },
});
