import { Fragment } from "react";

export function Rich({ text = "" }: { text?: string }) {
  return text.split(/(\*\*.+?\*\*|\*[^*]+\*)/g).map((part, index) =>
    index % 2 ? (
      part.startsWith("**") ? (
        <strong key={index}>
          <Rich text={part.slice(2, -2)} />
        </strong>
      ) : (
        <em className="italian-term" lang="it" key={index}>
          {part.slice(1, -1)}
        </em>
      )
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export function CourseTitle({ it, pt }: { it: string; pt: string }) {
  return (
    <span className="bilingual">
      <span lang="it">{it}</span>
      <span className="subtitle">{pt}</span>
    </span>
  );
}

export function ItalianTerm({ it }: { it?: string }) {
  return it ? (
    <>
      {" "}
      (
      <em className="italian-term" lang="it">
        {it}
      </em>
      )
    </>
  ) : null;
}
