export type Structure = {
  id: string;
  secao: number;
  nome: string;
  nome_it?: string;
  it?: string;
  pt: string;
};
export type Step = { id: string; destaque: string[]; it?: string; pt: string };
export type SceneData = {
  id: string;
  titulo: string;
  titulo_it?: string;
  licao?: string;
  secao: number;
  reacoes?: { it?: string; pt: string }[];
  relacionada?: { id: string; it?: string; pt: string };
  estruturas: Record<string, Structure>;
  percursos: Record<string, { it?: string; pt: string; etapas: Step[] }>;
};
export const sceneData = Object.fromEntries(
  Object.values(
    import.meta.glob<SceneData>("./cenas/*.json", {
      eager: true,
      import: "default",
    }),
  ).map((scene) => [scene.id, scene]),
);
export type SceneId = string;
