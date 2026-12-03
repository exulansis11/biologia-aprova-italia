/** @typedef {{id: string, treino: {principal: string[], secoes: Record<string, number[] | undefined>, questoes: string[]}}} TemaTreino */

/**
 * As exceções por questão prevalecem sobre a classificação por seção e por lição.
 * @template {TemaTreino} T
 * @param {T[]} temas
 * @param {string} licao
 * @param {{id: string, secao: number}} questao
 */
export function temaTreino(temas, licao, questao) {
  const tema =
    temas.find((t) => t.treino.questoes.includes(questao.id)) ??
    temas.find((t) => t.treino.secoes[licao]?.includes(questao.secao)) ??
    temas.find((t) => t.treino.principal.includes(licao));
  if (!tema) throw new Error(`Questão sem tema: ${questao.id}`);
  return tema;
}
