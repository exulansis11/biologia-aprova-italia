import data from "./data/cronograma-final.json";
import type { Progress } from "./progress";

export const scheduleTypes = {
  tema: "Tema",
  revisao: "Revisão",
  simulado: "Simulado",
  leve: "Estudo leve",
  prova: "Prova",
} as const;

type ScheduleDay = {
  data: string;
  tipo: keyof typeof scheduleTypes;
  tema?: string;
  titulo: string;
  titulo_it: string;
  foco: string[];
  tarefas: string[];
  licoes: string[];
  meta_questoes: number;
};

export const finalSchedule = data as ScheduleDay[];
export const examDate = finalSchedule.find((day) => day.tipo === "prova")!.data;
const themeDays = finalSchedule.filter((day) => day.tipo === "tema");
export const contentEnd = themeDays[themeDays.length - 1].data;
export const dnaRnaThemes = [
  "t-dna-cromatina",
  "t-replicazione",
  "t-trascrizione",
  "t-traduzione",
];

const daysByDate = new Map(finalSchedule.map((day) => [day.data, day]));
export const scheduleDay = (date: string) => daysByDate.get(date);
export const dayMonth = (date: string) =>
  date.slice(5).split("-").reverse().join("/");
export const daysUntilExam = (today: string) =>
  (Date.parse(examDate) - Date.parse(today)) / 86_400_000;

export const scheduleWeeks: ScheduleDay[][] = [];
for (const day of finalSchedule) {
  if (!scheduleWeeks.length || new Date(day.data).getUTCDay() === 1)
    scheduleWeeks.push([]);
  scheduleWeeks[scheduleWeeks.length - 1].push(day);
}

export function plannedDates(theme: string) {
  const dates = finalSchedule.filter((day) => day.tema === theme);
  if (!dates.length) return "";
  const start = dayMonth(dates[0].data);
  return dates.length === 1
    ? start
    : `${start} a ${dayMonth(dates[dates.length - 1].data)}`;
}

export const taskDone = (state: Progress, date: string, index: number) =>
  state.cronograma?.[date]?.[index] === true;

export const completedTasks = (state: Progress, day: ScheduleDay) =>
  day.tarefas.filter((_, index) => taskDone(state, day.data, index)).length;

export function setTaskDone(
  state: Progress,
  date: string,
  index: number,
  done: boolean,
) {
  const tasks = ((state.cronograma ??= {})[date] ??= {});
  tasks[index] = done;
}
