import { useEffect, useRef, useState } from "react";
import type { Question } from "../course";
import {
  filterQuiz,
  isCorrect,
  optionOrder,
  quizFilters,
  type Answer,
} from "../study";
import { Rich } from "./Preferences";

const truthLabel = (value: boolean, italian = false) =>
  value ? (italian ? "Vero" : "Verdadeiro") : "Falso";

export function AnswerKey({
  question,
  answer,
  review = false,
  expanded = false,
  resolutionLabel = "Resolução detalhada",
}: {
  question: Question;
  answer?: Answer;
  review?: boolean;
  expanded?: boolean;
  resolutionLabel?: string;
}) {
  const correct = isCorrect(question, answer);
  const blank = answer === undefined || answer === "";
  return (
    <section className="feedback stack" aria-label="Correção">
      <p className={correct || review ? "correct" : "incorrect"}>
        <strong>
          {review
            ? "Gabarito"
            : correct
              ? "Resposta correta"
              : blank
                ? "Sem resposta"
                : "Resposta incorreta"}
        </strong>
      </p>
      {question.tipo === "ordem" ? (
        <ol>
          {question.opts.map((opt) => (
            <li key={opt}>
              <Rich text={opt} />
            </li>
          ))}
        </ol>
      ) : question.tipo === "vf" ? (
        <p>{truthLabel(question.correta)}</p>
      ) : (
        <p>
          <Rich
            text={
              question.tipo === "cp"
                ? question.acc[0]
                : question.opts[question.correta ?? 0]
            }
          />
        </p>
      )}
      <p>
        <Rich text={question.ex} />
      </p>
      <details open={expanded || undefined}>
        <summary>{resolutionLabel}</summary>
        <ol>
          {question.exp.map((step) => (
            <li key={step}>
              <Rich text={step} />
            </li>
          ))}
        </ol>
        {question.pegadinha && (
          <p>
            <strong>Pegadinha.</strong> <Rich text={question.pegadinha} />
          </p>
        )}
        {(question.palavra_it ||
          (question.tipo === "cp" && question.acc_it?.[0])) && (
          <p>
            <strong>Em italiano</strong>{" "}
            <em className="italian-term" lang="it">
              {question.palavra_it ??
                (question.tipo === "cp" && question.acc_it?.[0])}
            </em>
          </p>
        )}
      </details>
    </section>
  );
}

export function QuestionInput({
  question,
  answer,
  onAnswer,
  immediate,
  locked = false,
  options,
  italianByDefault = false,
  languageTabs = false,
}: {
  question: Question;
  answer?: Answer;
  onAnswer: (answer: Answer) => void;
  immediate?: boolean;
  locked?: boolean;
  options?: number[];
  italianByDefault?: boolean;
  languageTabs?: boolean;
}) {
  const [italian, setItalian] = useState(
    italianByDefault && Boolean(question.q_it),
  );
  const prompt = italian ? question.q_it : question.q;
  const alternateOptions =
    (question.tipo === "mc" || question.tipo === "ordem") && italian
      ? question.opts_it
      : undefined;
  const option = (text: string, index: number) => (
    <span lang={alternateOptions ? "it" : undefined}>
      {alternateOptions && question.ordem_original !== undefined ? (
        alternateOptions[index]
      ) : (
        <Rich text={alternateOptions?.[index] ?? text} />
      )}
    </span>
  );
  const [initial] = useState(() => options ?? optionOrder(question));
  const [draft, setDraft] = useState(typeof answer === "string" ? answer : "");
  const [arrangement, setArrangement] = useState<number[]>(
    Array.isArray(answer) ? answer : initial,
  );
  const [focus, setFocus] = useState<{ item: number; delta: number }>();
  const orderList = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (!focus) return;
    const row = orderList.current?.querySelector(
      '[data-item="' + focus.item + '"]',
    );
    const preferred = row?.querySelector<HTMLButtonElement>(
      '[data-delta="' + focus.delta + '"]',
    );
    (preferred?.disabled
      ? row?.querySelector<HTMLButtonElement>("button:enabled")
      : preferred
    )?.focus();
  }, [focus]);
  function move(index: number, delta: number) {
    const destination = index + delta;
    if (destination < 0 || destination >= arrangement.length) return;
    const next = (
      immediate ? arrangement : Array.isArray(answer) ? answer : initial
    ).slice();
    [next[index], next[destination]] = [next[destination], next[index]];
    setArrangement(next);
    setFocus({ item: next[destination], delta });
    if (!immediate) onAnswer(next);
  }
  return (
    <div className="stack">
      {languageTabs && question.q_it && (
        <div
          className="row question-languages"
          role="group"
          aria-label="Idioma da questão"
        >
          <button
            type="button"
            aria-pressed={!italian}
            onClick={() => setItalian(false)}
          >
            Português
          </button>
          <button
            type="button"
            aria-pressed={italian}
            onClick={() => setItalian(true)}
          >
            Italiano
          </button>
        </div>
      )}
      {italian && question.ordem_original !== undefined && (
        <small className="exam-original">Texto original da prova</small>
      )}
      <h3 className="prompt" lang={italian ? "it" : undefined}>
        {italian && question.ordem_original !== undefined ? (
          prompt
        ) : (
          <Rich text={prompt} />
        )}
      </h3>
      {!languageTabs && question.q_it && (
        <div>
          <button type="button" onClick={() => setItalian(!italian)}>
            {italian ? "Ver em português" : "Ver em italiano"}
          </button>
        </div>
      )}
      {(question.fonte || question.origem) && (
        <small className="muted">{question.fonte ?? question.origem}</small>
      )}
      {question.tipo === "mc" ? (
        <div className="stack options">
          {initial.map((i, position) => (
            <button
              type="button"
              key={i}
              className={
                locked && isCorrect(question, i)
                  ? "right"
                  : locked && answer === i
                    ? "wrong"
                    : ""
              }
              aria-pressed={answer === i}
              disabled={locked}
              onClick={() => onAnswer(i)}
            >
              <b aria-hidden="true">{String.fromCharCode(65 + position)}</b>
              {option(question.opts[i], i)}
            </button>
          ))}
        </div>
      ) : question.tipo === "vf" ? (
        <div
          className="row options"
          role="group"
          aria-label="Verdadeiro ou falso"
        >
          {[true, false].map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={answer === value}
              className={
                locked && isCorrect(question, value)
                  ? "right"
                  : locked && answer === value
                    ? "wrong"
                    : ""
              }
              disabled={locked}
              onClick={() => onAnswer(value)}
            >
              <span lang={italian ? "it" : undefined}>
                {truthLabel(value, italian)}
              </span>
            </button>
          ))}
        </div>
      ) : question.tipo === "cp" ? (
        <form
          className="row"
          onSubmit={(event) => {
            event.preventDefault();
            if (immediate && draft.trim()) onAnswer(draft);
          }}
        >
          <label className="stack">
            {italianByDefault
              ? "Complete em italiano"
              : question.acc_it
                ? "Resposta em português ou italiano"
                : "Resposta em português"}
            <input
              value={
                immediate ? draft : typeof answer === "string" ? answer : ""
              }
              disabled={locked}
              required
              autoComplete="off"
              spellCheck={italianByDefault ? false : undefined}
              lang={italianByDefault ? "it" : undefined}
              onChange={(event) => {
                setDraft(event.target.value);
                if (!immediate) onAnswer(event.target.value);
              }}
            />
          </label>
          {immediate && (
            <button type="submit" className="primary" disabled={locked}>
              Responder
            </button>
          )}
        </form>
      ) : (
        <>
          <ol
            ref={orderList}
            className="stack order"
            aria-label="Ordem das etapas"
          >
            {(immediate
              ? arrangement
              : Array.isArray(answer)
                ? answer
                : initial
            ).map((item, index) => (
              <li key={item} data-item={item}>
                {option(question.opts[item], item)}
                <div className="row">
                  <button
                    type="button"
                    data-delta="-1"
                    aria-label={`Subir etapa ${index + 1}`}
                    onClick={() => move(index, -1)}
                    disabled={locked || index === 0}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    data-delta="1"
                    aria-label={`Descer etapa ${index + 1}`}
                    onClick={() => move(index, 1)}
                    disabled={locked || index === arrangement.length - 1}
                  >
                    ↓
                  </button>
                </div>
              </li>
            ))}
          </ol>
          {immediate && (
            <button
              type="button"
              className="primary"
              disabled={locked}
              onClick={() => onAnswer(arrangement)}
            >
              Corrigir ordem
            </button>
          )}
        </>
      )}
    </div>
  );
}
export function Quiz({
  questions,
  title,
  onAttempt,
  onFinish,
  last,
  showFilters = false,
}: {
  questions: Question[];
  title: string;
  onAttempt: (question: Question, correct: boolean) => void;
  onFinish?: (grade: { certas: number; total: number }) => void;
  last?: { certas: number; total: number };
  showFilters?: boolean;
}) {
  const [filter, setFilter] = useState<keyof typeof quizFilters>("todas");
  const [session, setSession] = useState<Question[]>();
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answer, setAnswer] = useState<Answer>();
  const panel = useRef<HTMLDivElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (answer !== undefined) feedback.current?.focus();
  }, [answer]);
  const current = session?.[index];
  const available = filterQuiz(questions, filter);
  const grade =
    session && !current ? { certas: correct, total: session.length } : last;
  function start() {
    setSession(available);
    setCorrect(0);
    setIndex(0);
    setAnswer(undefined);
    panel.current?.focus();
  }
  return (
    <section className="card stack">
      <h2>{title}</h2>
      {showFilters && (
        <div
          className="row"
          role="group"
          aria-label="Filtrar questões por origem"
        >
          {(Object.keys(quizFilters) as (keyof typeof quizFilters)[]).map(
            (key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => {
                  if (key === filter) return;
                  setFilter(key);
                  setSession(undefined);
                  setAnswer(undefined);
                }}
              >
                {quizFilters[key]}
              </button>
            ),
          )}
        </div>
      )}
      <div className="stack" ref={panel} tabIndex={-1}>
        {!current ? (
          <>
            {grade && (
              <p>
                {session ? "Nota" : "Última nota"}{" "}
                <strong>
                  {grade.certas}/{grade.total}
                </strong>
              </p>
            )}
            <button
              className="primary"
              disabled={!available.length}
              onClick={start}
            >
              {grade ? "Refazer quiz" : "Começar quiz"}
            </button>
            {showFilters && !available.length && (
              <p role="status">Nenhuma questão nesta seleção.</p>
            )}
          </>
        ) : (
          <>
            <p className="muted">
              Questão {index + 1}/{session!.length} · {correct} acertos ·{" "}
              {current.nivel}
            </p>
            <QuestionInput
              key={current.id}
              question={current}
              answer={answer}
              immediate
              locked={answer !== undefined}
              onAnswer={(value) => {
                if (answer !== undefined) return;
                setAnswer(value);
                const passed = isCorrect(current, value);
                if (passed) setCorrect(correct + 1);
                onAttempt(current, passed);
              }}
            />
            {answer !== undefined && (
              <>
                <div ref={feedback} tabIndex={-1}>
                  <AnswerKey question={current} answer={answer} />
                </div>
                <button
                  className="primary"
                  onClick={() => {
                    if (index + 1 === session!.length)
                      onFinish?.({ certas: correct, total: session!.length });
                    setIndex(index + 1);
                    setAnswer(undefined);
                    panel.current?.focus();
                  }}
                >
                  {index + 1 === session!.length
                    ? "Ver nota"
                    : "Próxima questão"}
                </button>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
