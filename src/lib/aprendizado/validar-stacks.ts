/** Confere as ligações do painel de stacks. Função pura: a leitura dos arquivos fica em stacks.ts. */
export interface MapaStacks {
  linguagens: { id: string; areas: { com: string[]; carreira?: string }[]; limites: { melhor: string[] }[]; usam: { sistema?: string }[] }[];
  tecnologias: { id: string; linguagens: string[]; aqui: string[] }[];
  caminhos: { id: string; passos: { itens: string[]; ou: string[] }[] }[];
  carreiras: string[];
  sistemas: string[];
  /** "<coleção>/<id>" de toda página que uma ferramenta pode citar. */
  paginas: string[];
  /** Nomes de arquivo em public/stacks/, com extensão. */
  imagens: string[];
  exemplos: string[];
}

export function validarStacks(m: MapaStacks): string[] {
  const erros: string[] = [];
  const linguagens = new Set(m.linguagens.map((l) => l.id));
  const pecas = new Set([...linguagens, ...m.tecnologias.map((t) => t.id)]);
  const conferir = (onde: string, ids: string[], existe: { has(id: string): boolean }) => {
    for (const id of ids) if (!existe.has(id)) erros.push(`${onde}: "${id}" não existe`);
  };
  const carreiras = new Set(m.carreiras);
  for (const id of pecas) if (!m.imagens.some((i) => i.replace(/\.\w+$/, "") === id)) erros.push(`${id}: falta a imagem em public/stacks/`);
  for (const l of m.linguagens) {
    if (!m.exemplos.includes(l.id)) erros.push(`${l.id}: falta o código em linguagens/exemplos/`);
    for (const a of l.areas) conferir(`linguagens/${l.id}`, a.com, pecas), conferir(`linguagens/${l.id}`, a.carreira ? [a.carreira] : [], carreiras);
    for (const x of l.limites) conferir(`linguagens/${l.id}`, x.melhor, linguagens);
    conferir(`linguagens/${l.id}`, l.usam.flatMap((u) => u.sistema ?? []), new Set(m.sistemas));
  }
  for (const t of m.tecnologias) {
    if (linguagens.has(t.id)) erros.push(`${t.id}: é linguagem e ferramenta ao mesmo tempo`);
    conferir(`tecnologias/${t.id}`, t.linguagens, linguagens);
    conferir(`tecnologias/${t.id}`, t.aqui, new Set(m.paginas));
  }
  for (const c of m.caminhos) {
    conferir("caminhos-stack", [c.id], carreiras);
    conferir(`caminhos-stack/${c.id}`, c.passos.flatMap((p) => [...p.itens, ...p.ou]), pecas);
  }
  conferir("caminhos-stack: carreira sem caminho", m.carreiras.filter((c) => !m.caminhos.some((x) => x.id === c)), new Set());
  return erros;
}
