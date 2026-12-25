/** Compara as linhas marcadas com os defeitos. Um defeito foi achado se alguma linha dele foi marcada. */
export function conferirRevisao(defeitos: number[][], marcadas: number[]) {
  const deDefeito = new Set(defeitos.flat());
  return {
    achados: defeitos.map((linhas) => linhas.some((n) => marcadas.includes(n))),
    falsas: marcadas.filter((n) => !deDefeito.has(n)).sort((a, b) => a - b),
  };
}
