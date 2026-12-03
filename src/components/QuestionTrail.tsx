import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { lessons } from "../course";
import { lessonPath, type Update } from "../course-view";
import { recordQuestion, type Progress } from "../progress";
import {
  bankByTheme,
  themePriority,
  themes,
  type Source,
  type Theme,
} from "../question-bank";
import { plannedDates } from "../schedule";
import { isCorrect, optionOrder, type Answers } from "../study";
import { AnswerKey, QuestionInput } from "./Questions";

const filters = {
  oficiais: "Provas oficiais",
  espelho: "Espelho do simulado",
  treino: "Treino",
  todas: "Todas",
} as const;
type Filter = Source | "todas";

function Incidence({ theme }: { theme: Theme }) {
  const { appello1, appello2, simulado } = theme.incidencia;
  const priority = themePriority(theme.peso);
  return (
    <p className="theme-incidence">
      <span className="theme-priority">
        <span aria-hidden="true">{priority.dots}</span> {priority.label}
      </span>
      <span>
        Caiu {appello1 + appello2} {appello1 + appello2 === 1 ? "vez" : "vezes"}{" "}
        em 2025 · {simulado} no simulado
      </span>
    </p>
  );
}

export function QuestionTrail({ state }: { state: Progress }) {
  return (
    <section className="stack">
      <h1>Questões</h1>
      <ol className="theme-list">
        {themes.map((theme) => {
          const pool = bankByTheme.get(theme.id)!;
          const answered = pool.filter(
            (q) => state.questoes?.[q.id] !== undefined || state.erros[q.id],
          ).length;
          return (
            <li key={theme.id}>
              <Link
                className="card theme-link stack"
                to={`/questoes/${theme.id}`}
              >
                <h2>{theme.titulo}</h2>
                <p className="muted">
                  No cronograma · {plannedDates(theme.id)}
                </p>
                <Incidence theme={theme} />
                <div className="theme-progress">
                  <progress
                    value={answered}
                    max={pool.length}
                    aria-label={`Progresso em ${theme.titulo}`}
                  />
                  <span>
                    {answered}/{pool.length} respondidas
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function QuestionTheme({
  state,
  update,
}: {
  state: Progress;
  update: Update;
}) {
  const { id } = useParams();
  const theme = themes.find((t) => t.id === id);
  return theme ? (
    <ThemeSession key={theme.id} theme={theme} state={state} update={update} />
  ) : (
    <section className="card stack">
      <h1>Tema indisponível</h1>
      <Link to="/questoes">Voltar aos temas</Link>
    </section>
  );
}

function ThemeSession({
  theme,
  state,
  update,
}: {
  theme: Theme;
  state: Progress;
  update: Update;
}) {
  const [params, setParams] = useSearchParams();
  const classroom = params.get("modo") === "aula";
  const source = params.get("origem");
  const filter: Filter =
    source === "oficiais" || source === "espelho" || source === "treino"
      ? source
      : "todas";
  const [onlyMisses, setOnlyMisses] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const [answers, setAnswers] = useState<Answers>({});
  const pool = bankByTheme.get(theme.id)!;
  const [options] = useState(
    () => new Map(pool.map((question) => [question.id, optionOrder(question)])),
  );
  const feedback = useRef<HTMLDivElement>(null);
  const position = useRef<HTMLParagraphElement>(null);
  const list = pool.filter(
    (q) =>
      (filter === "todas" || q.source === filter) &&
      (!onlyMisses || state.erros[q.id]),
  );
  const index = Math.max(
    0,
    list.findIndex((q) => q.id === selectedId),
  );
  const question = list[index];
  const answer = question && answers[question.id];
  const locked = classroom || answer !== undefined;
  useEffect(() => {
    if (!classroom && answer !== undefined) feedback.current?.focus();
  }, [answer, classroom]);

  function navigate(to: number) {
    setSelectedId(list[to].id);
    position.current?.focus();
  }

  return (
    <section className={`stack${classroom ? " classroom" : ""}`}>
      <Link to="/questoes">← Todos os temas</Link>
      <header className="stack">
        <div className="row spread">
          <h1>{theme.titulo}</h1>
          <button
            type="button"
            className="primary"
            onClick={() =>
              setParams((next) => {
                if (classroom) next.delete("modo");
                else next.set("modo", "aula");
                return next;
              })
            }
          >
            {classroom ? "Sair do modo aula" : "Modo aula"}
          </button>
        </div>
        <Incidence theme={theme} />
        <p className="muted">No cronograma · {plannedDates(theme.id)}</p>
        {!classroom && (
          <div className="card stack">
            <h2>O que cai</h2>
            <ul>
              {theme.resumo.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <details>
              <summary>Lições teóricas</summary>
              <ul>
                {theme.licoes.map((id) => (
                  <li key={id}>
                    <Link to={lessonPath(id)}>
                      {lessons.find((l) => l.id === id)?.titulo_pt}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        )}
      </header>
      <div className="card stack">
        <div
          className="row theme-filters"
          role="group"
          aria-label="Filtrar por origem"
        >
          {(Object.keys(filters) as Filter[]).map((source) => (
            <button
              key={source}
              type="button"
              aria-pressed={filter === source}
              onClick={() => {
                setParams(
                  (next) => {
                    if (source === "todas") next.delete("origem");
                    else next.set("origem", source);
                    return next;
                  },
                  { replace: true },
                );
                setSelectedId(undefined);
              }}
            >
              {filters[source]}
            </button>
          ))}
        </div>
        <label className="row misses-filter">
          <input
            type="checkbox"
            checked={onlyMisses}
            onChange={(event) => {
              setOnlyMisses(event.target.checked);
              setSelectedId(undefined);
            }}
          />
          Só as que errei
        </label>
      </div>
      {question ? (
        <article className="card stack theme-question">
          <nav
            className="row spread question-nav"
            aria-label="Navegação das questões"
          >
            <button
              type="button"
              aria-label="Questão anterior"
              disabled={!index}
              onClick={() => navigate(index - 1)}
            >
              ◀
            </button>
            <p ref={position} tabIndex={-1} aria-live="polite">
              Questão {index + 1}/{list.length}
            </p>
            <button
              type="button"
              aria-label="Próxima questão"
              disabled={index + 1 === list.length}
              onClick={() => navigate(index + 1)}
            >
              ▶
            </button>
          </nav>
          <QuestionInput
            key={question.id}
            question={question}
            answer={answer}
            options={options.get(question.id)}
            immediate
            locked={locked}
            languageTabs
            onAnswer={(value) => {
              if (locked) return;
              setAnswers((previous) => ({ ...previous, [question.id]: value }));
              update((p) =>
                recordQuestion(p, question.id, isCorrect(question, value)),
              );
            }}
          />
          {locked && (
            <div ref={feedback} tabIndex={-1} key={question.id}>
              <AnswerKey
                question={question}
                answer={answer}
                review={classroom}
                expanded={classroom}
                resolutionLabel="Ver resolução"
              />
              {!classroom && onlyMisses && (
                <button
                  type="button"
                  onClick={() => {
                    setAnswers((previous) => ({
                      ...previous,
                      [question.id]: undefined,
                    }));
                    position.current?.focus();
                  }}
                >
                  Tentar de novo
                </button>
              )}
            </div>
          )}
        </article>
      ) : (
        <p className="card" role="status">
          Nenhuma questão nesta seleção.
        </p>
      )}
    </section>
  );
}
