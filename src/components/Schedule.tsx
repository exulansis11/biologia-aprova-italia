import { Link, useParams } from "react-router-dom";
import { lessons } from "../course";
import { lessonPath, type Update } from "../course-view";
import type { Progress } from "../progress";
import { themes } from "../question-bank";
import {
  completedTasks,
  contentEnd,
  dayMonth,
  daysUntilExam,
  dnaRnaThemes,
  examDate,
  finalSchedule,
  scheduleDay,
  scheduleTypes,
  scheduleWeeks,
  setTaskDone,
  taskDone,
} from "../schedule";

type Day = NonNullable<ReturnType<typeof scheduleDay>>;

function DailyActions({ day }: { day: Day }) {
  const isBlockReview = day.tipo === "revisao";
  const shortExam = day.data === "2026-12-23";

  return (
    <>
      <div className="row">
        {day.tema && (
          <>
            <Link className="button primary" to={`/questoes/${day.tema}`}>
              Abrir questões do tema
            </Link>
            <Link className="button" to={`/questoes/${day.tema}?modo=aula`}>
              Modo aula
            </Link>
          </>
        )}
        {day.tipo === "simulado" && (
          <Link className="button primary" to="/simulado?formato=prova">
            Formato prova (15 + 16)
          </Link>
        )}
        {shortExam && (
          <Link className="button primary" to="/simulado?bloco=dna-rna">
            Simulado curto de DNA/RNA
          </Link>
        )}
        {(day.tipo === "simulado" ||
          isBlockReview ||
          day.data === "2027-01-10") && (
          <Link
            className="button"
            to={isBlockReview ? "/erros?bloco=dna-rna" : "/erros"}
          >
            Caderno de erros
          </Link>
        )}
        {day.tipo === "tema" && day.licoes[0] && (
          <Link className="button" to={lessonPath(day.licoes[0])}>
            Abrir lição
          </Link>
        )}
      </div>
      {day.tipo === "tema" && day.licoes.length > 1 && (
        <details>
          <summary>Lições complementares</summary>
          <ul>
            {day.licoes.slice(1).map((id) => (
              <li key={id}>
                <Link to={lessonPath(id)}>
                  {lessons.find((lesson) => lesson.id === id)?.titulo_pt}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
      {day.tipo === "leve" && !!day.licoes.length && (
        <ul>
          {day.licoes.map((id) => (
            <li key={id}>
              {lessons.find((lesson) => lesson.id === id)?.titulo_pt}
              {" · "}
              <Link to={lessonPath(id, "flashcards")}>Flashcards</Link>
              {day.data !== "2027-01-01" && (
                <>
                  {" · "}
                  <Link to={lessonPath(id, "vocabulario")}>Italiano</Link>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {isBlockReview && !shortExam && (
        <ul>
          {themes
            .filter((theme) => dnaRnaThemes.includes(theme.id))
            .map((theme) => (
              <li key={theme.id}>
                <Link to={`/questoes/${theme.id}?origem=oficiais`}>
                  {theme.titulo}
                </Link>
              </li>
            ))}
        </ul>
      )}
    </>
  );
}

export function ScheduleToday({
  state,
  update,
  today,
}: {
  state: Progress;
  update: Update;
  today: string;
}) {
  const { date } = useParams();
  const selected = date ?? today;
  const day = scheduleDay(selected);
  const remaining = daysUntilExam(today);
  const firstAppello = scheduleDay("2026-12-10")!;
  const overdue = finalSchedule.filter(
    (item) =>
      item.data < today && completedTasks(state, item) < item.tarefas.length,
  );
  return (
    <section className="stack">
      <h1>
        {selected === today
          ? "Hoje"
          : day
            ? `Tarefas de ${dayMonth(selected)}`
            : "Tarefas do dia"}
      </h1>
      <div className="card stack">
        <div className="row spread">
          <strong>Appello de {examDate.split("-").reverse().join("/")}</strong>
          <span>
            {remaining > 0
              ? `Faltam ${remaining} ${remaining === 1 ? "dia" : "dias"}`
              : remaining === 0
                ? "A prova é hoje"
                : "Data da prova já passou"}
          </span>
        </div>
        {selected !== firstAppello.data && (
          <p>
            <Link to={`/hoje/${firstAppello.data}`}>
              {dayMonth(firstAppello.data)} · {firstAppello.titulo}
            </Link>
          </p>
        )}
      </div>
      {overdue.length > 0 && (
        <p className="card">
          <strong className="late">Atrasado</strong> · {overdue.length}
          {overdue.length === 1
            ? " dia com tarefas abertas"
            : " dias com tarefas abertas"}
          .{" "}
          <Link to={`/hoje/${overdue[0].data}`}>
            Retomar {dayMonth(overdue[0].data)}
          </Link>
        </p>
      )}
      {day ? (
        <article className={`card stack schedule-day schedule-${day.tipo}`}>
          <header className="stack">
            <p className="schedule-type">
              <time dateTime={day.data}>{dayMonth(day.data)}</time> ·{" "}
              {scheduleTypes[day.tipo]}
            </p>
            <h2>{day.titulo}</h2>
          </header>
          <h3>Foco</h3>
          <ul>
            {day.foco.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>
          <fieldset className="schedule-tasks">
            <legend>
              Tarefas
              {day.meta_questoes > 0 &&
                ` · Meta de ${day.meta_questoes} questões`}
            </legend>
            {day.tarefas.map((task, index) => (
              <label key={task}>
                <input
                  type="checkbox"
                  checked={taskDone(state, day.data, index)}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    update((progress) =>
                      setTaskDone(progress, day.data, index, checked),
                    );
                  }}
                />
                {task}
              </label>
            ))}
          </fieldset>
          <DailyActions day={day} />
        </article>
      ) : (
        <p className="card">
          {date
            ? "Data fora do cronograma."
            : today < finalSchedule[0].data
              ? "A trilha começa em 03/12."
              : "A trilha terminou em 11/01."}
        </p>
      )}
      <div className="row">
        <Link to="/cronograma">Ver cronograma</Link>
        {selected !== today && <Link to="/hoje">Voltar para Hoje</Link>}
      </div>
    </section>
  );
}

const totalTasks = finalSchedule.reduce(
  (total, day) => total + day.tarefas.length,
  0,
);

export function ScheduleTimeline({
  state,
  today,
}: {
  state: Progress;
  today: string;
}) {
  const done = finalSchedule.reduce(
    (total, day) => total + completedTasks(state, day),
    0,
  );
  return (
    <section className="stack">
      <header className="stack">
        <h1>Cronograma</h1>
        <div className="row spread">
          <p className="schedule-deadline">
            Conteúdo fecha em {dayMonth(contentEnd)}
          </p>
          <a
            className="button"
            href={import.meta.env.BASE_URL + "listas/cronograma.html"}
            target="_blank"
            rel="noopener"
          >
            Imprimir cronograma
          </a>
        </div>
        <div className="theme-progress">
          <progress
            aria-label="Tarefas do cronograma concluídas"
            value={done}
            max={totalTasks}
          />
          <span>
            {Math.round((100 * done) / totalTasks)}% concluído · {done}/
            {totalTasks} tarefas
          </span>
        </div>
      </header>
      {scheduleWeeks.map((week) => {
        const first = week[0].data;
        return (
          <section key={first} className="stack schedule-week">
            <h2>
              {dayMonth(first)}
              {week.length > 1 && ` a ${dayMonth(week[week.length - 1].data)}`}
            </h2>
            <ol className="schedule-week-days">
              {week.map((day) => {
                const done = completedTasks(state, day);
                const pending = done < day.tarefas.length;
                const current = day.data === today;
                const dailyPath = `/hoje/${day.data}`;
                return (
                  <li
                    key={day.data}
                    className={`card schedule-day schedule-${day.tipo}`}
                    aria-current={current ? "date" : undefined}
                  >
                    <div className="row spread">
                      <p className="schedule-type">
                        <time dateTime={day.data}>{dayMonth(day.data)}</time> ·{" "}
                        {scheduleTypes[day.tipo]}
                      </p>
                      {current && <strong>Hoje</strong>}
                      {pending && day.data < today && (
                        <strong className="late">Atrasado</strong>
                      )}
                    </div>
                    <Link
                      className="schedule-day-title"
                      to={day.tema ? `/questoes/${day.tema}` : dailyPath}
                    >
                      {day.titulo}
                    </Link>
                    <p className="schedule-day-status">
                      {day.tema ? (
                        <Link
                          to={dailyPath}
                          aria-label={`Tarefas de ${dayMonth(day.data)}, ${done} de ${day.tarefas.length} concluídas`}
                        >
                          Tarefas ({done}/{day.tarefas.length})
                        </Link>
                      ) : (
                        `Tarefas (${done}/${day.tarefas.length})`
                      )}
                    </p>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </section>
  );
}
