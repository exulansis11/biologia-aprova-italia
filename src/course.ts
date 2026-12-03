import catalog from "./data/curso/curso.json";
import type { Progress } from "./progress";

export { catalog };
export type Lesson = (typeof catalog.modulos)[number]["licoes"][number] & {
  fonte?: string;
};
export type Block =
  | { texto: string; texto_it?: string; lista_it?: string[] }
  | { complemento: string }
  | { prova: string; prova_it?: string }
  | { lista: string[] }
  | { tabela: { cab: string[]; linhas: string[][] } }
  | { formula: string; legenda: string }
  | { figura: string }
  | { diagrama: string }
  | { modelo: string; etapa?: number };

type QuestionBase = {
  id: string;
  secao: number;
  q: string;
  q_it?: string;
  ex: string;
  exp: string[];
  nivel: "base" | "prova" | "cri-cri";
  origem?: string;
  fonte?: string;
  pegadinha?: string;
  palavra_it?: string;
  ordem_original?: boolean;
};
export type Question = QuestionBase &
  (
    | { tipo: "mc"; opts: string[]; opts_it?: string[]; correta?: number }
    | { tipo: "ordem"; opts: string[]; opts_it?: string[] }
    | { tipo: "cp"; acc: string[]; acc_it?: string[] }
    | { tipo: "vf"; correta: boolean }
  );
export type VocabularyItem = [
  italiano: string,
  portugues: string,
  nota?: string,
];
export type ImageRequest = {
  id: string;
  titulo: string;
  busca: string;
  legenda: string;
  alt: string;
  secao: number;
};
export type Guide = {
  id: string;
  versao: 2;
  abertura: string;
  relacionadas?: { id: string; it?: string; pt: string }[];
  secoes: { titulo: string; titulo_it: string; blocos: Block[] }[];
  resumo: string[];
  vocabulario: VocabularyItem[];
  img_pedidos: ImageRequest[];
  quiz: Question[];
  flashcards: { frente: string; verso: string; it?: string }[];
};

const byOrder = <T extends { ordem: number }>(items: T[]) =>
  items.slice().sort((a, b) => a.ordem - b.ordem);
export const modules = byOrder(catalog.modulos).map((m) => ({
  ...m,
  licoes: byOrder<Lesson>(m.licoes),
}));
export const lessons = modules.flatMap((m) => m.licoes);
export const guides = Object.fromEntries(
  Object.values(
    import.meta.glob<Guide>("./data/curso/licoes/*.json", {
      eager: true,
      import: "default",
    }),
  ).map((g) => [g.id, g]),
);
export const courseQuestions = modules.flatMap((m) =>
  m.licoes
    .filter((l) => l.status === "pronta")
    .flatMap((l) =>
      (guides[l.id]?.quiz ?? []).map((q) => ({
        ...q,
        lesson: l.id,
        module: m.id,
      })),
    ),
);
export const isDone = (state: Progress, id: string) =>
  !!state.flags["curso_" + id];

export function localDate(date = new Date()) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("-");
}
