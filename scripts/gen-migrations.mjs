// Copia os arquivos de /migrations para lib/migrations.ts, para o site aplicar no D1 sozinho.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
const files = readdirSync("migrations").filter((f) => f.endsWith(".sql")).sort();
const list = files.map((name) => {
  const sql = readFileSync(`migrations/${name}`, "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  const statements = sql.split(";").map((s) => s.trim()).filter(Boolean);
  return { name, statements };
});
writeFileSync("lib/migrations.ts", `// Gerado por scripts/gen-migrations.mjs a partir de /migrations. Não edite à mão.\nexport const MIGRATIONS: { name: string; statements: string[] }[] = ${JSON.stringify(list, null, 1)};\n`);
console.log(`lib/migrations.ts: ${files.length} migração(ões)`);
