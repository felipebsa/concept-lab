/**
 * Janela de busca: abre por botão, "/" ou Ctrl+K, e guarda a consulta em ?busca= para o link poder ser enviado.
 * Primeiro vem o que casa pelo nome, com a mesma conta de "Por onde começar", que entende frase e sinônimo.
 * Depois, as páginas em que as palavras só aparecem no meio do texto (Pagefind).
 */
import { bate, normalizar, sugerir, termosDoPedido, type Item } from "../../lib/aprendizado/sugerir";

interface Achado {
  url: string;
  excerpt: string;
  content: string;
  meta: { title?: string; tipo?: string; trilha?: string };
}
interface Pagefind {
  init(): Promise<void>;
  options(opcoes: object): Promise<void>;
  debouncedSearch(q: string, opcoes: object, espera: number): Promise<{ results: { data(): Promise<Achado> }[] } | null>;
}

const MAXIMO = 12;
const janela = document.querySelector<HTMLDialogElement>("#busca")!;
const textos = JSON.parse(janela.dataset.textos!) as Record<string, string> & { tipos: Record<string, string> };
const form = janela.querySelector("form")!;
const campo = janela.querySelector<HTMLInputElement>("#busca-campo")!;
const estado = janela.querySelector<HTMLElement>(".busca-estado")!;
const lista = janela.querySelector<HTMLUListElement>(".busca-lista")!;
const trilhas = janela.querySelector<HTMLElement>(".busca-trilhas")!;

let motor: Promise<Pagefind> | undefined;
function carregar() {
  // Caminho numa variável: o arquivo só existe depois do build, o Vite não deve tentar empacotar.
  const caminho = "/pagefind/pagefind.js";
  motor ??= (import(/* @vite-ignore */ caminho) as Promise<Pagefind>).then(async (p) => {
    await p.options({ excerptLength: 18 }); // trecho curto: a lista é para escolher, não para ler
    await p.init();
    return p;
  });
  motor.catch(() => (motor = undefined)); // falhou: a próxima tentativa baixa de novo
  return motor;
}

function guardarNoEndereco(q: string) {
  const url = new URL(location.href);
  if (q) url.searchParams.set("busca", q);
  else url.searchParams.delete("busca");
  history.replaceState(history.state, "", url);
}

const preencher = (modelo: string, valores: Record<string, string | number>) =>
  modelo.replace(/\{(\w+)\}/g, (_, k: string) => String(valores[k]));

let indice: Promise<Item[]> | undefined;
function carregarIndice() {
  indice ??= fetch(janela.dataset.indice!).then((r) => (r.ok ? (r.json() as Promise<Item[]>) : Promise.reject(new Error(String(r.status)))));
  indice.catch(() => (indice = undefined));
  return indice;
}

function linha(url: string, tipo: string, titulo: string, trecho: string | { html: string }) {
  const li = document.createElement("li");
  const link = document.createElement("a");
  link.href = url;
  const etiqueta = document.createElement("span");
  etiqueta.className = "busca-tipo";
  etiqueta.textContent = tipo;
  const nome = document.createElement("b");
  nome.textContent = titulo;
  const texto = document.createElement("span");
  texto.className = "busca-trecho";
  if (typeof trecho === "string") texto.textContent = trecho;
  else texto.innerHTML = trecho.html; // o Pagefind escapa o texto e só acrescenta <mark>
  link.append(etiqueta, nome, texto);
  li.append(link);
  return li;
}
const semBarra = (url: string) => url.replace(/\/$/, "");
const cortar = (t: string) => (t.length > 160 ? `${t.slice(0, 157).trimEnd()}...` : t);

/** O Pagefind acha pela raiz da palavra ("decorator" acha "decorativo"): aqui só fica quem tem a palavra de verdade. */
function temAsPalavras(a: Achado, termos: string[]) {
  const palavras = new Set(normalizar(`${a.meta.title ?? ""} ${a.content}`).match(/[a-z0-9][a-z0-9+#]*/g));
  return termos.every((t) => [...palavras].some((p) => (t.length < 5 ? bate(t, p) : p.startsWith(t.replace(/s$/, "")))));
}

let vez = 0;
/** Consulta e filtro que a lista mostra agora. */
let mostrada = "";
const pedida = () => `${new FormData(form).get("tipo")}|${campo.value.trim()}`;
let abrirPrimeiro = false;
async function buscar() {
  const minha = ++vez;
  const q = campo.value.trim();
  const tipo = new FormData(form).get("tipo") as string;
  guardarNoEndereco(q);
  trilhas.hidden = true;
  if (!q) {
    lista.replaceChildren();
    estado.textContent = textos.dica!;
    return;
  }
  if (!lista.children.length) estado.textContent = textos.carregando!;
  const [porNome, noTexto] = [buscarPorNome(q, tipo), buscarNoTexto(q, tipo)];
  porNome.catch(() => {});
  noTexto.catch(() => {});
  try {
    const primeiros = await porNome.catch(() => []);
    if (minha !== vez) return; // já há uma busca mais nova
    if (primeiros.length) mostrar(primeiros, q);
    const outros = await noTexto.catch((erro) => {
      if (primeiros.length) return []; // sem o texto, os nomes ainda servem
      throw erro;
    });
    if (minha !== vez || !outros) return;
    const ja = new Set(primeiros.map((a) => a.url));
    mostrar([...primeiros, ...outros.filter((a) => !ja.has(a.url))], q, primeiros.length > 0);
  } catch {
    if (minha !== vez) return;
    lista.replaceChildren();
    estado.textContent = textos.erro!;
  }
}

interface Resultado {
  url: string;
  no: () => HTMLLIElement;
}

async function buscarPorNome(q: string, tipo: string): Promise<Resultado[]> {
  const todos = await carregarIndice();
  const itens = tipo ? porTipo(todos, tipo) : todos;
  return sugerir(itens, q, [], MAXIMO).map((a) => ({ url: a.url, no: () => linha(a.url, textos.tipos[a.tipo]!, a.titulo, a.resumo === a.titulo ? "" : cortar(a.resumo)) }));
}
/** A mesma lista a cada letra digitada, para `sugerir` não preparar tudo de novo. */
const filtrados = new Map<string, Item[]>();
function porTipo(todos: Item[], tipo: string) {
  if (!filtrados.has(tipo)) filtrados.set(tipo, todos.filter((i) => i.tipo === tipo));
  return filtrados.get(tipo)!;
}

async function buscarNoTexto(q: string, tipo: string): Promise<Resultado[] | null> {
  const termos = termosDoPedido(q);
  const pagefind = await carregar();
  const busca = await pagefind.debouncedSearch(q, tipo ? { filters: { tipo } } : {}, 120);
  if (!busca) return null;
  const achados = await Promise.all(busca.results.slice(0, MAXIMO).map((r) => r.data()));
  return achados
    .filter((a) => temAsPalavras(a, termos))
    .map((a) => {
      const url = semBarra(a.url);
      const etiqueta = [textos.tipos[a.meta.tipo ?? "conceito"], a.meta.trilha].filter(Boolean).join(" · ");
      return { url, no: () => linha(url, etiqueta, a.meta.title ?? url, { html: a.excerpt }) };
    });
}

function mostrar(achados: Resultado[], q: string, acrescenta = false) {
  const n = achados.length;
  const nos = achados.slice(0, MAXIMO).map((a) => a.no());
  // A segunda leva começa pelos mesmos: eles ficam como estão, para quem já desceu com a seta não perder o foco.
  if (acrescenta) lista.append(...nos.slice(lista.children.length));
  else lista.replaceChildren(...nos);
  mostrada = pedida();
  if (abrirPrimeiro) lista.querySelector("a")?.click();
  abrirPrimeiro = false;
  trilhas.hidden = n > 0;
  estado.textContent = n === 0 ? preencher(textos.nada!, { q }) : n === 1 ? textos.um! : preencher(n > MAXIMO ? textos.primeiros! : textos.varios!, { n, m: MAXIMO });
}

function abrir() {
  if (janela.open) return;
  janela.showModal();
  campo.focus();
  campo.select();
  // Se os dois falharem, quem avisa é a própria busca.
  carregar().catch(() => {});
  carregarIndice().catch(() => {});
  if (campo.value) void buscar();
}

document.querySelectorAll<HTMLButtonElement>("[data-abrir-busca]").forEach((botao) => {
  botao.hidden = false;
  botao.addEventListener("click", abrir);
});

document.addEventListener("keydown", (e) => {
  const alvo = e.target as HTMLElement;
  const escrevendo = alvo.isContentEditable || alvo.matches("input, textarea, select");
  const atalho = (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !escrevendo && !e.ctrlKey && !e.metaKey);
  if (!atalho) return;
  e.preventDefault();
  abrir();
});

janela.querySelector("[data-fechar]")!.addEventListener("click", () => janela.close());
janela.addEventListener("click", (e) => {
  if (e.target === janela) janela.close(); // toque fora da caixa
});
janela.addEventListener("close", () => {
  abrirPrimeiro = false;
  guardarNoEndereco("");
});
form.addEventListener("input", () => {
  abrirPrimeiro = false;
  void buscar();
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  // Enter antes de a lista chegar: espera por ela, para não abrir o resultado da consulta anterior.
  if (mostrada === pedida()) lista.querySelector("a")?.click();
  else if (campo.value.trim()) abrirPrimeiro = true;
});

// Setas andam entre o campo e os resultados.
janela.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const links = [...lista.querySelectorAll("a")];
  const onde = links.indexOf(document.activeElement as HTMLAnchorElement);
  if (onde < 0 && document.activeElement !== campo) return; // nos filtros, as setas são deles
  if (!links.length) return;
  e.preventDefault();
  const proximo = onde + (e.key === "ArrowDown" ? 1 : -1);
  (proximo < 0 ? campo : (links[Math.min(proximo, links.length - 1)] ?? campo)).focus();
});

const inicial = new URL(location.href).searchParams.get("busca");
if (inicial) {
  campo.value = inicial;
  abrir();
}
