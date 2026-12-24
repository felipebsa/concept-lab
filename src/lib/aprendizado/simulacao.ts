/** Transforma os quadros do YAML, que só dizem o que mudou, em desenhos completos. Função pura, testada. */
export type Estado = "agora" | "espera" | "feito" | "erro";
export interface Peca { chave: string; id: string; estado?: Estado }

export function lerPeca(texto: string): Peca {
  const [chave, estado] = texto.split("!") as [string, Estado | undefined];
  return { chave, id: chave.split("#")[0]!, ...(estado && { estado }) };
}

export function montar(lugares: string[], quadros: { em: Record<string, string[]> }[]): Record<string, Peca[]>[] {
  let atual: Record<string, Peca[]> = Object.fromEntries(lugares.map((l) => [l, []]));
  return quadros.map((q, i) => {
    atual = { ...atual, ...Object.fromEntries(Object.entries(q.em).map(([l, pecas]) => [l, pecas.map(lerPeca)])) };
    const chaves = Object.values(atual).flat().map((p) => p.chave);
    const repetida = chaves.find((c, j) => chaves.indexOf(c) !== j);
    // A mesma peça em dois lugares quebra o movimento: a cópia precisa de número próprio.
    if (repetida) throw new Error(`quadro ${i + 1}: a peça "${repetida}" está em dois lugares; use "${repetida.split("#")[0]}#2" na cópia`);
    return atual;
  });
}
