/**
 * "Por onde começar": compara o texto livre e as stacks marcadas com o índice do site.
 * Função pura, usada no navegador. Nenhum texto sai do aparelho.
 */
export const STACKS = ["python", "backend", "sql", "javascript", "frontend", "arquitetura", "logica", "ia"] as const;
export type Stack = (typeof STACKS)[number];

/** Quem escreve o nome da stack quer o mesmo que marcar o botão dela, mesmo que a palavra não apareça no texto do item. */
const NOMES: Record<string, Stack> = {
  python: "python", backend: "backend", fastapi: "backend", api: "backend", sql: "sql", postgres: "sql", postgresql: "sql",
  javascript: "javascript", js: "javascript", frontend: "frontend", css: "frontend", html: "frontend", arquitetura: "arquitetura", architecture: "arquitetura",
  algoritmo: "logica", algoritmos: "logica", algorithm: "logica", algorithms: "logica", ia: "ia", ai: "ia",
};

export interface Item {
  url: string;
  tipo: "aula" | "conceito" | "pergunta" | "trade-off" | "algoritmo";
  titulo: string;
  resumo: string;
  /** Apelidos, perguntas internas e outros nomes pelos quais alguém procuraria. */
  termos: string;
  stacks: Stack[];
  nivel: number;
}

export interface Sugestao extends Item {
  /** Palavras do pedido que apareceram, para dizer por que foi sugerido. */
  porque: string[];
}

// Palavras que aparecem em qualquer pedido e não dizem o assunto.
const VAZIAS = new Set(
  `a o as os um uma de da do das dos em no na nos nas por para pra pro com sem e ou que qual quais quando onde como se me meu minha meus minhas eu voce
  quero queria preciso gostaria aprender entender estudar saber fazer usar melhorar melhor mais muito bem sobre entre ser ter esta isso isto coisa coisas
  nao sei direito comecar funciona funcionam dentro diferenca duas dois vezes
  the an of in on for to with without and or what which when where how if my me i you want would like need learn understand study know make use improve
  better more much well about between is are be it this that thing things not dont start work works get do does inside difference two twice`.split(/\s+/),
);

export const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const palavras = (t: string) => normalizar(t).match(/[a-z0-9][a-z0-9+#]*/g) ?? [];

/** Palavra curta precisa ser igual; a longa aceita outra terminação (teste, testar, testes). */
function bate(pedida: string, achada: string) {
  if (pedida.length < 5) return achada === pedida || achada === `${pedida}s`;
  const raiz = pedida.slice(0, Math.max(5, pedida.length - 2));
  return achada.startsWith(raiz);
}

export function termosDoPedido(texto: string) {
  return [...new Set(palavras(texto).filter((p) => p.length > 1 && !VAZIAS.has(p)))];
}

export function sugerir(itens: Item[], texto: string, stacks: Stack[] = [], maximo = 6): Sugestao[] {
  const termos = termosDoPedido(texto);
  // "Quero aprender" não diz o assunto: aí vale só a stack.
  const escreveu = termos.length > 0;
  return itens
    .map((item) => {
      const forte = palavras(`${item.titulo} ${item.termos}`);
      const fraco = palavras(item.resumo);
      let pontos = 0;
      const porque: string[] = [];
      for (const t of termos) {
        const peso = forte.some((p) => bate(t, p)) ? 3 : fraco.some((p) => bate(t, p)) || item.stacks.includes(NOMES[t]!) ? 1 : 0;
        if (peso) porque.push(t);
        pontos += peso;
      }
      const naStack = stacks.some((s) => item.stacks.includes(s));
      // Com texto, só entra o que o texto achou; a stack desempata. Sem texto, vale a stack.
      const vale = escreveu ? pontos > 0 : naStack;
      return { item, porque, vale, pontos: porque.length * 10 + pontos + (naStack ? 2 : 0) };
    })
    .filter((x) => x.vale)
    .sort((a, b) => b.pontos - a.pontos || a.item.nivel - b.item.nivel)
    .slice(0, maximo)
    .map(({ item, porque }) => ({ ...item, porque }));
}
