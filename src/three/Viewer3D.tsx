import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Link } from "react-router-dom";
import { ItalianTerm, Rich } from "../components/Preferences";
import { lessons } from "../course";
import { sceneData, type SceneId, type Structure } from "./data";
import type { ViewOptions } from "./parts";

const Geometry = lazy(() =>
  import("./Scenes").then((module) => ({ default: module.SceneGeometry })),
);
const stepDuration = 3600;

function webGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p className="card" role="status">
        O navegador não conseguiu abrir o 3D. As etapas e as estruturas estão
        disponíveis abaixo.
      </p>
    ) : (
      this.props.children
    );
  }
}
function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => setReduced(preference.matches);
    preference.addEventListener("change", change);
    return () => preference.removeEventListener("change", change);
  }, []);
  return reduced;
}
export default function Viewer3D({
  id,
  initialStep = 1,
  lessonId,
}: {
  id: SceneId;
  initialStep?: number;
  lessonId?: string;
}) {
  const data = sceneData[id];
  const modes = Object.keys(data.percursos);
  const [mode, setMode] = useState(modes[0]);
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      Math.min(initialStep - 1, data.percursos[modes[0]].etapas.length - 1),
    ),
  );
  const [playing, setPlaying] = useState(false);
  const [phase, setPhase] = useState(0.5);
  const [labels, setLabels] = useState(false);
  const [quality, setQuality] = useState<"low" | "high">("low");
  const [selected, setSelected] = useState<Structure>();
  const [options, setOptions] = useState<ViewOptions>({
    temperature: 25,
    cis: true,
    cholesterol: false,
  });
  const [supported] = useState(webGL);
  const reduced = useReducedMotion();
  const steps = data.percursos[mode].etapas;
  const step = steps[index];
  const manualAnimation =
    id === "l-mosaico" &&
    (step.id === "diffusion" ||
      (step.id === "packing" && options.temperature >= 50));
  useEffect(() => {
    if (!playing && (!manualAnimation || reduced || !supported)) return;
    if (reduced || !supported) {
      const timer = window.setTimeout(() => {
        if (index < steps.length - 1) setIndex(index + 1);
        else setPlaying(false);
      }, stepDuration);
      return () => window.clearTimeout(timer);
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const elapsed = now - start;
      if (playing && elapsed >= stepDuration) {
        if (index < steps.length - 1) setIndex(index + 1);
        else setPlaying(false);
      } else {
        setPhase((elapsed % stepDuration) / stepDuration);
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced, supported, index, steps.length, mode, manualAnimation]);
  function choose(index: number) {
    setIndex(index);
    setPlaying(false);
    setPhase(0.5);
    setSelected(undefined);
  }
  const labelsFor = (structure: Structure) => (
    <>
      <Rich text={structure.nome} />
      <ItalianTerm it={structure.nome_it} />
    </>
  );
  return (
    <div className="stack">
      <p className="muted">
        Modelo esquemático, sem escala. Gire com o dedo ou mouse e toque nas
        estruturas para explorar.
      </p>
      {modes.length > 1 && (
        <div className="row" role="group" aria-label="Percursos">
          {modes.map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={mode === key}
              className={mode === key ? "primary" : ""}
              onClick={() => {
                setMode(key);
                choose(0);
              }}
            >
              <Rich text={data.percursos[key].pt} />
            </button>
          ))}
        </div>
      )}
      <Boundary>
        {supported ? (
          <div className="canvas" aria-label={"Modelo 3D de " + data.titulo}>
            <Canvas
              dpr={quality === "low" ? 1 : [1, 2]}
              frameloop="demand"
              camera={{
                position:
                  id === "l-mosaico" || id === "l-lipidi"
                    ? [3.4, 2.65, 5.2]
                    : [2.15, 1.45, 6.15],
                fov: 47,
              }}
              gl={{ antialias: quality === "high" }}
            >
              <ambientLight intensity={1.6} />
              <directionalLight position={[4, 5, 6]} intensity={2} />
              <Suspense fallback={null}>
                <Geometry
                  id={id}
                  step={step}
                  mode={mode}
                  phase={reduced ? 0.5 : phase}
                  options={options}
                  labels={labels}
                  quality={quality}
                  onSelect={setSelected}
                />
              </Suspense>
              <OrbitControls
                enablePan={false}
                minDistance={2.7}
                maxDistance={13}
              />
            </Canvas>
          </div>
        ) : (
          <p className="card" role="status">
            WebGL indisponível neste navegador. Explore as etapas e as
            estruturas abaixo.
          </p>
        )}
      </Boundary>
      <div className="row">
        <button
          aria-label="Etapa anterior"
          onClick={() => choose(index - 1)}
          disabled={index === 0}
        >
          ◀
        </button>
        <strong>
          Passo {index + 1}/{steps.length}
        </strong>
        <button
          aria-label="Próxima etapa"
          onClick={() => choose(index + 1)}
          disabled={index + 1 === steps.length}
        >
          ▶
        </button>
        <button
          className={playing ? "" : "primary"}
          onClick={() => {
            if (!playing && index + 1 === steps.length && steps.length > 1)
              setIndex(0);
            setSelected(undefined);
            setPlaying(!playing);
          }}
        >
          {playing ? "Pausar" : "Reproduzir"}
        </button>
        {supported && (
          <>
            <button aria-pressed={labels} onClick={() => setLabels(!labels)}>
              Rótulos {labels ? "ligados" : "desligados"}
            </button>
            <label>
              Qualidade
              <select
                value={quality}
                onChange={(event) =>
                  setQuality(event.target.value as "low" | "high")
                }
              >
                <option value="low">Baixa</option>
                <option value="high">Alta</option>
              </select>
            </label>
          </>
        )}
      </div>
      <div className="card scene-step" aria-live={playing ? "off" : "polite"}>
        <Rich text={step.pt} />
      </div>
      {id === "l-mosaico" && step.id === "packing" && (
        <fieldset className="card row">
          <legend>Empacotamento</legend>
          <label className="row">
            Temperatura
            <select
              value={options.temperature}
              onChange={(event) =>
                setOptions({
                  ...options,
                  temperature: Number(event.target.value),
                })
              }
            >
              <option value={25}>Baixa</option>
              <option value={75}>Alta</option>
            </select>
          </label>
          <button
            aria-pressed={options.cis}
            onClick={() => setOptions({ ...options, cis: !options.cis })}
          >
            Dobras cis {options.cis ? "ligadas" : "desligadas"}
          </button>
          <button
            aria-pressed={options.cholesterol}
            onClick={() =>
              setOptions({ ...options, cholesterol: !options.cholesterol })
            }
          >
            Colesterol {options.cholesterol ? "presente" : "ausente"}
          </button>
        </fieldset>
      )}
      <div className="row" role="group" aria-label="Estruturas do modelo">
        {Object.values(data.estruturas).map((structure) => (
          <button
            key={structure.id}
            type="button"
            aria-pressed={selected?.id === structure.id}
            onClick={() => setSelected(structure)}
          >
            {labelsFor(structure)}
          </button>
        ))}
      </div>
      {selected && (
        <section className="card stack" aria-live="polite">
          <h3>{labelsFor(selected)}</h3>
          <p>
            <Rich text={selected.pt} />
          </p>
          <Link
            to={
              "/curso/" +
              (lessonId ??
                data.licao ??
                lessons.find((lesson) => lesson.modelos.includes(id))?.id ??
                id) +
              "?secao=" +
              selected.secao
            }
          >
            Ler a seção do guia →
          </Link>
        </section>
      )}
      {step.id === "oxid" && data.reacoes && (
        <div className="card stack">
          {data.reacoes.map((reaction) => (
            <div className="formula" key={reaction.pt}>
              <Rich text={reaction.pt} />
            </div>
          ))}
        </div>
      )}
      {data.relacionada && (
        <Link className="button" to={"/3d/" + data.relacionada.id}>
          <Rich text={data.relacionada.pt} />
        </Link>
      )}
    </div>
  );
}
