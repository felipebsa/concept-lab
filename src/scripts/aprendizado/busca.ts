/** Janela de busca: abre por botão, "/" ou Ctrl+K, e guarda a consulta em ?busca= para o link poder ser enviado. */
interface Achado {
  url: string;
  excerpt: string;
  meta: { title?: string; tipo?: string; trilha?: string };
}
interface Pagefind {
  init(): Promise<void>;
  options(opcoes: object): Promise<void>;
  debouncedSearch(q: string, opcoes: object, espera: number): Promise<{ results: { data(): Promise<Achado> }[] } | null>;
}

const MAXIMO = 12;
const janela = document.querySelector<HTMLDialogElement>("#busca")!;
const textos = JSON.parse(janela.dataset.textos!) as Record<string, string>;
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

function item(a: Achado) {
  const li = document.createElement("li");
  const link = document.createElement("a");
  link.href = a.url.replace(/\/$/, "");
  const tipo = document.createElement("span");
  tipo.className = "busca-tipo";
  tipo.textContent = [{ aula: textos.tipoAula, pergunta: textos.tipoPergunta, "trade-off": textos.tipoTradeOff, sistema: textos.tipoSistema, projeto: textos.tipoProjeto }[a.meta.tipo ?? ""] ?? textos.tipoConceito, a.meta.trilha].filter(Boolean).join(" · ");
  const titulo = document.createElement("b");
  titulo.textContent = a.meta.title ?? link.pathname;
  const trecho = document.createElement("span");
  trecho.className = "busca-trecho";
  trecho.innerHTML = a.excerpt; // o Pagefind escapa o texto e só acrescenta <mark>
  link.append(tipo, titulo, trecho);
  li.append(link);
  return li;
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
  try {
    const pagefind = await carregar();
    const busca = await pagefind.debouncedSearch(q, tipo ? { filters: { tipo } } : {}, 120);
    if (!busca || minha !== vez) return; // já há uma busca mais nova
    const achados = await Promise.all(busca.results.slice(0, MAXIMO).map((r) => r.data()));
    if (minha !== vez) return;
    lista.replaceChildren(...achados.map(item));
    mostrada = pedida();
    if (abrirPrimeiro) lista.querySelector("a")?.click();
    abrirPrimeiro = false;
    const n = busca.results.length;
    trilhas.hidden = n > 0;
    estado.textContent =
      n === 0 ? preencher(textos.nada!, { q }) : n === 1 ? textos.um! : preencher(n > MAXIMO ? textos.primeiros! : textos.varios!, { n, m: MAXIMO });
  } catch {
    if (minha !== vez) return;
    lista.replaceChildren();
    estado.textContent = textos.erro!;
  }
}

function abrir() {
  if (janela.open) return;
  janela.showModal();
  campo.focus();
  campo.select();
  carregar().catch(() => (estado.textContent = textos.erro!));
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
