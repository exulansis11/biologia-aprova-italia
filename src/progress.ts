export type Grade = { certas: number; total: number };
export type ExamResult = {
  id: string;
  quando: string;
  nota: number;
  certas: number;
  erradas: number;
  branco: number;
  porModulo: Record<string, number>;
};
export type Progress = {
  flags: Record<string, boolean>;
  curso: Record<
    string,
    {
      nota?: Grade;
      cartoes?: Record<string, "sei" | "revisar">;
      dataPrevista?: string;
    }
  >;
  questoes?: Record<string, boolean>;
  cronograma?: Record<string, Record<number, boolean>>;
  erros: Record<string, { n: number; ultima: string }>;
  sims: ExamResult[];
  ultimaLicao?: string;
  ultimaAba?: string;
  limite: number;
};
export const emptyProgress = (): Progress => ({
  flags: {},
  curso: {},
  erros: {},
  questoes: {},
  sims: [],
  limite: 120,
});
export function readLocal<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function entries(
  value: unknown,
  valid: (key: string, field: unknown) => boolean,
) {
  return (
    record(value) &&
    Object.entries(value).every(([key, field]) => valid(key, field))
  );
}
function integer(
  value: unknown,
  min = 0,
  max = Number.MAX_SAFE_INTEGER,
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max
  );
}
const questionKey = (key: string) =>
  /^(?:q-[a-z0-9]+(?:-[a-z0-9]+)+|l-[a-z0-9-]+-q\d+)$/.test(key);
const lessonKey = (key: string) => /^l-[a-z0-9-]+$/.test(key);
const date = (value: unknown) =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value));
export function validateProgress(value: unknown): Progress {
  if (
    !record(value) ||
    !entries(
      value.flags,
      (k, v) =>
        k.startsWith("curso_") &&
        lessonKey(k.slice(6)) &&
        typeof v === "boolean",
    ) ||
    !entries(
      value.curso,
      (k, v) =>
        lessonKey(k) &&
        record(v) &&
        (v.nota === undefined ||
          (record(v.nota) &&
            integer(v.nota.total, 1) &&
            integer(v.nota.certas, 0, v.nota.total))) &&
        (v.cartoes === undefined ||
          entries(
            v.cartoes,
            (i, state) =>
              /^\d+$/.test(i) && (state === "sei" || state === "revisar"),
          )) &&
        (v.dataPrevista === undefined || date(v.dataPrevista)),
    ) ||
    (value.questoes !== undefined &&
      !entries(
        value.questoes,
        (key, answer) => questionKey(key) && typeof answer === "boolean",
      )) ||
    (value.cronograma !== undefined &&
      !entries(
        value.cronograma,
        (day, tasks) =>
          date(day) &&
          entries(
            tasks,
            (index, done) =>
              /^(0|[1-9]\d*)$/.test(index) && typeof done === "boolean",
          ),
      )) ||
    !entries(
      value.erros,
      (k, v) =>
        questionKey(k) &&
        record(v) &&
        integer(v.n, 1) &&
        typeof v.ultima === "string",
    ) ||
    !Array.isArray(value.sims) ||
    !value.sims.every(
      (s) =>
        record(s) &&
        typeof s.id === "string" &&
        typeof s.quando === "string" &&
        typeof s.nota === "number" &&
        Number.isFinite(s.nota) &&
        s.nota >= -7.75 &&
        s.nota <= 31 &&
        integer(s.certas, 0, 31) &&
        integer(s.erradas, 0, 31) &&
        integer(s.branco, 0, 31) &&
        s.certas + s.erradas + s.branco <= 31 &&
        entries(
          s.porModulo,
          (k, v) => /^m-[a-z0-9-]+$/.test(k) && integer(v, 0, 31),
        ),
    ) ||
    (value.ultimaLicao !== undefined &&
      (typeof value.ultimaLicao !== "string" ||
        !lessonKey(value.ultimaLicao))) ||
    (value.ultimaAba !== undefined &&
      (typeof value.ultimaAba !== "string" ||
        !["guia", "quiz", "flashcards", "3d", "vocabulario"].includes(
          value.ultimaAba,
        ))) ||
    !integer(value.limite, 1, 1440)
  ) {
    throw new Error("Formato de progresso inválido.");
  }
  return value as Progress;
}
export const progressKey = "bio-aprova-progresso";
export function readProgress(): Progress {
  try {
    return validateProgress(readLocal(progressKey, null));
  } catch {
    return emptyProgress();
  }
}
export const exportProgress = (progress: Progress) =>
  JSON.stringify(progress, null, 2);
export const importProgress = (json: string) =>
  validateProgress(JSON.parse(json));
export function addError(state: Progress, id: string) {
  state.erros[id] = {
    n: (state.erros[id]?.n ?? 0) + 1,
    ultima: new Date().toISOString(),
  };
}
export function recordQuestion(state: Progress, id: string, correct: boolean) {
  (state.questoes ??= {})[id] = correct;
  if (!correct) addError(state, id);
}
export const normalizeAnswer = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]/gu, "");
export const checkCompletion = (answer: string, accepted: string[]) =>
  !!normalizeAnswer(answer) &&
  accepted.some((a) => normalizeAnswer(a) === normalizeAnswer(answer));
export function scoreAnswer(type: string, correct: boolean, blank = false) {
  return blank ? 0 : correct ? 1 : type === "mc" ? -0.25 : 0;
}
