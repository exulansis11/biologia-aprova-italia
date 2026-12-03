import { useCallback, useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { courseQuestions, guides, lessons, localDate, modules } from "./course";
import {
  CourseCatalog,
  CourseHome,
  Deck,
  LessonPage,
  lessonPath,
  type Update,
} from "./course-view";
import {
  recordQuestion,
  exportProgress,
  importProgress,
  progressKey,
  readProgress,
  writeLocal,
  type Progress,
} from "./progress";
import { Rich } from "./components/Preferences";
import { Credits } from "./components/Images";
import { AnswerKey, QuestionInput, Quiz } from "./components/Questions";
import { QuestionTheme, QuestionTrail } from "./components/QuestionTrail";
import { questionBank } from "./question-bank";
import { Simulado } from "./components/Simulado";
import { InstallButton } from "./components/PWA";
import { ScenePage } from "./three/ScenePage";
import { shuffle } from "./study";
import { ScheduleToday, ScheduleTimeline } from "./components/Schedule";
import { dnaRnaThemes } from "./schedule";

export const routes = [
  ["questoes", "Questões"],
  ["curso", "Curso"],
  ["hoje", "Hoje"],
  ["3d", "3D"],
  ["quiz", "Quiz"],
  ["simulado", "Simulado"],
  ["flashcards", "Flashcards"],
  ["erros", "Caderno de erros"],
  ["cronograma", "Cronograma"],
  ["progresso", "Meu progresso"],
  ["creditos", "Créditos"],
];

function GeneralQuiz({
  onAttempt,
}: {
  onAttempt: (question: { id: string }, correct: boolean) => void;
}) {
  const [module, setModule] = useState("");
  const [questions, setQuestions] = useState(() => shuffle(courseQuestions));
  return (
    <section className="stack">
      <h1>Quiz</h1>
      <label className="card stack">
        Módulo
        <select
          value={module}
          onChange={(event) => {
            const id = event.target.value;
            setModule(id);
            setQuestions(
              shuffle(
                courseQuestions.filter(
                  (question) => !id || question.module === id,
                ),
              ),
            );
          }}
        >
          <option value="">Geral</option>
          {modules.map((m) => (
            <option
              key={m.id}
              value={m.id}
              disabled={!courseQuestions.some((q) => q.module === m.id)}
            >
              {m.titulo_pt}
            </option>
          ))}
        </select>
      </label>
      <Quiz
        key={module}
        title={module ? "Quiz por módulo" : "Quiz geral"}
        questions={questions}
        onAttempt={onAttempt}
      />
    </section>
  );
}
function AllCards({ state, update }: { state: Progress; update: Update }) {
  const ready = lessons.filter((l) => l.status === "pronta" && guides[l.id]);
  const [lesson, setLesson] = useState(ready[0]?.id ?? "");
  return (
    <section className="stack">
      <h1>Flashcards</h1>
      {lesson && (
        <>
          <label className="card stack">
            Lição
            <select
              value={lesson}
              onChange={(event) => setLesson(event.target.value)}
            >
              {ready.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.titulo_pt}
                </option>
              ))}
            </select>
          </label>
          <Deck
            key={lesson}
            guide={guides[lesson]}
            state={state}
            update={update}
          />
        </>
      )}
    </section>
  );
}
function ErrorBook({ state }: { state: Progress }) {
  const { search } = useLocation();
  const dnaRna = new URLSearchParams(search).get("bloco") === "dna-rna";
  const misses = questionBank
    .filter(
      (q) => state.erros[q.id] && (!dnaRna || dnaRnaThemes.includes(q.tema)),
    )
    .sort((a, b) =>
      state.erros[b.id].ultima.localeCompare(state.erros[a.id].ultima),
    );
  return (
    <section className="stack">
      <h1>{dnaRna ? "Caderno de erros — DNA e RNA" : "Caderno de erros"}</h1>
      {dnaRna && <Link to="/erros">Ver erros de todos os temas</Link>}
      {!misses.length && (
        <p className="card">
          {dnaRna
            ? "Nenhum erro registrado nos temas de DNA e RNA."
            : "Os erros da trilha de questões, dos quizzes e dos simulados aparecem aqui."}
        </p>
      )}
      {misses.map((q) => (
        <details className="card" key={q.id}>
          <summary>
            <Rich text={q.q} />
          </summary>
          <p>
            {state.erros[q.id].n} erro(s) registrados ·{" "}
            {q.fonte ? (
              <Link to={`/questoes/${q.tema}`}>Rever o tema</Link>
            ) : (
              <Link to={lessonPath(q.lesson) + "?secao=" + q.secao}>
                Rever seção do guia
              </Link>
            )}
          </p>
          {q.q_it && <QuestionInput question={q} locked onAnswer={() => {}} />}
          <AnswerKey question={q} review />
        </details>
      ))}
    </section>
  );
}
function ProgressPage({
  state,
  replace,
  saved,
}: {
  state: Progress;
  replace: (value: Progress) => void;
  saved: boolean;
}) {
  const [message, setMessage] = useState("");
  function download() {
    const url = URL.createObjectURL(
      new Blob([exportProgress(state)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "biologia-progresso.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function share() {
    try {
      const file = new File(
        [exportProgress(state)],
        "biologia-progresso.json",
        { type: "application/json" },
      );
      if (
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          files: [file],
          title: "Meu progresso em Biologia",
        });
        setMessage("Progresso compartilhado.");
        return;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
    download();
    setMessage(
      "Arquivo baixado. Envie-o ao professor pelo canal que você usa com ele.",
    );
  }
  return (
    <section className="stack">
      <h1>Meu progresso</h1>
      <div className="card stack">
        <p>
          {saved
            ? "O progresso fica neste navegador."
            : "O navegador bloqueou a gravação. Exporte o progresso para guardar uma cópia."}
        </p>
        <div className="row">
          <button className="primary" onClick={share}>
            Enviar progresso ao professor
          </button>
          <button
            onClick={() => {
              download();
              setMessage("Cópia exportada.");
            }}
          >
            Exportar progresso em JSON
          </button>
        </div>
        <label className="stack">
          Importar progresso (substitui os dados atuais)
          <input
            type="file"
            accept=".json,application/json"
            onChange={async (event) => {
              const input = event.currentTarget;
              const file = input.files?.[0];
              if (!file) return;
              try {
                const progress = importProgress(await file.text());
                if (
                  window.confirm(
                    "Substituir o progresso deste navegador pelo arquivo?",
                  )
                ) {
                  replace(progress);
                  setMessage("Progresso importado.");
                }
              } catch {
                setMessage(
                  "Arquivo inválido. O progresso atual foi preservado.",
                );
              } finally {
                input.value = "";
              }
            }}
          />
        </label>
        <p role="status">{message}</p>
      </div>
      <CourseCatalog state={state} />
    </section>
  );
}
export default function App({
  initialProgress,
  date: fixedDate,
}: {
  initialProgress?: Progress;
  date?: string;
}) {
  const [state, setState] = useState(() => initialProgress ?? readProgress());
  const [saved, setSaved] = useState(true);
  const { pathname, search } = useLocation();
  const guideSection = new URLSearchParams(search).get("secao");
  const simVisible = pathname.replace(/\/$/, "") === "/simulado";
  const [simVisited, setSimVisited] = useState(false);
  useEffect(() => {
    if (simVisible) setSimVisited(true);
  }, [simVisible]);
  const today = fixedDate ?? localDate();
  const update: Update = useCallback(
    (change) =>
      setState((previous) => {
        const next = structuredClone(previous);
        change(next);
        return next;
      }),
    [],
  );
  useEffect(() => {
    setSaved(writeLocal(progressKey, state));
  }, [state]);
  useEffect(() => {
    if (guideSection === null) window.scrollTo(0, 0);
  }, [pathname, guideSection]);
  const onAttempt = (question: { id: string }, correct: boolean) =>
    update((p) => recordQuestion(p, question.id, correct));
  return (
    <>
      <button
        className="skip"
        onClick={() => document.getElementById("main")?.focus()}
      >
        Ir para o conteúdo
      </button>
      <header className="site-header">
        <div className="wrap">
          <div className="row spread header-top">
            <Link className="brand" to="/">
              Biologia <span>Aprova Itália</span>
            </Link>
            <InstallButton />
          </div>
          <nav className="primary-nav" aria-label="Menu principal">
            {routes.map(([path, label]) => (
              <NavLink
                key={path}
                to={path === "questoes" && pathname === "/" ? "/" : "/" + path}
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="wrap main" tabIndex={-1} id="main">
        <Routes>
          <Route path="/" element={<QuestionTrail state={state} />} />
          <Route path="/questoes" element={<QuestionTrail state={state} />} />
          <Route
            path="/questoes/:id"
            element={<QuestionTheme state={state} update={update} />}
          />
          <Route path="/curso" element={<CourseHome state={state} />} />
          <Route
            path="/curso/:id/:tab?"
            element={
              <LessonPage state={state} update={update} onAttempt={onAttempt} />
            }
          />
          <Route
            path="/hoje/:date?"
            element={
              <ScheduleToday state={state} update={update} today={today} />
            }
          />
          <Route path="/3d/:id?" element={<ScenePage />} />
          <Route path="/creditos" element={<Credits />} />
          <Route path="/quiz" element={<GeneralQuiz onAttempt={onAttempt} />} />
          <Route path="/simulado" element={null} />
          <Route
            path="/flashcards"
            element={<AllCards state={state} update={update} />}
          />
          <Route path="/erros" element={<ErrorBook state={state} />} />
          <Route
            path="/cronograma"
            element={<ScheduleTimeline state={state} today={today} />}
          />
          <Route
            path="/progresso"
            element={
              <ProgressPage state={state} replace={setState} saved={saved} />
            }
          />
          <Route
            path="*"
            element={
              <div className="card stack">
                <h1>Página indisponível</h1>
                <Link to="/curso">Abrir curso</Link>
              </div>
            }
          />
        </Routes>
        {(simVisible || simVisited) && (
          <div hidden={!simVisible}>
            <Simulado state={state} update={update} visible={simVisible} />
          </div>
        )}
      </main>
      <footer className="wrap">
        Biologia · Preparatório Medicina em Italiano
      </footer>
    </>
  );
}
