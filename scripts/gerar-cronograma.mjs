import { readFileSync, writeFileSync } from "node:fs";

const days = JSON.parse(
  readFileSync(
    new URL("../src/data/cronograma-final.json", import.meta.url),
    "utf8",
  ),
);
const types = {
  tema: "Tema",
  revisao: "Revisão",
  simulado: "Simulado",
  leve: "Estudo leve",
  prova: "Prova",
};
const dayMonth = (date) => date.slice(5).split("-").reverse().join("/");
const escape = (value) =>
  value.replace(
    /[&<>]/g,
    (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[char],
  );

const weeks = [];
for (const day of days) {
  if (!weeks.length || new Date(day.data).getUTCDay() === 1) weeks.push([]);
  weeks[weeks.length - 1].push(day);
}

function table(week) {
  return `<table>
  <caption>${dayMonth(week[0].data)}${week.length > 1 ? " a " + dayMonth(week[week.length - 1].data) : ""}</caption>
  <colgroup><col class="date"><col class="title"><col class="focus"><col><col class="target"></colgroup>
  <thead><tr><th>Data</th><th>Estudo</th><th>Foco</th><th>Tarefas</th><th>Meta</th></tr></thead>
  <tbody>${week
    .map(
      (day) => `
    <tr class="${day.tipo}">
      <td>${dayMonth(day.data)}</td>
      <th scope="row"><span>${types[day.tipo]}</span><br>${escape(day.titulo)}</th>
      <td>${day.foco.map(escape).join(" · ")}</td>
      <td>${day.tarefas.map((task) => `<div>□ ${escape(task)}</div>`).join("")}</td>
      <td class="number">${day.meta_questoes || "—"}</td>
    </tr>`,
    )
    .join("")}
  </tbody>
</table>`;
}

const exam = days.find((day) => day.tipo === "prova");
const lastTheme = days.findLast((day) => day.tipo === "tema");
const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cronograma — Biologia Aprova Itália</title>
<style>
  @page { size: A4; margin: 9mm 10mm; }
  body { margin: 0; color: #142327; background: #fff; font: 9pt/1.25 "DejaVu Sans", sans-serif; }
  main { max-width: 190mm; margin: auto; }
  h1, p { margin: 0; }
  h1 { font-size: 17pt; }
  header { margin-bottom: 2mm; }
  header p { margin-top: 1mm; }
  table { width: 100%; margin: 0 0 2mm; table-layout: fixed; border-collapse: collapse; font-size: 7.4pt; line-height: 1.17; }
  caption { text-align: left; font-size: 9pt; font-weight: bold; margin-bottom: 0.7mm; }
  th, td { padding: 0.55mm 1mm; border-bottom: 0.2mm solid #cad5d8; vertical-align: top; text-align: left; }
  thead { background: #e7edf0; }
  tbody th span { color: #364854; font-weight: normal; }
  tr { break-inside: avoid; }
  td:first-child { border-left: 0.75mm solid #8063be; white-space: nowrap; }
  .revisao td:first-child { border-left-color: #22815f; }
  .simulado td:first-child { border-left-color: #236caa; }
  .leve td:first-child { border-left-color: #b37b26; }
  .prova td:first-child { border-left-color: #b74366; }
  .date { width: 10mm; }
  .title { width: 37mm; }
  .focus { width: 43mm; }
  .target { width: 11mm; }
  .number { text-align: center; }
  .print { display: none; }
  @media screen {
    main { padding: 1rem; box-sizing: content-box; }
    .sheet { min-width: 174mm; }
    .sheet + .sheet { margin-top: 1rem; }
    .print { display: inline-block; margin-top: 0.4rem; }
  }
  @media print { .sheet + .sheet { break-before: page; } }
</style>
</head>
<body>
<main>
  <section class="sheet">
    <header>
      <h1>Cronograma de Biologia</h1>
      <p>Appello de ${exam.data.split("-").reverse().join("/")} · Conteúdo fecha em ${dayMonth(lastTheme.data)} · Meta em questões</p>
      <button class="print" onclick="window.print()">Imprimir</button>
    </header>
    ${weeks.slice(0, 3).map(table).join("\n    ")}
  </section>
  <section class="sheet">
    ${weeks.slice(3).map(table).join("\n    ")}
  </section>
</main>
</body>
</html>
`;
writeFileSync(new URL("../listas/cronograma.html", import.meta.url), html);
