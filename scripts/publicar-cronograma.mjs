import { readFileSync } from "node:fs";

/** @type {import("vite").Plugin} */
export const printableSchedule = {
  name: "cronograma-para-impressao",
  apply: "build",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "listas/cronograma.html",
      source: readFileSync(
        new URL("../listas/cronograma.html", import.meta.url),
      ),
    });
  },
};
