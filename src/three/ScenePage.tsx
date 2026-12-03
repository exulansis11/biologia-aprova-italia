import { lazy, Suspense, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Rich } from "../components/Preferences";
import { lessons } from "../course";
import { sceneData, type SceneId } from "./data";

const Viewer = lazy(() => import("./Viewer3D"));

export function SceneEmbed({
  id,
  eager = false,
  initialStep,
  lessonId,
}: {
  id: SceneId;
  eager?: boolean;
  initialStep?: number;
  lessonId?: string;
}) {
  const [opened, setOpened] = useState(eager);
  const scene = sceneData[id];
  if (!scene) return <p role="status">Modelo 3D indisponível.</p>;
  return (
    <section className="card stack" aria-label="Modelo 3D">
      <h2>
        <Rich text={scene.titulo} />
      </h2>
      {opened ? (
        <Suspense fallback={<p role="status">Carregando modelo 3D…</p>}>
          <Viewer id={id} initialStep={initialStep} lessonId={lessonId} />
        </Suspense>
      ) : (
        <button className="primary" onClick={() => setOpened(true)}>
          Abrir modelo 3D
        </button>
      )}
    </section>
  );
}

export function ScenePage() {
  const { id } = useParams();
  if (id)
    return (
      <div className="stack">
        <h1>3D</h1>
        <Link to="/3d">← Ver todos os modelos</Link>
        <SceneEmbed key={id} id={id} eager />
      </div>
    );
  return (
    <section className="stack">
      <h1>3D</h1>
      <div className="grid">
        {[
          ...new Set(
            lessons
              .filter((lesson) => lesson.status === "pronta")
              .flatMap((lesson) => lesson.modelos),
          ),
        ]
          .filter((model) => sceneData[model])
          .map((model) => {
            const scene = sceneData[model];
            return (
              <Link
                className="card stack"
                to={"/3d/" + scene.id}
                key={scene.id}
              >
                <h2>
                  <Rich text={scene.titulo} />
                </h2>
                <p className="muted">
                  {Object.values(scene.percursos).reduce(
                    (sum, route) => sum + route.etapas.length,
                    0,
                  )}{" "}
                  etapas
                </p>
              </Link>
            );
          })}
      </div>
    </section>
  );
}
