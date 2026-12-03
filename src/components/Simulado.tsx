import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { courseQuestions, modules } from "../course";
import { recordQuestion, type Progress } from "../progress";
import {
  gradeExam,
  isCorrect,
  optionOrder,
  sampleExam,
  sampleDnaRnaExam,
  sampleExamFormat,
  type Answers,
  type CourseQuestion,
} from "../study";
import type { Update } from "../course-view";
import { AnswerKey, QuestionInput } from "./Questions";

type Format = "geral" | "prova" | "dna-rna";
const duration = { geral: 50, prova: 50, "dna-rna": 20 };

type Session = {
  list: CourseQuestion[];
  options: number[][];
  end: number;
  format: Format;
};
export function Simulado({
  state,
  update,
  visible,
}: {
  state: Progress;
  update: Update;
  visible: boolean;
}) {
  const [params] = useSearchParams();
  const shortExam = params.get("bloco") === "dna-rna";
  const fullExam = params.get("formato") === "prova";
  const [session, setSession] = useState<Session>();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [remaining, setRemaining] = useState(3000);
  const [result, setResult] = useState<ReturnType<typeof gradeExam>>();
  const delivered = useRef(false);
  const latest = useRef(answers);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (visible) heading.current?.focus();
  }, [visible, index, !!result]);
  useEffect(() => {
    if (!session || result) return;
    const tick = () => {
      const time = Math.max(0, Math.ceil((session.end - Date.now()) / 1000));
      setRemaining(time);
      if (!time) deliver(session);
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [session, result]);
  function deliver(current: Session) {
    if (delivered.current) return;
    delivered.current = true;
    const submitted = latest.current;
    const score = gradeExam(current.list, submitted);
    const now = new Date();
    setResult(score);
    update((progress) => {
      progress.sims.push({
        ...score,
        id: String(now.getTime()),
        quando: now.toISOString(),
      });
      for (const question of current.list) {
        const answer = submitted[question.id];
        if (
          answer !== undefined &&
          !(typeof answer === "string" && !answer.trim())
        )
          recordQuestion(progress, question.id, isCorrect(question, answer));
      }
    });
  }
  function start(format: Format) {
    const list =
      format === "dna-rna"
        ? sampleDnaRnaExam()
        : format === "prova"
          ? sampleExamFormat()
          : sampleExam();
    const seconds = duration[format] * 60;
    delivered.current = false;
    latest.current = {};
    setAnswers({});
    setIndex(0);
    setRemaining(seconds);
    setResult(undefined);
    setSession({
      list,
      format,
      options: list.map(optionOrder),
      end: Date.now() + seconds * 1000,
    });
  }
  if (session && result)
    return (
      <section className="stack">
        <h1 ref={heading} tabIndex={-1}>
          Correção do simulado
        </h1>
        <div className="card stack">
          <h2>
            Nota {result.nota.toLocaleString("pt-BR")}/{session.list.length}
          </h2>
          <p>
            {result.certas} certas · {result.erradas} erradas · {result.branco}{" "}
            em branco
          </p>
          {Object.entries(result.porModulo).map(([id, count]) => (
            <p key={id}>
              <span>{modules.find((m) => m.id === id)?.titulo_pt}</span> ·{" "}
              {count} sem acerto
            </p>
          ))}
          <button onClick={() => setSession(undefined)}>
            Voltar ao histórico
          </button>
        </div>
        {session.list.map((q, i) => (
          <details key={q.id} className="card">
            <summary>Questão {i + 1}</summary>
            <QuestionInput
              question={q}
              italianByDefault={session.format !== "geral"}
              answer={answers[q.id]}
              options={session.options[i]}
              onAnswer={() => {}}
              locked
            />
            <AnswerKey
              question={q}
              answer={
                typeof answers[q.id] === "string" &&
                !String(answers[q.id]).trim()
                  ? undefined
                  : answers[q.id]
              }
            />
          </details>
        ))}
      </section>
    );
  if (session) {
    const q = session.list[index];
    return (
      <section className="stack">
        <h1 ref={heading} tabIndex={-1}>
          Simulado
        </h1>
        <div className="card stack">
          <div className="row spread">
            <p>
              Questão {index + 1}/{session.list.length}
            </p>
            <time aria-label="Tempo restante" className="clock">
              {Math.floor(remaining / 60)}:
              {String(remaining % 60).padStart(2, "0")}
            </time>
          </div>
          <QuestionInput
            key={q.id}
            question={q}
            italianByDefault={session.format !== "geral"}
            answer={answers[q.id]}
            options={session.options[index]}
            onAnswer={(answer) => {
              latest.current = { ...latest.current, [q.id]: answer };
              setAnswers(latest.current);
            }}
          />
          <div className="row">
            <button onClick={() => setIndex(index - 1)} disabled={index === 0}>
              ← Anterior
            </button>
            <button
              onClick={() => setIndex(index + 1)}
              disabled={index + 1 === session.list.length}
            >
              Próxima →
            </button>
            <button
              onClick={() => {
                latest.current = { ...latest.current, [q.id]: undefined };
                setAnswers(latest.current);
              }}
            >
              Deixar em branco
            </button>
          </div>
        </div>
        <nav className="row exam-nav" aria-label="Questões do simulado">
          {session.list.map((question, i) => (
            <button
              key={question.id}
              aria-label={`Questão ${i + 1}${answers[question.id] !== undefined && answers[question.id] !== "" ? ", respondida" : ""}`}
              className={
                answers[question.id] !== undefined &&
                answers[question.id] !== ""
                  ? "answered"
                  : ""
              }
              aria-current={index === i ? "step" : undefined}
              onClick={() => setIndex(i)}
            >
              {i + 1}
            </button>
          ))}
        </nav>
        <button
          className="primary"
          onClick={() => {
            if (window.confirm("Entregar o simulado e abrir a correção?"))
              deliver(session);
          }}
        >
          Entregar simulado
        </button>
      </section>
    );
  }
  return (
    <section className="stack">
      <h1>
        {shortExam
          ? "Simulado curto de DNA/RNA"
          : fullExam
            ? "Simulado em formato prova"
            : "Simulado"}
      </h1>
      <div className="card stack">
        {shortExam ? (
          <>
            <p>
              10 questões em {duration["dna-rna"]} minutos, com 5 de múltipla
              escolha e 5 de completar. O sorteio usa apenas os temas de DNA e
              RNA.
            </p>
            <button className="primary" onClick={() => start("dna-rna")}>
              Iniciar simulado curto
            </button>
          </>
        ) : (
          <>
            {!fullExam && (
              <>
                <p>
                  31 questões em 50 minutos. A seleção prioriza 21 de múltipla
                  escolha ou verdadeiro/falso e 10 de completar.
                </p>
                {courseQuestions.length < 31 && (
                  <p role="status">
                    O banco tem {courseQuestions.length} questões. O simulado
                    usa todas as disponíveis.
                  </p>
                )}
                <button
                  className="primary"
                  disabled={!courseQuestions.length}
                  onClick={() => start("geral")}
                >
                  Iniciar simulado
                </button>
              </>
            )}
            <p>
              15 questões de múltipla escolha e 16 de completar em 50 minutos. A
              prova começa em italiano e sorteia por incidência dos temas, com
              questões oficiais e espelhos. Digite uma palavra, sigla ou número
              nas lacunas.
            </p>
            <button
              className={fullExam ? "primary" : undefined}
              onClick={() => start("prova")}
            >
              Formato prova (15 + 16)
            </button>
          </>
        )}
        <p className="muted">
          +1 por acerto, −0,25 por erro de múltipla escolha e 0 nos demais
          casos.
        </p>
        {(shortExam || fullExam) && (
          <Link to="/simulado">Ver outros simulados</Link>
        )}
      </div>
      <div className="card stack">
        <h2>Histórico</h2>
        {state.sims.length ? (
          <ul>
            {state.sims
              .slice()
              .reverse()
              .map((s) => (
                <li key={s.id}>
                  {new Date(s.quando).toLocaleDateString("pt-BR")} · nota{" "}
                  {s.nota.toLocaleString("pt-BR")} · {s.certas} certas,{" "}
                  {s.erradas} erradas, {s.branco} em branco
                </li>
              ))}
          </ul>
        ) : (
          <p>Nenhum simulado registrado.</p>
        )}
      </div>
    </section>
  );
}
