/** O pouco de Markdown que os textos curtos aceitam: parágrafos, `código` na linha e blocos ``` . */
export type Bloco = { tipo: "codigo"; texto: string } | { tipo: "paragrafo"; partes: { texto: string; codigo: boolean }[] };

export function blocos(texto: string): Bloco[] {
  return texto.split(/^```[a-z]*[ \t]*$/m).flatMap((trecho, i): Bloco[] => {
    if (i % 2 === 1) return [{ tipo: "codigo", texto: trecho.replace(/^\n|\n$/g, "") }];
    return trecho
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => ({ tipo: "paragrafo", partes: p.split("`").map((t, j) => ({ texto: t, codigo: j % 2 === 1 })).filter((x) => x.texto) }));
  });
}
