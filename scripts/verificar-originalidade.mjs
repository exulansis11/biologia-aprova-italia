import { fileURLToPath } from "node:url";
import { basename, resolve } from "node:path";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const sources = [
  ["referencia/provas", /\.txt$|^simulado-12-temas\.md$/],
  ["referencia/aprova-italia", /^aula-.*\.txt$/],
  ["referencia/organelles", /(?:\.txt$|^transcricao-slides\.md$)/],
];

const words = (text) =>
  text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu) ?? [];
function* sequences(text) {
  const tokens = words(text);
  for (let i = 0; i + 8 <= tokens.length; i++)
    yield tokens.slice(i, i + 8).join(" ");
}
function* strings(value) {
  if (typeof value === "string") yield value;
  else if (Array.isArray(value)) for (const item of value) yield* strings(item);
  else if (value && typeof value === "object")
    // títulos de módulos e lições repetem os da plataforma, para o aluno se achar
    for (const [key, item] of Object.entries(value))
      if (key !== "titulo" && key !== "titulo_it") yield* strings(item);
}

export function verificarOriginalidade(
  artifacts,
  { log = console.log, error = console.error } = {},
) {
  const files = sources.flatMap(([folder, pattern]) =>
    existsSync(folder)
      ? readdirSync(folder)
          .filter((file) => pattern.test(file))
          .map((file) => join(folder, file))
      : [],
  );
  if (!files.length) {
    log("Originalidade: nenhuma referência local disponível.");
    return 0;
  }
  const index = new Map();
  for (const file of files) {
    for (const sequence of new Set(sequences(readFileSync(file, "utf8")))) {
      const matches = index.get(sequence) ?? [];
      matches.push(file);
      index.set(sequence, matches);
    }
  }
  let hits = 0;
  for (const file of artifacts) {
    const text = readFileSync(file, "utf8");
    const fields = file.endsWith(".svg")
      ? [text.replace(/<[^>]*>/g, " ")]
      : basename(file) === "oficiais.json"
        ? // O italiano das provas públicas é citação literal. As resoluções,
          // os comentários e as traduções continuam sujeitos à comparação.
          strings(
            JSON.parse(text).map(
              ({ q_it, opts_it, acc_it, ...proprios }) => proprios,
            ),
          )
        : file.endsWith(".md")
          ? [text]
          : strings(JSON.parse(text));
    const seen = new Set();
    for (const field of fields) {
      for (const sequence of sequences(field)) {
        if (!index.has(sequence) || seen.has(sequence)) continue;
        seen.add(sequence);
        error(`${file} × ${index.get(sequence).join(", ")}: ${sequence}`);
        hits++;
      }
    }
  }
  if (!hits)
    log(
      `Originalidade: nenhuma sequência de oito palavras em comum com as ${files.length} referências.`,
    );
  return hits;
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const folders = [
    "src/data/curso",
    "src/data/questoes",
    "src/three/cenas",
    "src/diagramas",
  ];
  const artifacts = folders.flatMap((folder) =>
    existsSync(folder)
      ? readdirSync(folder, { recursive: true })
          .filter((name) => /\.(json|svg)$/.test(name))
          .map((name) => join(folder, name))
      : [],
  );
  artifacts.push("roteiro/arvore-aulas.md");
  if (verificarOriginalidade(artifacts)) process.exitCode = 1;
}
