import { existsSync, readFileSync } from "node:fs";
import { verificarOriginalidade } from "./verificar-originalidade.mjs";

// Lições existentes: cobertura da versão anterior, conforme os planos de origem.
// Novas lições: seções principais dos guias, sem contar o resumo ou a aula 10
// duplicada. O número é um mínimo estrutural. A cobertura e a ordem são editoriais.
const retaFinal = new Set([
  "l-genoma-cromatina",
  "l-replicazione-riparazione",
  "l-trascrizione-maturazione",
  "l-traduzione-destino",
  "l-genetica",
  "l-ciclo-morte",
  "l-procarioti-virus-segnali",
]);
const minSections = {
  ...Object.fromEntries([...retaFinal].map((id) => [id, 4])),
  "l-citoscheletro": 5,
  "l-golgi": 3,
  "l-lipidi": 13,
  "l-lisosomi-perossisomi": 3,
  "l-mitocondri-struttura": 4,
  "l-mitocondri": 12,
  "l-mosaico": 7,
  "l-nucleo": 13,
  "l-nucleo-involucro": 3,
  "l-perossisomi": 12,
  "l-plastidi": 4,
  "l-re-ribosomi": 4,
  "l-diffusione": 6, // Aula 19
  "l-trasportatori": 8, // Aula 18
  "l-potenziali": 12, // Aulas 16 e 17: 2 + 10
  "l-compartimenti": 4, // Aula 15
  "l-folding": 9, // Aula 11
  "l-traffico-golgi": 8, // Aula 8
  "l-esocitosi": 11, // Aula 9
};

const read = (file) => JSON.parse(readFileSync(file, "utf8"));
const nonempty = (value) =>
  typeof value === "string" && value.trim().length > 0;
const list = (value) => (Array.isArray(value) ? value : []);
const textList = (value) =>
  Array.isArray(value) && value.length > 0 && value.every(nonempty);
const validId = (value) =>
  typeof value === "string" && /^[a-z0-9][a-z0-9_-]*$/i.test(value);
const between = (value, min, max) => value >= min && value <= max;
const isSection = (value, sections) =>
  Number.isInteger(value) && value >= 0 && value < sections.length;
const blockKinds = [
  "texto",
  "complemento",
  "prova",
  "lista",
  "tabela",
  "formula",
  "figura",
  "diagrama",
  "modelo",
];

function validate(id) {
  if (!validId(id) || !Object.hasOwn(minSections, id))
    throw new Error(
      "Uso: node scripts/validar-licao.mjs <id de lição com fonte mapeada>.",
    );
  const file = `src/data/curso/licoes/${id}.json`;
  const guide = read(file);
  const priority = retaFinal.has(id);
  const errors = [];
  const artifacts = new Set([file]);
  const check = (condition, message) => {
    if (!condition) errors.push(message);
  };
  const sections = list(guide.secoes);
  const questions = list(guide.quiz);
  const vocab = list(guide.vocabulario);
  const cards = list(guide.flashcards);
  const requests = list(guide.img_pedidos);
  const scenes = new Map();

  check(
    guide.id === id && guide.versao === 2,
    "Informe o id do arquivo e versao: 2.",
  );
  check(
    nonempty(guide.abertura) && textList(guide.resumo),
    "Preencha a abertura e o resumo.",
  );
  check(
    sections.length >= minSections[id] && (!priority || sections.length <= 6),
    `Esperadas pelo menos ${minSections[id]} seções.`,
  );
  check(Array.isArray(guide.img_pedidos), "Informe img_pedidos como lista.");
  check(
    (priority ? vocab.length >= 25 : between(vocab.length, 15, 25)) &&
      vocab.every((entry) => textList(entry) && between(entry.length, 2, 3)),
    `Vocabulário: inclua ${priority ? "ao menos 25" : "15–25"} entradas com italiano, português e nota opcional.`,
  );
  check(
    cards.length >= (priority ? 15 : 12) &&
      cards.every(
        (card) =>
          nonempty(card?.frente) &&
          nonempty(card?.verso) &&
          ((!priority && card.it === undefined) || nonempty(card.it)),
      ),
    `Flashcards: inclua pelo menos ${priority ? "15 com termo italiano" : "12"} com frente e verso.`,
  );
  check(
    questions.length >= (priority ? 24 : 20),
    `Inclua pelo menos ${priority ? 24 : 20} questões.`,
  );
  if (priority) {
    check(
      sections.some((section) =>
        list(section.blocos).some((block) => block.tabela),
      ),
      "Inclua uma tabela.",
    );
    for (const [tipo, total] of [
      ["mc", 12],
      ["cp", 10],
    ]) {
      check(
        questions.filter((q) => q?.tipo === tipo).length >= total,
        `Inclua ao menos ${total} questões do tipo ${tipo}.`,
      );
    }
  }
  check(
    new Set(questions.map((q) => q?.id)).size === questions.length,
    "Há IDs de questão repetidos.",
  );
  check(
    new Set(requests.map((request) => request?.id)).size === requests.length,
    "Há IDs de imagem repetidos.",
  );

  for (const request of requests) {
    check(
      validId(request?.id) &&
        /^File:.+/.test(request.titulo) &&
        nonempty(request.busca) &&
        nonempty(request.legenda) &&
        nonempty(request.alt) &&
        isSection(request.secao, sections),
      `Pedido de imagem inválido: ${request?.id ?? "sem ID"}.`,
    );
  }

  for (const [index, section] of sections.entries()) {
    const label = `Seção ${index + 1}`;
    const blocks = list(section?.blocos);
    check(
      nonempty(section?.titulo) && nonempty(section?.titulo_it),
      `${label}: preencha os dois títulos.`,
    );
    check(
      blocks.filter((b) => nonempty(b?.complemento)).length >=
        (priority ? 2 : 1),
      `${label}: inclua ${priority ? "dois complementos" : "um complemento"}.`,
    );
    check(
      questions.some((q) => q?.secao === index),
      `${label}: inclua pelo menos uma questão.`,
    );
    for (const block of blocks) {
      const kinds =
        block && blockKinds.filter((key) => Object.hasOwn(block, key));
      if (kinds?.length !== 1) {
        errors.push(`${label}: cada bloco deve ter um único tipo conhecido.`);
        continue;
      }
      const [kind] = kinds;
      const value = block[kind];
      if (kind === "lista") check(textList(value), `${label}: lista inválida.`);
      else if (kind === "tabela") {
        check(
          textList(value?.cab) &&
            list(value.linhas).length > 0 &&
            value.linhas.every(
              (line) => textList(line) && line.length === value.cab.length,
            ),
          `${label}: tabela inválida.`,
        );
      } else {
        check(nonempty(value), `${label}: preencha ${kind}.`);
      }
      if (kind === "formula")
        check(
          nonempty(block.legenda),
          `${label}: inclua a legenda da fórmula.`,
        );
      if (kind === "figura")
        check(
          requests.some(
            (request) => request?.id === value && request.secao === index,
          ),
          `${label}: falta o pedido de imagem ${value} para esta seção.`,
        );
      if (kind === "diagrama") {
        const diagram = `src/diagramas/${value}.svg`;
        if (validId(value) && existsSync(diagram)) artifacts.add(diagram);
        else errors.push(`${label}: falta o diagrama ${value}.`);
      }
      if (kind === "modelo") {
        const info = `src/three/cenas/${value}.json`;
        const geometry = `src/three/cenas3d/${value}.tsx`;
        if (!validId(value) || !existsSync(info) || !existsSync(geometry)) {
          errors.push(`${label}: faltam os arquivos de cena ${value}.`);
          continue;
        }
        if (!scenes.has(value)) {
          const scene = read(info);
          const routes = Object.values(scene.percursos ?? {});
          check(
            scene.id === value &&
              nonempty(scene.titulo) &&
              isSection(scene.secao, sections),
            `Cena ${value}: confira ID, título e seção.`,
          );
          check(
            routes.length > 0 &&
              routes.every(
                (route) =>
                  nonempty(route?.pt) &&
                  list(route.etapas).length > 0 &&
                  route.etapas.every(
                    (step) =>
                      validId(step?.id) &&
                      nonempty(step.pt) &&
                      Array.isArray(step.destaque) &&
                      step.destaque.every((key) =>
                        Object.hasOwn(scene.estruturas ?? {}, key),
                      ),
                  ),
              ),
            `Cena ${value}: confira percursos, etapas em português e estruturas destacadas.`,
          );
          check(
            Object.values(scene.estruturas ?? {}).every(
              (structure) =>
                validId(structure?.id) &&
                nonempty(structure.nome) &&
                nonempty(structure.pt) &&
                isSection(structure.secao, sections),
            ),
            `Cena ${value}: confira as estruturas em português.`,
          );
          scenes.set(value, list(routes[0]?.etapas).length);
          artifacts.add(info);
        }
        if (block.etapa !== undefined)
          check(
            Number.isInteger(block.etapa) &&
              between(block.etapa, 1, scenes.get(value)),
            `${label}: etapa inicial inválida para ${value}.`,
          );
      }
    }
  }
  for (const [index, q] of questions.entries()) {
    const label = `Questão ${q?.id ?? index + 1}`;
    check(
      validId(q?.id) &&
        nonempty(q.q) &&
        nonempty(q.ex) &&
        isSection(q.secao, sections),
      `${label}: confira ID, enunciado, explicação e seção.`,
    );
    check(
      textList(q?.exp) && between(q.exp.length, 3, 6),
      `${label}: inclua 3–6 passos na resolução.`,
    );
    if (!q) continue;
    check(
      ["base", "prova", "cri-cri"].includes(q.nivel),
      `${label}: nível inválido.`,
    );
    check(
      (!priority && q.q_it === undefined) || nonempty(q.q_it),
      `${label}: confira o enunciado em italiano.`,
    );
    if (q.tipo === "mc" || q.tipo === "ordem") {
      const length = list(q.opts).length;
      check(
        textList(q.opts) &&
          new Set(q.opts).size === length &&
          (q.tipo === "ordem"
            ? between(length, 4, 6)
            : q.origem
              ? length >= 2
              : length === 5),
        `${label}: opções inválidas.`,
      );
      check(
        (!priority && q.opts_it === undefined) ||
          (textList(q.opts_it) && q.opts_it.length === length),
        `${label}: confira as opções em italiano.`,
      );
      if (q.tipo === "mc" && q.correta !== undefined)
        check(
          isSection(q.correta, q.opts ?? []) && (q.origem || q.correta === 0),
          `${label}: gabarito inválido.`,
        );
    } else if (q.tipo === "cp") {
      check(
        textList(q.acc) &&
          ((!priority && q.acc_it === undefined) || textList(q.acc_it)) &&
          (!priority || (q.q?.endsWith("……") && q.q_it?.endsWith("……"))),
        `${label}: confira as respostas aceitas.`,
      );
    } else {
      check(
        q.tipo === "vf" && typeof q.correta === "boolean",
        `${label}: tipo ou gabarito inválido.`,
      );
    }
  }

  const defaultScene = `src/three/cenas/${id}.json`;
  if (existsSync(defaultScene)) artifacts.add(defaultScene);
  for (const message of errors) console.error(`${id}: ${message}`);
  const hits = verificarOriginalidade(artifacts);
  if (errors.length || hits) return 1;
  console.log(
    `${id}: ${sections.length} seções, ${questions.length} questões, ${cards.length} flashcards e ${vocab.length} termos.`,
  );
  return 0;
}

try {
  process.exitCode = validate(process.argv[2]);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
