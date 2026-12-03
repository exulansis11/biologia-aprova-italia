import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { build } from "esbuild";
import { dirname, join } from "node:path";

process.env.NODE_ENV = "production";
const source = `
import { renderToStaticMarkup as render } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import App, { routes } from "./src/App";
import { SceneGeometry } from "./src/three/Scenes";
import Viewer from "./src/three/Viewer3D";
import { sceneData } from "./src/three/data";
import { QuestionInput, AnswerKey } from "./src/components/Questions";
import { GuideBlock, Vocabulary } from "./src/components/Guide";
export * from "./src/course";
export * from "./src/progress";
export * from "./src/question-bank";
export * from "./src/study";
export * from "./src/schedule";
export { routes, sceneData };
export const page = (path, progress, date = "2026-11-26") => render(<MemoryRouter initialEntries={[path]}><App date={date} initialProgress={progress} /></MemoryRouter>);
export const viewer = (id, initialStep) => render(<MemoryRouter><Viewer id={id} initialStep={initialStep} /></MemoryRouter>);
export const guideBlock = (block) => render(<GuideBlock block={block} lesson="teste" />);
export const vocabulary = (guide, train) => render(<Vocabulary guide={guide} train={train} />);
export const geometry = (id, mode, step, phase) => render(<SceneGeometry id={id} mode={mode} step={step} phase={phase} labels={false} quality="low" options={{temperature: 25, cis: true, cholesterol: true}} onSelect={() => {}} />);
export const order = question => render(<QuestionInput question={question} immediate options={[1,0,2,3,4].slice(0, question.opts.length)} onAnswer={() => {}} />);
export const solution = (question, answer) => render(<AnswerKey question={question} answer={answer} />);
export const input = (question, answer, italianByDefault, languageTabs) => render(<QuestionInput question={question} answer={answer} italianByDefault={italianByDefault} languageTabs={languageTabs} locked onAnswer={() => {}} />);
`;
const { outputFiles } = await build({
  stdin: { contents: source, resolveDir: process.cwd(), loader: "tsx" },
  bundle: true,
  write: false,
  platform: "node",
  format: "cjs",
  packages: "external",
  jsx: "automatic",
  define: { "import.meta.env.BASE_URL": '"./"' },
  plugins: [
    {
      name: "dados-locais",
      setup(builder) {
        builder.onLoad(
          { filter: /\/src\/data\/imagens\.json$/ },
          ({ path }) => ({
            loader: "json",
            contents: JSON.stringify({
              ...JSON.parse(readFileSync(path, "utf8")),
              "teste/exemplo": {
                arquivo: "imagens/exemplo.png",
                alt: "Descrição de teste",
                legenda: "Legenda de teste",
                autor: "Autor de teste",
                licenca: "CC0",
                licenca_url:
                  "https://creativecommons.org/publicdomain/zero/1.0/",
                pagina: "https://commons.wikimedia.org/wiki/File:Exemplo.png",
              },
              "teste/sem-arquivo": {
                arquivo: "imagens/sem-arquivo.png",
                legenda: "Legenda sem arquivo",
              },
            }),
          }),
        );
        builder.onLoad(
          {
            filter:
              /\/(course\.ts|data\.ts|Scenes\.tsx|Guide\.tsx|Images\.tsx)$/,
          },
          ({ path }) => {
            const directory = dirname(path);
            const contents = readFileSync(path, "utf8")
              .replace(
                /import\.meta\.glob\("\.\.\/\.\.\/public\/imagens\/\*"\)/,
                () => {
                  const prefix = "../../public/imagens/";
                  const target = join(directory, prefix);
                  const files = existsSync(target) ? readdirSync(target) : [];
                  return JSON.stringify(
                    Object.fromEntries(
                      [...files, "exemplo.png"].map((file) => [
                        prefix + file,
                        0,
                      ]),
                    ),
                  );
                },
              )
              .replace(
                /import\.meta\.glob<[^\n]+>\("(.+?)\/\*\.(json|tsx|svg)",\s*\{[^}]+\}\s*,?\s*\)/g,
                (_, folder, extension) => {
                  const target = join(directory, folder);
                  const files = existsSync(target) ? readdirSync(target) : [];
                  const entries = files
                    .filter((name) => name.endsWith("." + extension))
                    .map((file) => {
                      const key = folder + "/" + file;
                      const value =
                        extension === "svg"
                          ? JSON.stringify(
                              readFileSync(join(target, file), "utf8"),
                            )
                          : `require(${JSON.stringify(key)})${extension === "tsx" ? ".default" : ""}`;
                      return `[${JSON.stringify(key)},${value}]`;
                    });
                  if (extension === "svg")
                    entries.push(
                      JSON.stringify([
                        folder + "/teste-v2.svg",
                        '<svg viewBox="0 0 50 30"><title>Diagrama de teste</title></svg>',
                      ]),
                    );
                  return `Object.fromEntries([${entries.join(",")}])`;
                },
              );
            return {
              loader: path.endsWith(".tsx") ? "tsx" : "ts",
              contents,
              resolveDir: directory,
            };
          },
        );
        builder.onResolve({ filter: /^virtual:pwa-register\/react$/ }, () => ({
          path: "pwa",
          namespace: "test",
        }));
        builder.onLoad({ filter: /.*/, namespace: "test" }, () => ({
          contents:
            "export function useRegisterSW() { throw Error('Registro de SW depende do navegador'); }",
        }));
        builder.onResolve({ filter: /^@react-three\/drei$/ }, () => ({
          path: "drei",
          namespace: "webgl-overlay",
        }));
        builder.onLoad({ filter: /.*/, namespace: "webgl-overlay" }, () => ({
          contents:
            "export const Html = ({ children }) => children; export const OrbitControls = () => null;",
        }));
      },
    },
  ],
});
const bundled = { exports: {} };
new Function("require", "module", "exports", outputFiles[0].text)(
  createRequire(import.meta.url),
  bundled,
  bundled.exports,
);
const {
  routes,
  page,
  lessons,
  modules,
  guides,
  courseQuestions,
  sceneData,
  viewer,
  guideBlock,
  vocabulary,
  geometry,
  order,
  solution,
  input,
  checkCompletion,
  checkOrder,
  isCorrect,
  filterQuiz,
  optionOrder,
  sampleExam,
  sampleExamFormat,
  questionBank,
  bankByTheme,
  themes,
  recordQuestion,
  gradeExam,
  emptyProgress,
  addError,
  exportProgress,
  importProgress,
  readProgress,
  writeLocal,
  progressKey,
  finalSchedule,
  scheduleWeeks,
  examDate,
  contentEnd,
  setTaskDone,
  completedTasks,
  dnaRnaThemes,
  sampleDnaRnaExam,
} = bundled.exports;

const clean = emptyProgress();
const markers = {
  questoes: "Mitocôndria",
  curso: "Lições",
  hoje: "A trilha começa em 03/12.",
  "3d": "Poro nuclear e ciclo de Ran",
  quiz: "Quiz geral",
  simulado: "Formato prova (15 + 16)",
  flashcards: "Virar cartão",
  erros: "Caderno de erros",
  cronograma: "Conteúdo fecha em 06/01",
  progresso: "Enviar progresso ao professor",
  creditos: "Créditos",
};
for (const [path] of routes)
  assert.ok(
    page("/" + path, clean)
      .toLowerCase()
      .includes(markers[path].toLowerCase()),
    path,
  );
assert.match(page("/", clean), /<h1>Questões<\/h1>/);
assert.ok(page("/curso", clean).includes("Ver plano de hoje"));
assert.match(page("/questoes/inexistente", clean), /Tema indisponível/);
assert.ok(page("/rota-inexistente", clean).includes("Página indisponível"));
assert.ok(page("/curso/inexistente", clean).includes("Lição indisponível"));
assert.ok(page("/3d/inexistente", clean).includes("Modelo 3D indisponível"));
assert.ok(
  page("/curso/l-albero", clean).includes("Material ainda não enviado"),
);
assert.equal(new Set(modules.map((m) => m.id)).size, modules.length);
assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
assert.equal(
  new Set(courseQuestions.map((q) => q.id)).size,
  courseQuestions.length,
);

const translated = (value) =>
  typeof value === "string" && value.trim().length > 0;
const organelles = [
  "l-re-ribosomi",
  "l-golgi",
  "l-lisosomi-perossisomi",
  "l-mitocondri-struttura",
  "l-plastidi",
  "l-citoscheletro",
  "l-nucleo-involucro",
];
assert.deepEqual(
  modules.map(({ id, ordem }) => [id, ordem]),
  [
    ["m-reta-finale", 0],
    ["m-cellula", 1],
    ["m-organelli", 2],
    ["m-membrane", 3],
    ["m-trasporto", 4],
    ["m-compartimentazione", 5],
    ["m-endomembrane", 6],
  ],
);
assert.equal(modules[2].titulo, "Organelli cellulari (Biology-M)");
assert.deepEqual(
  modules[2].licoes.map((lesson) => lesson.id),
  organelles,
);
assert.ok(
  modules[2].licoes.every(
    (lesson) =>
      lesson.status === "pronta" && lesson.fonte === "Material Biology-M",
  ),
);
assert.equal(page("/curso", clean).split("Material Biology-M").length - 1, 7);
const added = [
  "l-diffusione",
  "l-trasportatori",
  "l-potenziali",
  "l-compartimenti",
  "l-folding",
  "l-traffico-golgi",
  "l-esocitosi",
];
for (const id of added) {
  const lesson = lessons.find((lesson) => lesson.id === id);
  assert.equal(lesson.status, "pronta");
  assert.ok(lesson.min > 0 && lesson.min <= clean.limite, id);
  assert.deepEqual(lesson.tem, [
    "guia",
    "quiz",
    "flashcards",
    "3d",
    "vocabulario",
  ]);
  assert.ok(page("/3d", clean).includes(`href="/3d/${id}"`), id);
}
assert.deepEqual(
  modules[4].licoes.map((lesson) => lesson.id),
  added.slice(0, 3),
);
assert.deepEqual(
  modules[5].licoes.map((lesson) => lesson.id),
  ["l-compartimenti", "l-nucleo", "l-mitocondri", "l-perossisomi"],
);
assert.deepEqual(
  modules[6].licoes.map((lesson) => lesson.id),
  added.slice(4),
);
assert.doesNotMatch(page("/", clean), /PT ligado|PT desligado/);

assert.match(
  guideBlock({ texto: "PT **em negrito** (*termine*)" }),
  /<strong>em negrito<\/strong>.+lang="it">termine<\/em>/,
);
assert.match(
  guideBlock({ complemento: "Para entender melhor: Detalhe" }),
  /<strong>Para entender melhor<\/strong><p>Detalhe/,
);
assert.match(
  guideBlock({ prova: "Cai na prova! Detalhe" }),
  /<strong>Cai na prova!<\/strong><p>Detalhe/,
);
assert.match(
  guideBlock({ formula: "x = y", legenda: "Legenda" }),
  /<code>x = y<\/code>.+Legenda/,
);
assert.match(guideBlock({ lista: ["Item"] }), /<ul><li>Item<\/li><\/ul>/);
assert.match(
  guideBlock({ tabela: { cab: ["Cabeçalho"], linhas: [["Célula"]] } }),
  /role="region".+<th scope="col">Cabeçalho<\/th>.+<td>Célula/,
);
assert.match(
  guideBlock({ figura: "exemplo" }),
  /<figure.+src="\.\/imagens\/exemplo.png" alt="Descrição de teste".+<figcaption>Legenda de teste.+Autor de teste.+CC0/,
);
assert.match(
  page("/creditos", clean),
  /Legenda de teste.+Autor de teste.+Wikimedia Commons/,
);
assert.equal(guideBlock({ figura: "sem-manifesto" }), "");
assert.equal(guideBlock({ figura: "sem-arquivo" }), "");
assert.doesNotMatch(page("/creditos", clean), /Legenda sem arquivo/);
assert.match(
  guideBlock({ diagrama: "teste-v2" }),
  /<svg viewBox="0 0 50 30"><title>Diagrama de teste<\/title>/,
);
const sampleVocabulary = { vocabulario: [["termine", "termo", "nota"]] };
assert.match(
  vocabulary(sampleVocabulary, true),
  /<details><summary><span lang="it">termine<\/span><\/summary>.+termo/,
);
assert.match(
  vocabulary(sampleVocabulary, false),
  /<dt lang="it">termine<\/dt><dd>termo/,
);
assert.match(viewer("l-lipidi", 2), /Passo 2\//);

const priorityLessons = [
  "l-genoma-cromatina",
  "l-replicazione-riparazione",
  "l-trascrizione-maturazione",
  "l-traduzione-destino",
  "l-genetica",
  "l-ciclo-morte",
  "l-procarioti-virus-segnali",
];
const priorityScenes = [
  priorityLessons[0],
  priorityLessons[1],
  priorityLessons[3],
];
assert.deepEqual(
  modules[0].licoes.map((lesson) => lesson.id),
  priorityLessons,
);
assert.match(page("/curso", clean), /Cai muito na prova/);
assert.equal(
  page("/curso", clean).split("Reta final · conteúdo complementar").length - 1,
  7,
);

const ready = lessons.filter((lesson) => lesson.status === "pronta");
assert.deepEqual(
  ready.map((lesson) => lesson.id),
  [
    ...priorityLessons,
    ...organelles,
    "l-lipidi",
    "l-mosaico",
    ...added.slice(0, 4),
    "l-nucleo",
    "l-mitocondri",
    "l-perossisomi",
    ...added.slice(4),
  ],
);
assert.deepEqual(Object.keys(guides).sort(), ready.map((l) => l.id).sort());
assert.deepEqual(
  Object.keys(sceneData).sort(),
  ready
    .filter(
      (l) => !priorityLessons.includes(l.id) || priorityScenes.includes(l.id),
    )
    .map((l) => l.id)
    .sort(),
);
const mandatorySequences = new Set([
  "l-nucleo",
  "l-mitocondri",
  "l-perossisomi",
  "l-re-ribosomi",
  "l-golgi",
  "l-lisosomi-perossisomi",
  "l-mitocondri-struttura",
  "l-plastidi",
  ...added,
  ...priorityLessons.slice(1, 4),
  "l-ciclo-morte",
]);
let stages = 0;
for (const lesson of ready) {
  const { id } = lesson;
  const biologyM = organelles.includes(id);
  const priority = priorityLessons.includes(id);
  const guide = guides[id];
  const scene = sceneData[id];
  const path = "/curso/" + id;
  assert.ok(page(path, clean).includes("Índice da lição"));
  assert.ok(page(path + "/quiz", clean).includes("Começar quiz"));
  assert.ok(page(path + "/flashcards", clean).includes("Virar cartão"));
  if (scene) {
    assert.ok(page(path, clean).includes("Abrir modelo 3D"));
    assert.ok(page(path + "/3d", clean).includes("Carregando modelo 3D"));
    assert.ok(page("/3d/" + id, clean).includes(scene.titulo));
    assert.ok(viewer(id).includes("WebGL indisponível"));
    assert.ok(viewer(id).includes("Passo 1/"));
  } else {
    assert.ok(priority, id);
    assert.deepEqual(lesson.modelos, []);
    assert.ok(!lesson.tem.includes("3d"));
    assert.ok(!page(path, clean).includes(path + "/3d"));
    assert.ok(page(path + "/3d", clean).includes("Índice da lição"));
  }
  assert.equal(guide.versao, 2);
  assert.ok(translated(guide.abertura) && guide.resumo.every(translated));
  if (priority) {
    assert.ok(guide.secoes.length >= 4 && guide.secoes.length <= 6, id);
    assert.ok(guide.vocabulario.length >= 25, id);
    assert.equal(
      new Set(guide.vocabulario.map(([it]) => it)).size,
      guide.vocabulario.length,
    );
    assert.ok(
      guide.secoes.some((section) =>
        section.blocos.some((block) => block.tabela),
      ),
      id,
    );
  } else {
    assert.ok(
      guide.vocabulario.length >= 15 && guide.vocabulario.length <= 25,
      id,
    );
    assert.ok(
      guide.img_pedidos.length >= 1 && guide.img_pedidos.length <= 3,
      id,
    );
    const diagrams = guide.secoes.flatMap((section) =>
      section.blocos.filter((block) => block.diagrama),
    );
    assert.ok(new Set(diagrams.map((block) => block.diagrama)).size >= 2, id);
  }
  const guidePage = page(path, clean);
  assert.ok(guidePage.includes("Vocabulário em italiano"));
  assert.doesNotMatch(guidePage, /Imagem indisponível|Diagrama indisponível/);
  assert.ok(
    page(path + "/vocabulario", clean).includes("Vocabulário em italiano"),
  );
  assert.ok(guide.flashcards.length >= (biologyM ? 12 : 15));
  for (const flashcard of guide.flashcards) {
    assert.ok([flashcard.frente, flashcard.verso].every(translated));
    assert.ok(
      (!priority && flashcard.it === undefined) || translated(flashcard.it),
    );
    assert.equal(flashcard.frente_pt, undefined);
  }
  const count = (type) => guide.quiz.filter((q) => q.tipo === type).length;
  assert.ok(guide.quiz.length >= (priority ? 24 : biologyM ? 20 : 22), id);
  assert.ok(count("cp") >= (priority ? 10 : 4), id);
  assert.ok(count("mc") >= (priority ? 12 : 14), id);
  if (biologyM) {
    const quiz = page(path + "/quiz", clean);
    for (const label of ["Todas", "Do material (IMAT)", "Novas"])
      assert.ok(quiz.includes(">" + label + "</button>"), id);
    assert.equal(filterQuiz(guide.quiz, "todas"), guide.quiz);
    assert.deepEqual(
      filterQuiz(guide.quiz, "material"),
      guide.quiz.filter((q) => q.origem),
    );
    assert.deepEqual(
      filterQuiz(guide.quiz, "novas"),
      guide.quiz.filter((q) => !q.origem),
    );
  }
  if (mandatorySequences.has(id)) assert.ok(count("ordem") >= 2, id);
  const advanced =
    guide.quiz.filter((q) => q.nivel !== "base").length / guide.quiz.length;
  assert.ok(advanced >= 0.35 && (!priority || advanced <= 0.5), id);
  for (const [i, section] of guide.secoes.entries()) {
    assert.ok([section.titulo, section.titulo_it].every(translated));
    assert.ok(
      section.blocos.filter((block) => translated(block.complemento)).length >=
        (priority ? 2 : 1),
      `${id} seção ${i}`,
    );
    for (const block of section.blocos)
      assert.ok(
        [
          "texto",
          "complemento",
          "prova",
          "lista",
          "tabela",
          "formula",
          "figura",
          "diagrama",
          "modelo",
        ].some((key) => key in block),
      );
    const questions = guide.quiz.filter((q) => q.secao === i);
    const tips = section.blocos.filter((block) => block.prova).length;
    assert.ok(questions.length >= Math.max(1, tips * 2), `${id} seção ${i}`);
    for (const block of section.blocos.filter((block) => block.figura))
      assert.ok(
        guide.img_pedidos.some(
          (request) => request.id === block.figura && request.secao === i,
        ),
        `${id} ${block.figura}`,
      );
  }
  for (const question of guide.quiz) {
    assert.ok(guide.secoes[question.secao], question.id);
    assert.ok(
      [question.q, question.q_it, question.ex].every(translated),
      question.id,
    );
    assert.equal(question.q_pt, undefined);
    assert.match(input(question), /Ver em italiano/);
    assert.match(input(question), /<h3 class="prompt">/);
    assert.ok(
      question.exp.length >= 3 &&
        question.exp.length <= 6 &&
        question.exp.every(translated),
      question.id,
    );
    assert.ok(
      ["base", "prova", "cri-cri"].includes(question.nivel),
      question.id,
    );
    if (question.tipo === "cp") {
      assert.ok(
        question.acc.length &&
          question.acc.every(translated) &&
          question.acc_it.length &&
          question.acc_it.every(translated),
        question.id,
      );
      if (priority) {
        assert.match(question.q, /……$/);
        assert.match(question.q_it, /……$/);
        assert.match(
          question.ex,
          new RegExp(`^\\*\\*${question.acc_it[0]}\\*\\*`),
        );
        for (const answer of [...question.acc, ...question.acc_it]) {
          assert.equal(
            isCorrect(
              question,
              `  ${answer.toUpperCase().normalize("NFD").replace(/\p{M}/gu, "")}  `,
            ),
            true,
            question.id,
          );
        }
      }
    } else if (question.tipo === "vf") {
      assert.equal(typeof question.correta, "boolean", question.id);
      assert.equal(isCorrect(question, question.correta), true);
      assert.equal(isCorrect(question, !question.correta), false);
      assert.equal(isCorrect(question, 0), false);
      assert.equal(isCorrect(question, undefined), false);
      assert.match(input(question, question.correta), /Verdadeiro.+Falso/);
      assert.match(solution(question, question.correta), /Resposta correta/);
      assert.match(solution(question, !question.correta), /Resposta incorreta/);
    } else {
      assert.ok(
        question.opts.every(translated) && question.opts_it.every(translated),
        question.id,
      );
      assert.equal(question.opts.length, question.opts_it.length, question.id);
      assert.equal(
        new Set(question.opts).size,
        question.opts.length,
        question.id,
      );
      if (question.tipo === "mc") {
        if (question.origem) {
          assert.ok(
            question.opts.length >= 4 && question.opts.length <= 6,
            question.id,
          );
          assert.ok(isCorrect(question, question.correta), question.id);
          const shuffled = optionOrder(question);
          assert.deepEqual(
            shuffled.toSorted((a, b) => a - b),
            question.opts.map((_, i) => i),
          );
          if (question.opts.length === 6)
            assert.match(input(question), />F<\/b>/);
        } else {
          assert.equal(question.opts.length, 5, question.id);
          assert.ok(isCorrect(question, 0), question.id);
        }
      } else {
        assert.equal(question.tipo, "ordem");
        assert.ok(
          question.opts.length >= 4 && question.opts.length <= 6,
          question.id,
        );
        assert.match(order(question), /Subir etapa|Descer etapa/);
        assert.ok(
          solution(
            question,
            question.opts.map((_, i) => i),
          ).includes("Resposta correta"),
        );
      }
    }
  }
  if (!scene) continue;
  assert.ok(
    guide.secoes[scene.secao].blocos.some((block) => block.modelo === id),
    id,
  );
  assert.deepEqual(lesson.modelos, [id]);
  for (const structure of Object.values(scene.estruturas)) {
    assert.ok(
      guide.secoes[structure.secao] &&
        [structure.nome, structure.pt].every(translated) &&
        [structure.nome_it, structure.it].every(
          (term) => term === undefined || translated(term),
        ),
      id,
    );
  }
  for (const [mode, route] of Object.entries(scene.percursos)) {
    assert.ok(route.etapas.length && translated(route.pt));
    assert.ok(route.it === undefined || translated(route.it));
    for (const step of route.etapas) {
      assert.ok(translated(step.pt));
      assert.ok((!priority && step.it === undefined) || translated(step.it));
      assert.ok(
        step.destaque.length &&
          step.destaque.every((key) => key in scene.estruturas),
      );
      for (const phase of [0, 0.5, 1]) {
        const markup = geometry(id, mode, step, phase);
        assert.match(markup, /<(?:mesh|instancedmesh)\b/i, `${id} ${step.id}`);
        if (priority || biologyM || added.includes(id))
          for (const item of step.destaque)
            assert.ok(
              markup.includes(`name="${item}"`),
              `${id} ${step.id} ${item}`,
            );
      }
      stages++;
    }
  }
}
assert.match(
  page("/curso/l-lisosomi-perossisomi", clean),
  /href="\/curso\/l-perossisomi"/,
);
assert.match(
  page("/curso/l-nucleo-involucro", clean),
  /href="\/curso\/l-nucleo"/,
);
assert.match(viewer("l-nucleo-involucro"), /href="\/3d\/l-nucleo"/);
assert.match(viewer("l-lisosomi-perossisomi"), /Comparar com o peroxissomo/);
assert.match(viewer("l-re-ribosomi"), /Funções do retículo liso/);

const imported = courseQuestions.filter((q) => q.origem);
assert.deepEqual(
  imported.map((q) => q.origem).sort(),
  [
    ["o1", 9],
    ["o2", 44],
  ]
    .flatMap(([source, count]) =>
      Array.from(
        { length: count },
        (_, i) => `IMAT · Biology-M ${source} n.${i + 1}`,
      ),
    )
    .sort(),
);
assert.ok(
  imported.every(
    (q) => q.module === "m-organelli" && organelles.includes(q.lesson),
  ),
);
const sourceBank = "referencia/organelles/exercicios.json";
if (existsSync(sourceBank)) {
  const refs = JSON.parse(readFileSync(sourceBank, "utf8"));
  assert.equal(imported.length, refs.length);
  for (const ref of refs) {
    const question = imported.find(
      (q) => q.origem === `IMAT · Biology-M ${ref.fonte} n.${ref.n}`,
    );
    assert.equal(question.tipo, ref.tipo);
    if (ref.tipo === "vf") {
      assert.equal(question.correta, ref.gabarito.startsWith("True"));
    } else {
      const correct = /^[A-F]$/.test(ref.gabarito)
        ? ref.gabarito.charCodeAt(0) - 65
        : ref.opcoes.findIndex(
            (option) =>
              option.replace(/s$/, "") === ref.gabarito.replace(/s$/, ""),
          );
      assert.equal(question.opts.length, ref.opcoes.length);
      assert.equal(question.correta, correct);
    }
  }
}

assert.equal(checkCompletion("  N-términale  ", ["N-terminale"]), true);
assert.equal(checkCompletion(" ", [""]), false);
assert.equal(checkCompletion("N", ["N-terminale"]), false);
assert.equal(checkOrder([0, 1, 2, 3], 4), true);
assert.equal(checkOrder([1, 0, 2, 3], 4), false);
assert.equal(checkOrder([0, 1, 1, 3], 4), false);
assert.equal(checkOrder([0, 1, 2], 4), false);
const mc = courseQuestions.find((q) => q.tipo === "mc");
const cp = courseQuestions.find((q) => q.tipo === "cp");
const seq = courseQuestions.find((q) => q.tipo === "ordem");
assert.ok(isCorrect(cp, cp.acc[0]) && !isCorrect(cp, "x"));
assert.ok(isCorrect(cp, cp.acc_it[0]));
const noItalian = { ...mc, q_it: undefined, opts_it: undefined };
assert.doesNotMatch(input(noItalian), /Ver em italiano/);
assert.ok(
  isCorrect(
    seq,
    seq.opts.map((_, i) => i),
  ) && !isCorrect(seq, [1, 0, 2, 3]),
);
const picked = sampleExam(courseQuestions, () => 0.42);
assert.equal(picked.length, 31);
assert.equal(
  picked.filter((q) => q.tipo === "mc" || q.tipo === "vf").length,
  21,
);
assert.equal(picked.filter((q) => q.tipo === "cp").length, 10);
assert.equal(new Set(picked).size, 31);
const officialQuestions = questionBank.filter((q) => q.source === "oficiais");
const mirrorQuestions = questionBank.filter((q) => q.source === "espelho");
const expectedOrder = [
  "mitocondri",
  "dna-cromatina",
  "replicazione",
  "trascrizione",
  "traduzione",
  "genetica",
  "ciclo",
  "segnali-mec",
  "procarioti-virus",
  "organelli",
  "membrane",
].map((id) => "t-" + id);
assert.deepEqual(
  themes.map((t) => t.id),
  expectedOrder,
);
assert.equal(new Set(questionBank.map((q) => q.id)).size, questionBank.length);
assert.equal(
  questionBank.filter(
    (q) => q.source === "treino" && q.origem?.startsWith("IMAT"),
  ).length,
  53,
);
assert.equal(
  questionBank.filter((q) => q.source === "treino" && q.fonte !== "Nova")
    .length,
  courseQuestions.length,
);
assert.equal(officialQuestions.length, 62);
assert.equal(mirrorQuestions.length, 31);
assert.equal(mirrorQuestions.filter((q) => q.tipo === "mc").length, 21);
assert.ok(mirrorQuestions.every((q, i) => q.ref === `Simulado 12 · Q${i + 1}`));

for (const appello of [1, 2]) {
  const official = officialQuestions.filter((q) =>
    q.id.startsWith(`q-mur-2025-${appello}-`),
  );
  assert.equal(official.length, 31);
  assert.equal(official.filter((q) => q.tipo === "mc").length, 15);
  assert.ok(official.every((q) => q.ordem_original === (appello === 2)));
  assert.equal(
    official
      .slice(0, 15)
      .map((q) => "ABCDE"[q.correta])
      .join(""),
    appello === 1 ? "DDBDDBACCCDEADC" : "AEEBDDAAEDDBBDC",
  );
  for (const q of official.slice(0, 15))
    assert.deepEqual(optionOrder(q), [0, 1, 2, 3, 4]);
}

const officialSecondSource = "referencia/provas/appello-2025-2.txt";
if (existsSync(officialSecondSource)) {
  const source = readFileSync(officialSecondSource, "utf8").replace(
    /\s+/gu,
    " ",
  );
  for (const q of officialQuestions.filter((q) => q.ordem_original)) {
    assert.ok(source.includes(q.q_it), q.id);
    for (const [i, option] of (q.opts_it ?? []).entries())
      assert.ok(source.includes(`${"ABCDE"[i]}) ${option}`), q.id);
  }
}

for (const t of themes) {
  const questions = bankByTheme.get(t.id);
  assert.ok(questions.length >= 15, t.id);
  const origins = ["q-mur-2025-1-", "q-mur-2025-2-", "q-espelho-"].map(
    (prefix) => questions.filter((q) => q.id.startsWith(prefix)).length,
  );
  assert.deepEqual(origins, [
    t.incidencia.appello1,
    t.incidencia.appello2,
    t.incidencia.simulado,
  ]);
  assert.equal(
    t.peso,
    origins.reduce((sum, value) => sum + value, 0),
  );
  const novas = questions.filter((q) => q.fonte === "Nova");
  assert.equal(
    novas.length,
    Math.max(0, 15 - (questions.length - novas.length)),
  );
  assert.ok(
    novas.filter((q) => q.tipo === "cp").length >=
      Math.ceil(novas.length * 0.4),
  );
}
for (const q of [...officialQuestions, ...mirrorQuestions]) {
  assert.ok(expectedOrder.includes(q.tema) && guides[q.lesson], q.id);
  assert.ok(
    [q.q, q.q_it, q.ex, q.pegadinha, q.palavra_it].every(translated),
    q.id,
  );
  assert.ok(
    q.exp.length >= 3 && q.exp.length <= 6 && q.exp.every(translated),
    q.id,
  );
  if (q.tipo === "cp") {
    assert.match(q.q_it, /……|_{2,}/u);
    for (const language of [q.acc, q.acc_it]) {
      assert.ok(language.length && language.every(translated));
      assert.ok(
        isCorrect(
          q,
          language[0].toUpperCase().normalize("NFD").replace(/\p{M}/gu, ""),
        ),
        q.id,
      );
    }
  } else {
    assert.ok(isCorrect(q, q.correta), q.id);
    assert.ok(q.opts.length === 5 && q.opts_it.length === 5, q.id);
    assert.ok([...q.opts, ...q.opts_it].every(translated), q.id);
  }
}

const route = "/questoes/t-mitocondri";
const firstOfficial = officialQuestions.find((q) => q.tema === "t-mitocondri");
const practice = page(route, clean);
assert.match(practice, /Português<\/button>.*Italiano<\/button>/);
assert.match(practice, /Resposta em português ou italiano/);
assert.match(practice, /Lições teóricas/);
assert.doesNotMatch(practice, /Ver resolução|Texto original da prova/);
assert.match(
  input(firstOfficial, undefined, true, true),
  /Texto original da prova.*class="prompt" lang="it"/,
);
const classroom = page(route + "?modo=aula", clean);
assert.match(classroom, /class="stack classroom"/);
assert.match(classroom, /<details open=""><summary>Ver resolução/);
assert.match(classroom, /Questão anterior.*Próxima questão/);
const topicProgress = emptyProgress();
delete topicProgress.questoes;
assert.equal(importProgress(exportProgress(topicProgress)).questoes, undefined);
recordQuestion(topicProgress, firstOfficial.id, false);
assert.equal(topicProgress.erros[firstOfficial.id].n, 1);
assert.match(page("/erros", topicProgress), /Rever o tema/);
recordQuestion(topicProgress, firstOfficial.id, true);
assert.equal(topicProgress.erros[firstOfficial.id].n, 1);
assert.ok(
  importProgress(exportProgress(topicProgress)).questoes[firstOfficial.id],
);
assert.match(page("/", topicProgress), /1\/61 respondidas/);
for (const id of ["l-compartimenti-q01", "q-traduzione-destino-coiled"]) {
  recordQuestion(topicProgress, id, false);
  assert.equal(
    importProgress(exportProgress(topicProgress)).questoes[id],
    false,
  );
}

for (const random of [() => 0, () => 0.42, () => 0.99]) {
  const exam = sampleExamFormat(questionBank, random);
  assert.equal(exam.length, 31);
  assert.equal(exam.filter((q) => q.tipo === "mc").length, 15);
  assert.equal(exam.filter((q) => q.tipo === "cp").length, 16);
  assert.equal(new Set(exam.map((q) => q.id)).size, 31);
  for (const type of ["mc", "cp"])
    for (const source of ["oficiais", "espelho"])
      assert.ok(exam.some((q) => q.tipo === type && q.source === source));
  assert.ok(exam.some((q) => q.source === "treino"));
  for (const q of exam) {
    assert.match(input(q, undefined, true), /class="prompt" lang="it"/);
    assert.match(input(q, undefined, true), /Ver em português/);
    if (q.tipo === "cp") {
      assert.match(q.q_it, /……|_{2,}/u);
      assert.match(input(q, undefined, true), /<input/);
    }
  }
}
assert.deepEqual(new Set(sampleExam([mc, cp, seq])), new Set([mc, cp, seq]));
const score = gradeExam([mc, cp, seq], {
  [mc.id]: 2,
  [cp.id]: cp.acc[0],
  [seq.id]: undefined,
});
assert.deepEqual(
  [score.nota, score.certas, score.erradas, score.branco],
  [0.75, 1, 1, 1],
);
assert.equal(gradeExam([cp], { [cp.id]: "x" }).nota, 0);
const vf = imported.find((q) => q.tipo === "vf" && q.correta === false);
assert.ok(picked.some((q) => q.origem));
assert.ok(
  sampleExam(
    [vf, ...courseQuestions.filter((q) => q.tipo === "cp")],
    () => 0.42,
  ).includes(vf),
);
assert.equal(gradeExam([vf], { [vf.id]: false }).nota, 1);
assert.equal(gradeExam([vf], { [vf.id]: true }).erradas, 1);

const expectedDates = Array.from({ length: 40 }, (_, i) =>
  new Date(Date.UTC(2026, 11, 3 + i)).toISOString().slice(0, 10),
);
assert.deepEqual(
  finalSchedule.map((day) => day.data),
  expectedDates,
);
assert.deepEqual(
  scheduleWeeks.map((week) => week.length),
  [4, 7, 7, 7, 7, 7, 1],
);
assert.equal(examDate, "2027-01-11");
assert.equal(contentEnd, "2027-01-06");
const newTopics = finalSchedule.filter((day) => day.tipo === "tema");
assert.ok(newTopics.every((day) => day.data <= contentEnd));
assert.deepEqual([...new Set(newTopics.map((day) => day.tema))], expectedOrder);
assert.deepEqual(
  finalSchedule.map((day) => day.tema ?? day.tipo),
  [
    ...Array(3).fill("t-mitocondri"),
    ...Array(4).fill("t-dna-cromatina"),
    "simulado",
    ...Array(4).fill("t-replicazione"),
    ...Array(4).fill("t-trascrizione"),
    ...Array(4).fill("t-traduzione"),
    "revisao",
    "leve",
    "leve",
    ...Array(3).fill("t-genetica"),
    ...Array(3).fill("t-ciclo"),
    "leve",
    "t-segnali-mec",
    "t-procarioti-virus",
    "t-organelli",
    "t-organelli",
    "t-membrane",
    "simulado",
    "revisao",
    "simulado",
    "leve",
    "prova",
  ],
);
for (const day of finalSchedule) {
  assert.ok(day.titulo && day.titulo_it && day.tarefas.length, day.data);
  assert.ok(day.foco.length >= 2 && day.foco.length <= 3, day.data);
  assert.ok(
    day.licoes.every((id) => guides[id]),
    day.data,
  );
  assert.ok(
    Number.isInteger(day.meta_questoes) && day.meta_questoes >= 0,
    day.data,
  );
  if (day.tipo === "tema") {
    const pool = bankByTheme.get(day.tema);
    assert.ok(pool?.length >= 15, day.data);
    assert.ok(
      day.meta_questoes > 0 && day.meta_questoes <= pool.length,
      day.data,
    );
  }
}
for (const [date, title, target] of [
  [
    "2026-12-03",
    /Mitocôndria — estrutura e energia/,
    /href="\/questoes\/t-mitocondri\?modo=aula"/,
  ],
  [
    "2026-12-10",
    /Simulado no dia do 1º appello/,
    /href="\/simulado\?formato=prova"/,
  ],
  ["2026-12-24", /Natal — flashcards de DNA/, /l-genoma-cromatina\/flashcards/],
  [
    "2027-01-07",
    /Simulado em formato prova/,
    /href="\/simulado\?formato=prova"/,
  ],
  ["2027-01-11", /Prova — appello de 11\/01/, /A prova é hoje/],
]) {
  const html = page("/hoje", clean, date);
  assert.match(html, title);
  assert.match(html, target);
  assert.match(html, /type="checkbox"/);
}
const firstDay = page("/hoje", clean, "2026-12-03");
assert.match(firstDay, /Faltam 39 dias/);
assert.match(firstDay, /href="\/curso\/l-mitocondri-struttura"/);
assert.doesNotMatch(firstDay, /Atrasado/);
assert.match(page("/hoje", clean, "2026-12-04"), /Retomar 03\/12/);
assert.match(
  page("/hoje/2026-12-03", clean, "2026-12-04"),
  /Tarefas de 03\/12/,
);
const timeline = page("/cronograma", clean, "2026-12-10");
assert.match(timeline, /0% concluído/);
assert.match(timeline, /href="\.\/listas\/cronograma.html"/);
assert.match(
  timeline,
  /aria-current="date"><div[^>]*><p[^>]*><time dateTime="2026-12-10"/,
);
assert.match(
  timeline,
  /href="\/questoes\/t-mitocondri">Mitocôndria — estrutura e energia/,
);
assert.match(timeline, /href="\/hoje\/2027-01-07">Simulado em formato prova/);
assert.equal((timeline.match(/<time dateTime=/g) ?? []).length, 40);
assert.match(page("/questoes", clean), /No cronograma · 03\/12 a 05\/12/);
assert.match(page("/questoes", clean), /No cronograma · 06\/01/);
assert.match(
  page("/hoje", clean, "2026-12-23"),
  /href="\/simulado\?bloco=dna-rna"/,
);
assert.match(
  page("/simulado?bloco=dna-rna", clean),
  /10 questões em 20 minutos/,
);
assert.match(
  page("/hoje", clean, "2027-01-08"),
  /href="\/questoes\/t-trascrizione\?origem=oficiais"/,
);
assert.match(
  page("/questoes/t-trascrizione?origem=oficiais", clean),
  /Questão 1\/8/,
);
assert.match(
  page("/erros?bloco=dna-rna", clean),
  /Nenhum erro registrado nos temas de DNA e RNA/,
);
for (const random of [() => 0, () => 0.42, () => 0.99]) {
  const exam = sampleDnaRnaExam(random);
  assert.equal(new Set(exam.map((q) => q.id)).size, 10);
  assert.equal(exam.filter((q) => q.tipo === "mc").length, 5);
  assert.equal(exam.filter((q) => q.tipo === "cp").length, 5);
  assert.ok(exam.every((q) => dnaRnaThemes.includes(q.tema)));
}
const checked = emptyProgress();
const first = finalSchedule[0];
assert.equal(completedTasks(checked, first), 0);
setTaskDone(checked, first.data, 0, true);
assert.equal(completedTasks(checked, first), 1);
assert.match(page("/hoje", checked, first.data), /type="checkbox" checked=""/);
assert.match(page("/cronograma", checked, first.data), /1% concluído/);
assert.deepEqual(importProgress(exportProgress(checked)), checked);
setTaskDone(checked, first.data, 0, false);
assert.equal(completedTasks(checked, first), 0);
first.tarefas.forEach((_, index) =>
  setTaskDone(checked, first.data, index, true),
);
assert.doesNotMatch(page("/hoje", checked, "2026-12-04"), /Atrasado/);
assert.throws(() =>
  importProgress(
    JSON.stringify({
      ...clean,
      cronograma: { [first.data]: { 0: "true" } },
    }),
  ),
);

const saved = emptyProgress();
saved.flags["curso_l-lipidi"] = true;
saved.curso["l-lipidi"] = {
  nota: { certas: 18, total: 23 },
  cartoes: { 0: "revisar", 3: "sei" },
  dataPrevista: "2026-11-26",
};
saved.curso["l-mosaico"] = { dataPrevista: "2026-11-25" };
saved.ultimaLicao = "l-mosaico";
saved.ultimaAba = "vocabulario";
saved.limite = 100;
saved.sims.push({ ...score, id: "simulado", quando: "2026-11-26T12:00:00Z" });
addError(saved, mc.id);
addError(saved, vf.id);
addError(saved, guides["l-nucleo-involucro"].quiz[0].id);
assert.deepEqual(importProgress(exportProgress(saved)), saved);
assert.throws(() => importProgress('{"flags": []}'));
assert.throws(() => importProgress(JSON.stringify({ ...saved, limite: 0 })));
assert.match(page("/erros", saved), /Rever seção do guia/);
assert.match(page("/simulado", saved), /0,75/);
let persisted;
globalThis.localStorage = {
  setItem: (key, value) => {
    persisted = value;
  },
  getItem: () => persisted,
};
assert.equal(writeLocal(progressKey, saved), true);
assert.deepEqual(readProgress(), saved);
assert.equal(writeLocal(progressKey, checked), true);
assert.deepEqual(readProgress(), checked);
globalThis.localStorage = {
  getItem() {
    throw Error();
  },
  setItem() {
    throw Error();
  },
};
assert.equal(writeLocal(progressKey, saved), false);
assert.deepEqual(readProgress(), emptyProgress());

console.log(
  `Interface: ${routes.length} rotas principais, ${ready.length} lições com suas abas, ${courseQuestions.length} questões e ${stages} etapas 3D verificadas.`,
);
