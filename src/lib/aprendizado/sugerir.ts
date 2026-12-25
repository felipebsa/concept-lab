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

export const TIPOS_DE_ITEM = ["trilha", "aula", "conceito", "pergunta", "trade-off", "algoritmo", "sistema", "projeto", "linguagem", "ferramenta", "carreira", "base"] as const;

export interface Item {
  url: string;
  tipo: (typeof TIPOS_DE_ITEM)[number];
  titulo: string;
  resumo: string;
  /** Apelidos, perguntas internas e outros nomes pelos quais alguém procuraria. */
  termos: string;
  /** O que o item também cobre. Vale tanto quanto o resumo, e não aparece na tela. */
  cobre?: string;
  stacks: Stack[];
  nivel: number;
}

export interface Sugestao extends Item {
  /** Palavras do pedido que apareceram, para dizer por que foi sugerido. */
  porque: string[];
}

// Palavras que aparecem em qualquer pedido e não dizem o assunto.
const VAZIAS = new Set(
  `a o as os um uma de da do das dos em no na nos nas por para pra pro com sem e ou que qual quais quando onde como se me meu minha meus minhas eu voce ao aos
  quero queria preciso gostaria aprender entender estudar saber fazer usar melhorar melhor mais muito bem sobre entre ser ter esta isso isto coisa coisas algo
  nao sei direito comecar funciona funcionam dentro diferenca duas dois vezes criar montar tenho sou sao foi vai pode posso seu sua ja so ate
  the an of in on for to with without and or what which when where how if my me i you want would like need learn understand study know make use improve
  better more much well about between is are be it this that thing things not dont start work works get do does inside difference two twice create build have can your some
  something`.split(/\s+/),
);

/** Quem nunca programou não escreve o nome de um assunto. A frase vira uma palavra que os itens de entrada têm em `termos`. */
export const INICIO = "iniciante";
const FRASES_DE_INICIO =
  /\b(nunca (programei|codei|escrevi codigo|estudei programacao)|nao sei (nada|programar|programacao)|(do|desde o) zero|sou (leig[oa]|iniciante|novat[oa])|iniciantes?|leig[oa]s?|(o )?que e (programar|programacao|codigo)|(aprender|comecar) a programar|(aprender|estudar) programacao|(i have )?never (coded|programmed|written code)|(cant|cannot|dont know how to) (code|program)|from (scratch|zero)|(im |i am )?(a )?(complete |total )?(beginner|newbie)s?|new to (programming|coding|code)|what is (programming|coding|code)|learn(ing)? (how )?(to )?(code|program|programming|coding))\b/g;

/** Jeitos diferentes de dizer o mesmo. Vale para os dois idiomas, porque muito termo é usado em inglês. */
const SINONIMOS = [
  "lento lenta lentidao demora demorando devagar travando desempenho performance slow latency",
  "consulta query select",
  "limite limit",
  "pedido pedidos requisicao requisicoes request requests rate",
  "senha senhas password passwords",
  "login entrar autenticacao authentication auth",
  "erro erros bug bugs falha error errors",
  "teste testes testar test tests testing",
  "entrevista entrevistas interview interviews",
  "banco database bd db",
  "pagamento pagamentos cobranca pagar payment payments charge",
  "celular mobile app aplicativo",
  "nuvem cloud",
  "seguranca security",
  "site sites pagina website",
  "emprego trabalho trabalhar vaga carreira job career",
  "container containers docker conteiner",
].map((g) => g.split(" "));

export const normalizar = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const palavras = (t: string) => normalizar(t).match(/[a-z0-9][a-z0-9+#]*/g) ?? [];

/** Palavra curta precisa ser igual; a longa aceita outra terminação (teste, testar, testes). */
export function bate(pedida: string, achada: string) {
  if (pedida.length < 5) return achada === pedida || achada === `${pedida}s`;
  const raiz = pedida.slice(0, Math.max(5, pedida.length - 2));
  return achada.startsWith(raiz);
}

export function termosDoPedido(texto: string) {
  const limpo = normalizar(texto).replace(/['’]/g, "");
  const semFrase = limpo.replace(FRASES_DE_INICIO, " ");
  const termos = palavras(semFrase).filter((p) => (p.length > 1 || p === "c") && !VAZIAS.has(p));
  // "pydantic v2": a versão sozinha não acha nada e esconde o assunto.
  const semVersao = termos.filter((p) => !/^v?\d+$/.test(p));
  return [...new Set([...(semVersao.length ? semVersao : termos), ...(semFrase !== limpo ? [INICIO] : [])])];
}

const variantes = (termo: string) => {
  const grupo = SINONIMOS.find((g) => g.includes(termo));
  return grupo ? [termo, ...grupo.filter((p) => p !== termo)] : [termo];
};

/** Quanto o item responde a um termo: o título vale mais que o apelido, que vale mais que o resumo, e a palavra escrita vale mais que um sinônimo. */
function peso(item: Preparado, termo: string) {
  let melhor = item.stacks.includes(NOMES[termo]!) ? 1 : 0;
  variantes(termo).forEach((v, i) => {
    const valor = item.titulo.some((p) => bate(v, p)) ? 3 : item.termos.some((p) => bate(v, p)) ? 2.5 : item.resumo.some((p) => bate(v, p)) ? 1 : 0;
    melhor = Math.max(melhor, i ? valor * 0.6 : valor);
  });
  return melhor;
}

interface Preparado {
  item: Item;
  titulo: string[];
  termos: string[];
  resumo: string[];
  stacks: Stack[];
}
const preparados = new WeakMap<Item[], Preparado[]>();
function preparar(itens: Item[]) {
  let lista = preparados.get(itens);
  if (!lista) {
    lista = itens.map((item) => ({ item, titulo: palavras(item.titulo), termos: palavras(item.termos), resumo: palavras(`${item.resumo} ${item.cobre ?? ""}`), stacks: item.stacks }));
    preparados.set(itens, lista);
  }
  return lista;
}

/** Em pedido de uma palavra só ("python"), e para quem está começando, a visão geral vem antes do detalhe. */
const GERAIS: Item["tipo"][] = ["base", "linguagem", "trilha", "ferramenta", "projeto"];

export function sugerir(itens: Item[], texto: string, stacks: Stack[] = [], maximo = 6): Sugestao[] {
  const termos = termosDoPedido(texto);
  const lista = preparar(itens);
  const naStack = (p: Preparado) => stacks.some((s) => p.stacks.includes(s));
  // "Quero aprender" não diz o assunto: aí vale só a stack.
  if (!termos.length) {
    return lista
      .filter(naStack)
      .sort((a, b) => a.item.nivel - b.item.nivel)
      .slice(0, maximo)
      .map(({ item }) => ({ ...item, porque: [] }));
  }
  const pesos = termos.map((t) => lista.map((p) => peso(p, t)));
  // Palavra rara diz mais sobre o assunto que palavra que aparece em toda parte.
  const raridade = pesos.map((p) => Math.log(1 + lista.length / Math.max(1, p.filter(Boolean).length)));
  const achados = lista
    .map((p, i) => {
      const porque = termos.filter((_, t) => pesos[t]![i]);
      const soma = termos.reduce((total, _, t) => total + pesos[t]![i]! * raridade[t]!, 0);
      const cobertura = porque.length / termos.length;
      const geral = termos.length === 1 && GERAIS.includes(p.item.tipo) && pesos[0]![i]! >= (termos[0] === INICIO || p.item.tipo === "projeto" ? 2.5 : 3) ? 1.3 : 1;
      // Com texto, só entra o que o texto achou; a stack desempata.
      return { item: p.item, porque: porque.filter((t) => t !== INICIO), pontos: soma * (0.5 + cobertura / 2) * geral * (soma && naStack(p) ? 1.15 : 1) };
    })
    .filter((x) => x.pontos > 0)
    .sort((a, b) => b.pontos - a.pontos || a.item.nivel - b.item.nivel);
  // Um item que só tem a palavra mais comum do pedido atrapalha quem achou o assunto.
  const corte = (achados[0]?.pontos ?? 0) * 0.3;
  return achados
    .filter((x) => x.pontos >= corte)
    .slice(0, maximo)
    .map(({ item, porque }) => ({ ...item, porque }));
}
