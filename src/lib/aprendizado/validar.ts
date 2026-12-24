/** Confere o que o schema não vê: se um arquivo aponta para outro que existe. Função pura, testada. */
export interface Mapa {
  trilhas: { id: string; aulas: string[] }[];
  aulas: { id: string; conceitos: string[] }[];
  conceitos: { pasta: string; id: string; trilha: string; prerequisitos: string[]; relacionados: string[] }[];
  textos: string[];
  perguntas?: { arquivo: string; id: string; conceitos: string[] }[];
}

export function validar({ trilhas, aulas, conceitos, textos, perguntas = [] }: Mapa) {
  const erros: string[] = [];
  const avisos: string[] = [];
  const temTrilha = new Set(trilhas.map((t) => t.id));
  const temAula = new Set(aulas.map((a) => a.id));
  const temConceito = new Set(conceitos.map((c) => c.pasta));
  const temTexto = new Set(textos);

  for (const t of trilhas) {
    for (const a of t.aulas) if (!temAula.has(`${t.id}/${a}`)) erros.push(`trilhas/${t.id}.yaml: a aula "${a}" não existe`);
  }
  for (const a of aulas) {
    const [t, nome] = a.id.split("/");
    if (!trilhas.find((x) => x.id === t)?.aulas.includes(nome!)) erros.push(`aulas/${a.id}.yaml: não está na lista de aulas da trilha "${t}"`);
    for (const c of a.conceitos) if (!temConceito.has(c)) erros.push(`aulas/${a.id}.yaml: o conceito "${c}" não existe`);
  }
  for (const c of conceitos) {
    const onde = `conceitos/${c.pasta}`;
    if (c.id !== c.pasta) erros.push(`${onde}/dados.yaml: o id "${c.id}" precisa ser igual ao nome da pasta`);
    if (!temTrilha.has(c.trilha)) erros.push(`${onde}/dados.yaml: a trilha "${c.trilha}" não existe`);
    for (const l of ["pt", "en"]) if (!temTexto.has(`${c.pasta}/${l}`)) erros.push(`${onde}: falta o arquivo ${l}.mdx`);
    for (const r of [...c.prerequisitos, ...c.relacionados]) if (!temConceito.has(r)) avisos.push(`${onde}/dados.yaml: "${r}" ainda não existe`);
  }
  for (const t of textos) if (!temConceito.has(t.split("/")[0]!)) erros.push(`conceitos/${t}.mdx: falta o dados.yaml na mesma pasta`);
  for (const p of perguntas) {
    const onde = `perguntas/${p.arquivo}.yaml`;
    if (p.id !== p.arquivo) erros.push(`${onde}: o id "${p.id}" precisa ser igual ao nome do arquivo`);
    for (const c of p.conceitos) if (!temConceito.has(c)) avisos.push(`${onde}: o conceito "${c}" ainda não existe`);
  }
  return { erros, avisos };
}
