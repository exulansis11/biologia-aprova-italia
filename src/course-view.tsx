import { useEffect, useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import {
  catalog,
  guides,
  isDone,
  lessons,
  modules,
  type Guide,
} from "./course";
import type { Progress } from "./progress";
import { CourseTitle, ItalianTerm, Rich } from "./components/Preferences";
import { GuideView, Vocabulary } from "./components/Guide";
import { Quiz } from "./components/Questions";
import { SceneEmbed } from "./three/ScenePage";

export type Update = (change: (progress: Progress) => void) => void;
export const lessonPath = (id: string, tab = "guia") =>
  "/curso/" + id + (tab === "guia" ? "" : "/" + tab);
const tabs = [
  ["guia", "Guia", "▤"],
  ["quiz", "Quiz", "☑"],
  ["flashcards", "Flashcards", "▣"],
  ["3d", "3D", "◇"],
  ["vocabulario", "Vocabulário", "▧"],
];
const media = [
  ...tabs,
  ["video", "Vídeo", "▶"],
  ["material", "Material", "▧"],
];

export function CourseCatalog({ state }: { state: Progress }) {
  return (
    <>
      {modules.map((module) => {
        const ready = module.licoes.filter(
          (lesson) => lesson.status === "pronta",
        );
        const done = ready.filter((lesson) => isDone(state, lesson.id)).length;
        return (
          <section className="card stack module" key={module.id} id={module.id}>
            <div>
              <h2>
                <CourseTitle it={module.titulo} pt={module.titulo_pt} />
              </h2>
              {module.id === "m-reta-finale" && (
                <small className="pill">Cai muito na prova</small>
              )}
              {module.descricao_pt && (
                <p className="muted">{module.descricao_pt}</p>
              )}
            </div>
            {!!ready.length && (
              <label className="stack">
                {done}/{ready.length} lições concluídas
                <progress value={done} max={ready.length} />
              </label>
            )}
            <ul className="lessons">
              {module.licoes.map((lesson) => {
                const progress = state.curso[lesson.id];
                const known = Object.values(progress?.cartoes ?? {}).filter(
                  (x) => x === "sei",
                ).length;
                return (
                  <li
                    className={lesson.status === "aguardando" ? "awaiting" : ""}
                    key={lesson.id}
                  >
                    <Link className="lesson-link" to={lessonPath(lesson.id)}>
                      <CourseTitle it={lesson.titulo} pt={lesson.titulo_pt} />
                    </Link>
                    <div className="row lesson-meta">
                      {lesson.fonte && (
                        <small className="muted">{lesson.fonte}</small>
                      )}
                      {media
                        .filter(([key]) => lesson.tem.includes(key))
                        .map(([key, label, icon]) => (
                          <span
                            title={label}
                            aria-label={label}
                            role="img"
                            key={key}
                          >
                            {icon}
                          </span>
                        ))}
                      {lesson.status === "aguardando" ? (
                        <small className="pill">
                          Material ainda não enviado
                        </small>
                      ) : (
                        <small>
                          {lesson.min} min
                          {isDone(state, lesson.id) && " · Concluída"}
                          {progress?.nota &&
                            ` · Quiz ${progress.nota.certas}/${progress.nota.total}`}
                          {known > 0 && ` · ${known} cartões sabidos`}
                        </small>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </>
  );
}
export function CourseHome({ state }: { state: Progress }) {
  const ready = lessons.filter((lesson) => lesson.status === "pronta");
  return (
    <div className="stack">
      <div className="hero card">
        <p className="eyebrow">Aprova Itália · {catalog.programa}</p>
        <h1>
          {catalog.materia}
          <span>.</span>
        </h1>
        <p>
          {ready.length} lições disponíveis ·{" "}
          {Object.values(guides).reduce(
            (total, guide) => total + guide.quiz.length,
            0,
          )}{" "}
          questões
        </p>
        <Link className="button primary" to="/hoje">
          Ver plano de hoje →
        </Link>
      </div>
      <CourseCatalog state={state} />
    </div>
  );
}

export function Deck({
  guide,
  state,
  update,
}: {
  guide: Guide;
  state: Progress;
  update: Update;
}) {
  const known = state.curso[guide.id]?.cartoes ?? {};
  const cards = guide.flashcards;
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      cards.findIndex((_, i) => known[i] !== "sei"),
    ),
  );
  const [flipped, setFlipped] = useState(false);
  const card = cards[index];
  function move(offset: number) {
    setIndex((i) => (i + offset + cards.length) % cards.length);
    setFlipped(false);
  }
  function mark(value: "sei" | "revisar") {
    update((progress) => {
      const record = (progress.curso[guide.id] ??= {});
      (record.cartoes ??= {})[index] = value;
    });
    move(1);
    document.getElementById("flip-card")?.focus();
  }
  if (!card) return <p>Nenhum cartão disponível.</p>;
  return (
    <section className="card stack">
      <h2>Flashcards da lição</h2>
      <p className="muted">
        Cartão {index + 1}/{cards.length} ·{" "}
        {Object.values(known).filter((v) => v === "sei").length} sei ·{" "}
        {Object.values(known).filter((v) => v === "revisar").length} para
        revisar
      </p>
      <button
        id="flip-card"
        className="flashcard"
        aria-pressed={flipped}
        onClick={() => setFlipped(!flipped)}
      >
        <span>
          <Rich text={flipped ? card.verso : card.frente} />
          {flipped && <ItalianTerm it={card.it} />}
        </span>
        <small>{flipped ? "Ver frente" : "Virar cartão"}</small>
      </button>
      <div className="row">
        <button onClick={() => move(-1)}>Cartão anterior</button>
        <button onClick={() => move(1)}>Próximo cartão</button>
      </div>
      {flipped && (
        <div className="row">
          <button className="primary" onClick={() => mark("sei")}>
            Sei
          </button>
          <button onClick={() => mark("revisar")}>Revisar</button>
        </div>
      )}
    </section>
  );
}

export function LessonPage({
  state,
  update,
  onAttempt,
}: {
  state: Progress;
  update: Update;
  onAttempt: (question: { id: string }, correct: boolean) => void;
}) {
  const { id = "", tab = "guia" } = useParams();
  const module = modules.find((m) => m.licoes.some((l) => l.id === id));
  const lesson = module?.licoes.find((l) => l.id === id);
  const guide = lesson?.status === "pronta" ? guides[id] : undefined;
  const availableTabs = tabs.filter(
    ([key]) => key !== "3d" || lesson?.modelos.length,
  );
  const active = availableTabs.some(([key]) => key === tab) ? tab : "guia";
  useEffect(() => {
    if (guide)
      update((progress) => {
        progress.ultimaLicao = guide.id;
        progress.ultimaAba = active;
      });
  }, [guide, active, update]);
  if (!module || !lesson)
    return (
      <section className="card">
        <h1>Lição indisponível</h1>
        <Link to="/curso">Voltar ao curso</Link>
      </section>
    );
  const index = lessons.indexOf(lesson);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const done = isDone(state, id);
  return (
    <article className="stack">
      <div>
        <p className="breadcrumb" aria-label="Caminho da lição">
          <Link to="/curso">Biologia</Link> › <span>{module.titulo_pt}</span>
        </p>
        <h1>
          <CourseTitle it={lesson.titulo} pt={lesson.titulo_pt} />
        </h1>
        {lesson.fonte && <small className="muted">{lesson.fonte}</small>}
      </div>
      {guide ? (
        <>
          <nav className="row tabs" aria-label="Abas da lição">
            {availableTabs.map(([key, label]) => (
              <NavLink
                className="button"
                end
                key={key}
                to={lessonPath(id, key)}
                aria-current={active === key ? "page" : undefined}
              >
                {label}
              </NavLink>
            ))}
          </nav>
          {active === "guia" && <GuideView key={id} guide={guide} />}
          {active === "quiz" && (
            <Quiz
              key={id}
              questions={guide.quiz}
              showFilters={module.id === "m-organelli"}
              title="Quiz da lição"
              last={state.curso[id]?.nota}
              onAttempt={onAttempt}
              onFinish={(nota) =>
                update((p) => {
                  (p.curso[id] ??= {}).nota = nota;
                })
              }
            />
          )}
          {active === "flashcards" && (
            <Deck key={id} guide={guide} state={state} update={update} />
          )}
          {active === "3d" &&
            lesson.modelos.map((model) => (
              <SceneEmbed key={model} id={model} lessonId={id} eager />
            ))}
          {active === "vocabulario" && (
            <Vocabulary key={id} guide={guide} train />
          )}
        </>
      ) : (
        <p className="card awaiting">Material ainda não enviado</p>
      )}
      <div className="row">
        {previous && (
          <Link className="button" to={lessonPath(previous.id)}>
            ← Anterior
          </Link>
        )}
        {guide && (
          <button
            className={done ? "" : "primary"}
            aria-pressed={done}
            onClick={() =>
              update((p) => {
                p.flags["curso_" + id] = !done;
              })
            }
          >
            {done ? "✓ Concluída" : "Marcar como concluída"}
          </button>
        )}
        {next && (
          <Link className="button" to={lessonPath(next.id)}>
            Próxima →
          </Link>
        )}
      </div>
    </article>
  );
}
