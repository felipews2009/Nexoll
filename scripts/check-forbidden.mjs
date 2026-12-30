// Falha se algum termo da plataforma de origem aparecer no projeto.
// Os termos são montados em partes para este arquivo não acusar a si mesmo.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const terms = [
  ["lov", "able"],
  ["l5", "e"],
  ["gpt", "engineer"],
].map((parts) => parts.join(""));
const pattern = new RegExp(terms.join("|"), "i");
const skipped = new Set([
  "node_modules",
  ".git",
  "dist",
  ".wrangler",
  ".cloudflare",
  "previa",
  ".tanstack",
  "test-results",
  "playwright-report",
]);

function* files(directory) {
  for (const name of readdirSync(directory)) {
    if (skipped.has(name)) continue;
    const path = join(directory, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else yield path;
  }
}

const hits = [];
for (const path of files(root)) {
  readFileSync(path, "utf8")
    .split("\n")
    .forEach((line, index) => {
      // Hashes de integridade do lockfile são aleatórios e podem conter qualquer sequência.
      if (line.trimStart().startsWith('"integrity"')) return;
      if (pattern.test(line)) hits.push(`${relative(root, path)}:${index + 1}`);
    });
}

if (hits.length > 0) {
  console.error(`Termos proibidos encontrados:\n${hits.join("\n")}`);
  process.exit(1);
}
console.log("Nenhum termo proibido encontrado.");
