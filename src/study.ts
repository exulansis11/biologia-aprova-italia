import { courseQuestions, type Question } from "./course";
import { questionBank, themes, type BankQuestion } from "./question-bank";
import { checkCompletion, scoreAnswer } from "./progress";
import { dnaRnaThemes } from "./schedule";

export type CourseQuestion = (typeof courseQuestions)[number];
export type Answer = number | string | number[] | boolean;
export type Answers = Record<string, Answer | undefined>;
export const quizFilters = {
  todas: "Todas",
  material: "Do material (IMAT)",
  novas: "Novas",
} as const;
export function filterQuiz(
  questions: Question[],
  filter: keyof typeof quizFilters,
) {
  if (filter === "todas") return questions;
  return questions.filter(
    (question) => Boolean(question.origem) === (filter === "material"),
  );
}
export function shuffle<T>(items: readonly T[], random = Math.random): T[] {
  const list = items.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
export function optionOrder(question: Question) {
  if (question.tipo === "cp" || question.tipo === "vf") return [];
  const indices = question.opts.map((_, i) => i);
  if (question.tipo === "mc" && question.ordem_original !== undefined)
    return indices;
  const list = shuffle(indices);
  if (question.tipo === "ordem" && checkOrder(list, list.length))
    list.push(list.shift()!);
  return list;
}
export const checkOrder = (answer: number[], length: number) =>
  answer.length === length && answer.every((n, index) => n === index);
export function isCorrect(question: Question, answer: Answer | undefined) {
  if (question.tipo === "mc" || question.tipo === "vf")
    return answer === (question.correta ?? 0);
  if (question.tipo === "cp")
    return (
      typeof answer === "string" &&
      checkCompletion(answer, [...question.acc, ...(question.acc_it ?? [])])
    );
  return Array.isArray(answer) && checkOrder(answer, question.opts.length);
}
export function sampleExam(
  pool: CourseQuestion[] = courseQuestions,
  random = Math.random,
) {
  const list = shuffle(pool, random);
  if (list.length <= 31) return list;
  const preferred = [
    ...list.filter((q) => q.tipo === "mc" || q.tipo === "vf").slice(0, 21),
    ...list.filter((q) => q.tipo === "cp").slice(0, 10),
  ];
  const selected = new Set<CourseQuestion>(preferred);
  return shuffle(
    [
      ...preferred,
      ...list.filter((q) => !selected.has(q)).slice(0, 31 - preferred.length),
    ],
    random,
  );
}
export function sampleExamFormat(
  pool: BankQuestion[] = questionBank,
  random = Math.random,
  counts = { mc: 15, cp: 16 },
) {
  const translated = pool.filter(
    (q) =>
      q.q_it &&
      ((q.tipo === "mc" && q.opts.length === 5 && q.opts_it?.length === 5) ||
        (q.tipo === "cp" &&
          q.acc_it?.some((answer) => /^\S+$/u.test(answer)) &&
          /……|_{2,}/u.test(q.q_it))),
  );

  function sampleType(type: "mc" | "cp", total: number) {
    const buckets = themes.map(({ id, peso }) => ({
      weight: Math.max(1, peso),
      items: translated.filter((q) => q.tema === id && q.tipo === type),
    }));
    const selected: BankQuestion[] = [];
    function draw(source?: BankQuestion["source"]) {
      const available = buckets.flatMap((bucket) => {
        const items = source
          ? bucket.items.filter((q) => q.source === source)
          : bucket.items;
        return items.length ? [{ bucket, items }] : [];
      });
      if (!available.length) return false;

      const totalWeight = available.reduce(
        (sum, { bucket }) => sum + bucket.weight,
        0,
      );
      let position = random() * totalWeight;
      const { bucket, items } = available.find(
        ({ bucket }) => (position -= bucket.weight) < 0,
      )!;
      const q = items[Math.floor(random() * items.length)];
      selected.push(q);
      bucket.items.splice(bucket.items.indexOf(q), 1);
      return true;
    }
    if (total > 0) draw("oficiais");
    if (selected.length < total) draw("espelho");
    while (selected.length < total && draw()) {
      // Cada sorteio tira uma questão, mantendo os pesos dos temas ainda elegíveis.
    }
    return selected;
  }

  return shuffle(
    [...sampleType("mc", counts.mc), ...sampleType("cp", counts.cp)],
    random,
  );
}

const dnaRnaPool = questionBank.filter((q) => dnaRnaThemes.includes(q.tema));
export function sampleDnaRnaExam(random = Math.random) {
  return sampleExamFormat(dnaRnaPool, random, { mc: 5, cp: 5 });
}

export function gradeExam(list: CourseQuestion[], answers: Answers) {
  const result = {
    nota: 0,
    certas: 0,
    erradas: 0,
    branco: 0,
    porModulo: {} as Record<string, number>,
  };
  for (const question of list) {
    const answer = answers[question.id];
    const blank =
      answer === undefined || (typeof answer === "string" && !answer.trim());
    const correct = isCorrect(question, answer);
    result.nota += scoreAnswer(question.tipo, correct, blank);
    if (blank) result.branco++;
    else if (correct) result.certas++;
    else result.erradas++;
    if (!correct)
      result.porModulo[question.module] =
        (result.porModulo[question.module] ?? 0) + 1;
  }
  return result;
}
