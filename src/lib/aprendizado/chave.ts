/** Identidade de uma pergunta de quiz: não muda se a ordem das perguntas mudar; se o enunciado mudar, ela conta como nova. */
export function chaveDaPergunta(conceito: string, enunciado: string) {
  let h = 0x811c9dc5;
  for (const letra of enunciado) h = Math.imul(h ^ letra.codePointAt(0)!, 0x01000193) >>> 0;
  return `${conceito}:${h.toString(36)}`;
}
