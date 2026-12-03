import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import type { Block, Guide } from "../course";
import { SceneEmbed } from "../three/ScenePage";
import { LessonFigure } from "./Images";
import { Rich } from "./Preferences";

const diagrams = import.meta.glob<string>("../diagramas/*.svg", {
  eager: true,
  query: "?raw",
  import: "default",
});

function TextList({ items }: { items: string[] }) {
  return (
    <ul>
      {items.map((text, i) => (
        <li key={i}>
          <Rich text={text} />
        </li>
      ))}
    </ul>
  );
}

export function Vocabulary({
  guide,
  train = false,
}: {
  guide: Guide;
  train?: boolean;
}) {
  return (
    <section className="card stack">
      <h2>Vocabulário em italiano</h2>
      {guide.vocabulario.length === 0 ? (
        <p>Vocabulário em preparação.</p>
      ) : train ? (
        <ul className="vocabulary stack">
          {guide.vocabulario.map(([it, pt, note], i) => (
            <li key={i}>
              <details>
                <summary>
                  <span lang="it">{it}</span>
                </summary>
                <p>
                  <Rich text={pt} />
                </p>
                {note && (
                  <small>
                    <Rich text={note} />
                  </small>
                )}
              </details>
            </li>
          ))}
        </ul>
      ) : (
        <dl className="vocabulary stack">
          {guide.vocabulario.map(([it, pt, note], i) => (
            <div key={i}>
              <dt lang="it">{it}</dt>
              <dd>
                <Rich text={pt} />
                {note && (
                  <>
                    {" "}
                    · <Rich text={note} />
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

export function GuideBlock({
  block,
  lesson,
}: {
  block: Block;
  lesson: string;
}) {
  if ("texto" in block)
    return (
      <p>
        <Rich text={block.texto} />
      </p>
    );
  if ("complemento" in block)
    return (
      <aside className="complement">
        <strong>Para entender melhor</strong>
        <p>
          <Rich
            text={block.complemento.replace(
              /^Para entender melhor[!:]\s*/i,
              "",
            )}
          />
        </p>
      </aside>
    );
  if ("prova" in block)
    return (
      <aside className="exam-tip">
        <strong>Cai na prova!</strong>
        <p>
          <Rich text={block.prova.replace(/^Cai na prova!\s*/i, "")} />
        </p>
      </aside>
    );
  if ("lista" in block) return <TextList items={block.lista} />;
  if ("tabela" in block)
    return (
      <div
        className="lesson-table"
        tabIndex={0}
        role="region"
        aria-label="Tabela da seção"
      >
        <table>
          <thead>
            <tr>
              {block.tabela.cab.map((text, i) => (
                <th key={i} scope="col">
                  <Rich text={text} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.tabela.linhas.map((row, i) => (
              <tr key={i}>
                {row.map((text, j) => (
                  <td key={j}>
                    <Rich text={text} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  if ("formula" in block)
    return (
      <div>
        <p className="formula">
          <code>{block.formula}</code>
        </p>
        <p>
          <Rich text={block.legenda} />
        </p>
      </div>
    );
  if ("figura" in block)
    return <LessonFigure lesson={lesson} id={block.figura} />;
  if ("diagrama" in block) {
    const svg = diagrams[`../diagramas/${block.diagrama}.svg`];
    // Apenas SVGs próprios, incluídos no código-fonte.
    return svg ? (
      <div
        className="lesson-diagram"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    ) : (
      <p role="status">Diagrama indisponível.</p>
    );
  }
  return (
    <SceneEmbed id={block.modelo} initialStep={block.etapa} lessonId={lesson} />
  );
}

export function GuideView({ guide }: { guide: Guide }) {
  const { search } = useLocation();
  const section = new URLSearchParams(search).get("secao");
  useEffect(() => {
    if (section !== null) document.getElementById("secao-" + section)?.focus();
  }, [section, guide.id]);
  return (
    <div className="stack">
      <p>
        <Rich text={guide.abertura} />
      </p>
      {guide.relacionadas?.map((lesson) => (
        <Link className="button" key={lesson.id} to={"/curso/" + lesson.id}>
          <Rich text={lesson.pt} />
        </Link>
      ))}
      <details className="card">
        <summary>Índice da lição</summary>
        <ol>
          {guide.secoes.map((item, i) => (
            <li key={i}>
              <button
                className="text-button"
                onClick={() => document.getElementById("secao-" + i)?.focus()}
              >
                {item.titulo}
              </button>
            </li>
          ))}
        </ol>
      </details>
      {guide.secoes.map((item, i) => (
        <section className="card stack" id={"secao-" + i} key={i} tabIndex={-1}>
          <h2>{item.titulo}</h2>
          {item.blocos.map((block, j) => (
            <GuideBlock key={j} block={block} lesson={guide.id} />
          ))}
        </section>
      ))}
      <section className="card stack">
        <h2>Em resumo</h2>
        <TextList items={guide.resumo} />
      </section>
      <Vocabulary guide={guide} />
    </div>
  );
}
