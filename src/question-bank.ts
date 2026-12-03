import { courseQuestions, modules, type Question } from "./course";
import rawThemes from "./data/questoes/temas.json";
import official from "./data/questoes/oficiais.json";
import mirrors from "./data/questoes/espelho.json";
import newQuestions from "./data/questoes/novas.json";
import { temaTreino } from "./data/questoes/tema-treino.mjs";

export const themes = [...rawThemes].sort((a, b) => a.ordem - b.ordem);
export type Theme = (typeof themes)[number];
export type Source = "oficiais" | "espelho" | "treino";
export type BankQuestion = Question & {
  tema: string;
  lesson: string;
  module: string;
  source: Source;
  ref?: string;
};

type AuthoredQuestion = BankQuestion & {
  resolucao: string[];
  licao: string;
};

const lessonModules = new Map(
  modules.flatMap((m) => m.licoes.map((l) => [l.id, m.id] as const)),
);

function authored(data: unknown[], source: Source): BankQuestion[] {
  return (data as AuthoredQuestion[]).map((q) => ({
    ...q,
    source,
    lesson: q.licao,
    module: lessonModules.get(q.licao)!,
    exp: q.resolucao,
  }));
}

export const questionBank: BankQuestion[] = [
  ...authored(official, "oficiais"),
  ...authored(mirrors, "espelho"),
  ...authored(newQuestions, "treino"),
  ...courseQuestions.map(
    (q): BankQuestion => ({
      ...q,
      source: "treino",
      tema: temaTreino(themes, q.lesson, q).id,
    }),
  ),
];

export const bankByTheme = new Map(
  themes.map((theme) => [
    theme.id,
    questionBank.filter((q) => q.tema === theme.id),
  ]),
);

export function themePriority(weight: number) {
  if (weight >= 10) return { dots: "●●●", label: "Alto" };
  if (weight >= 6) return { dots: "●●○", label: "Médio" };
  return { dots: "●○○", label: "Baixo" };
}
