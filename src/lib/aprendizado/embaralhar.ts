/**
 * Muda a ordem de uma lista sempre do mesmo jeito para a mesma semente.
 * Assim a alternativa certa não fica sempre em primeiro, e o build não muda sozinho.
 */
export function embaralhar<T>(lista: readonly T[], semente: string): T[] {
  // FNV-1a: resumo de 32 bits do texto.
  const resumo = (texto: string) => {
    let h = 0x811c9dc5;
    for (const letra of texto) h = Math.imul(h ^ letra.codePointAt(0)!, 0x01000193) >>> 0;
    return h;
  };
  let estado = resumo(semente);
  const saida = [...lista];
  // Fisher-Yates com um gerador simples (mulberry32) no lugar de Math.random.
  for (let i = saida.length - 1; i > 0; i--) {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let x = Math.imul(estado ^ (estado >>> 15), estado | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    const j = ((x ^ (x >>> 14)) >>> 0) % (i + 1);
    [saida[i], saida[j]] = [saida[j]!, saida[i]!];
  }
  return saida;
}
