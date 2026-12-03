import { useState } from "react";
import manifest from "../data/imagens.json";
import { Rich } from "./Preferences";

type Image = {
  arquivo: string;
  legenda: string;
  alt: string;
  autor: string;
  licenca: string;
  licenca_url: string;
  pagina: string;
};

const images: Record<string, Image> = manifest;
const imageFiles = new Set(
  Object.keys(import.meta.glob("../../public/imagens/*")),
);

const availableImages = Object.fromEntries(
  Object.entries(images).filter(([, image]) =>
    imageFiles.has(`../../public/${image.arquivo}`),
  ),
);

function Attribution({ image }: { image: Image }) {
  return (
    <small>
      {image.autor} · <a href={image.licenca_url}>{image.licenca}</a> ·{" "}
      <a href={image.pagina}>Wikimedia Commons</a>
    </small>
  );
}

export function LessonFigure({ lesson, id }: { lesson: string; id: string }) {
  const image = availableImages[`${lesson}/${id}`];
  const [failedFile, setFailedFile] = useState<string>();
  if (!image || failedFile === image.arquivo) return null;
  return (
    <figure className="lesson-figure">
      <img
        src={import.meta.env.BASE_URL + image.arquivo}
        alt={image.alt}
        loading="lazy"
        onError={() => setFailedFile(image.arquivo)}
      />
      <figcaption>
        <Rich text={image.legenda} />
        <br />
        <Attribution image={image} />
      </figcaption>
    </figure>
  );
}

export function Credits() {
  const entries = Object.entries(availableImages);
  return (
    <section className="card stack">
      <h1>Créditos</h1>
      {entries.length ? (
        <ul>
          {entries.map(([id, image]) => (
            <li key={id}>
              <Rich text={image.legenda} /> · <Attribution image={image} />
            </li>
          ))}
        </ul>
      ) : (
        <p>Nenhuma imagem externa no curso.</p>
      )}
    </section>
  );
}
