/** Simulado sorteado: sorteia, guarda a cada tecla, corrige pergunta por pergunta e aponta o que estudar. */
import type { DadosSorteio } from "../../lib/aprendizado/dadosSorteio";
import { faltouNivel, oQueEstudar, sortear, type Nivel } from "../../lib/aprendizado/sorteio";
import { praticar } from "./pratica";
import { progresso, type Tentativa } from "./progresso";
import { ligarTabelas } from "./tabelas";

type Textos = Record<string, string> & { niveis: Record<number, string>; temas: Record<string, string> };
type Sorteada = Tentativa & Required<Pick<Tentativa, "perguntas" | "deuConta" | "antes" | "minutos">>;

const ID = "sorteado";
const pagina = document.querySelector<HTMLElement>("[data-sorteado]")!;
const $ = <T extends Element = HTMLElement>(s: string) => pagina.querySelector<T>(s)!;
const { fichas, conceitos, textos } = JSON.parse($("[data-dados]").textContent!) as DadosSorteio & { textos: Textos };
const porId = new Map(fichas.map((f) => [f.id, f]));
const form = $<HTMLFormElement>(".sorteado-inicio");
const aviso = $(".passo-aviso");
const topo = $(".sorteado-topo");
const ripas = $(".ripas");
const tempo = $(".sim-tempo");
const tela = $(".sorteado-tela");
const ficar = $("[data-ficar]");
const diz = (chave: string, valores: Record<string, string | number> = {}) => Object.entries(valores).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), textos[chave] as string);

function lida(): Sorteada | undefined {
  const t = progresso.simulado(ID);
  // Pergunta que saiu do banco desarruma a ordem das respostas: melhor sortear de novo.
  return t?.perguntas?.length && t.perguntas.every((id) => porId.has(id)) ? { ...t, perguntas: t.perguntas, deuConta: t.deuConta ?? {}, antes: t.antes ?? [], minutos: t.minutos ?? 30 } : undefined;
}
let t = lida();
let escolhendo = !t;
let revendo: string | undefined;
const salvar = () => progresso.salvarSimulado(ID, t);

/** Um elemento com classe, texto e filhos, para as telas abaixo ficarem legíveis. */
function el<K extends keyof HTMLElementTagNameMap>(nome: K, attrs: Record<string, string> = {}, ...filhos: (Node | string)[]) {
  const e = document.createElement(nome);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...filhos);
  return e;
}
function botao(texto: string, aoTocar: () => void, forte = false) {
  const b = el("button", { type: "button", class: forte ? "botao botao-forte" : "botao" }, texto);
  b.addEventListener("click", aoTocar);
  return b;
}

// Texto das perguntas: vem pronto da página de cada uma, no mesmo idioma desta.
interface Passo { pergunta: string; id: string; indice: number; de: number; abertura: Element | null; elemento: Element; esperado: Element | null }
const paginas = new Map<string, Promise<Document>>();
function buscar(id: string) {
  let p = paginas.get(id);
  if (!p) {
    p = fetch(porId.get(id)!.url).then(async (r) => {
      if (!r.ok) throw new Error(`${r.status} em ${id}`);
      return new DOMParser().parseFromString(await r.text(), "text/html");
    });
    p.catch(() => paginas.delete(id));
    paginas.set(id, p);
  }
  return p;
}
let passos: Passo[] = [];
async function carregar(ids: string[]) {
  const docs = await Promise.all(ids.map(buscar));
  return docs.flatMap((doc, i) => {
    const elementos = [...doc.querySelectorAll(".passo")];
    if (!elementos.length) throw new Error(`Página sem perguntas: ${ids[i]}`);
    return elementos.map((elemento, indice): Passo => ({
      pergunta: elemento.querySelector("h2")!.innerHTML, id: ids[i]!, indice, de: elementos.length, elemento,
      abertura: doc.querySelector(".sequencia .abertura"), esperado: doc.querySelector(".sequencia .esperado"),
    }));
  });
}
const copia = (e: Element) => document.importNode(e, true);

function enunciado(p: Passo, meta: string, titulo: "h2" | "h3", resumido: boolean) {
  const partes: Node[] = [el("p", { class: "banco-meta" }, p.de > 1 ? `${meta} · ${diz("parte", { i: p.indice + 1, n: p.de })}` : meta)];
  if (p.abertura) {
    const abertura = copia(p.abertura);
    partes.push(p.indice === 0 && !resumido ? abertura : el("details", {}, el("summary", { class: "botao" }, textos.situacao!), abertura));
  }
  const h = el(titulo, { tabindex: "-1", class: "sorteado-pergunta" });
  h.innerHTML = p.pergunta;
  partes.push(h);
  const trecho = p.elemento.querySelector(":scope > .trecho");
  if (trecho) partes.push(copia(trecho));
  return partes;
}

function respondendo() {
  const atual = Math.min(t!.passo, passos.length - 1);
  const p = passos[atual]!;
  const n = t!.perguntas.indexOf(p.id);
  const caixa = el("textarea", { id: "resposta", rows: "7", autocomplete: "off" });
  caixa.value = t!.respostas[atual] ?? "";
  caixa.addEventListener("input", () => {
    t!.respostas[atual] = caixa.value;
    salvar();
  });
  const ir = (passo: number) => {
    t!.passo = passo;
    aviso.textContent = "";
    salvar();
    mostrar(true);
  };
  const botoes = el("div", { class: "passo-botoes" });
  if (atual > 0) botoes.append(botao(textos.anterior!, () => ir(atual - 1)));
  if (atual < passos.length - 1) botoes.append(botao(textos.proxima!, () => ir(atual + 1), true));
  else botoes.append(botao(textos.terminar!, () => { t!.fim = Date.now(); aviso.textContent = ""; salvar(); mostrar(true); }, true));

  // Dois toques para largar, sem caixa de confirmação do navegador.
  let certeza = false;
  const largar = botao(textos.largar!, () => {
    if (certeza) return escolher();
    certeza = true;
    largar.textContent = textos.confirmar!;
  });
  largar.addEventListener("blur", () => { certeza = false; largar.textContent = textos.largar!; });

  tela.replaceChildren(
    ...enunciado(p, `${diz("posicao", { i: n + 1, n: t!.perguntas.length })} · ${textos.temas[porId.get(p.id)!.tema]}`, "h2", false),
    el("div", { class: "passo-resposta" }, el("label", { for: "resposta" }, textos.resposta!), caixa),
    botoes,
    el("p", { class: "sorteado-largar" }, largar),
  );
}

function corrigindo(id: string) {
  const ficha = porId.get(id)!;
  const n = t!.perguntas.indexOf(id);
  const partes: Node[] = [];
  const meta = `${diz("corrigindo", { i: n + 1, n: t!.perguntas.length })} · ${textos.niveis[ficha.nivel]}`;
  passos.forEach((p, i) => {
    if (p.id !== id) return;
    partes.push(...enunciado(p, meta, "h2", false));
    const escrita = t!.respostas[i]?.trim();
    partes.push(el("p", { class: "sorteado-sua" }, el("b", {}, textos.suaResposta!), el("span", {}, escrita || textos.semResposta!)));
    const gabarito = copia(p.elemento.querySelector(".gabarito")!) as HTMLElement;
    // A simulação e os botões de progresso só funcionam na página da pergunta.
    gabarito.querySelectorAll(".duas, .deu-conta").forEach((e) => e.remove());
    partes.push(gabarito);
  });
  const esperado = passos.find((p) => p.id === id)!.esperado;
  if (esperado) {
    const e = copia(esperado) as HTMLDetailsElement;
    e.open = true;
    partes.push(e);
  }
  if (id in t!.deuConta) partes.push(el("div", { class: "passo-botoes" }, botao(textos.voltarResultado!, () => { revendo = undefined; mostrar(true); }, true)));
  else {
    const dizer = (certo: boolean) => () => {
      t!.deuConta[id] = certo;
      salvar();
      for (const c of ficha.conceitos) praticar(c, certo);
      mostrar(true);
    };
    partes.push(
      el("div", { class: "sorteado-nota", role: "group", "aria-labelledby": "deu-conta" },
        el("h3", { id: "deu-conta" }, textos.deuConta!), el("p", { class: "passo-dica" }, textos.deuContaDica!),
        el("div", { class: "passo-botoes" }, botao(textos.sim!, dizer(true)), botao(textos.nao!, dizer(false)))),
    );
  }
  tela.replaceChildren(...partes);
}

function resultado() {
  const { perguntas, deuConta } = t!;
  const certas = perguntas.filter((id) => deuConta[id]).length;
  const { conceitos: estudar, soltas } = oQueEstudar(perguntas.map((id) => porId.get(id)!), deuConta);
  const placar = perguntas.length > 1 ? diz("placar", { a: certas, n: perguntas.length }) : textos[certas ? "placarUm" : "placarUmNao"]!;
  const partes: Node[] = [el("h2", { tabindex: "-1", class: "sim-fim-titulo" }, textos.resultado!), el("p", {}, placar)];
  if (estudar.length > 1 && estudar[0]!.de.length > estudar[1]!.de.length) partes.push(el("p", {}, textos.comecePor!));
  if (estudar.length) {
    partes.push(el("ol", { class: "sorteado-estudar" }, ...estudar.map(({ id, de }) =>
      el("li", {}, el("a", { href: conceitos[id]!.url }, conceitos[id]!.titulo), el("span", {}, `${textos.veioDe} ${de.map((q) => porId.get(q)!.titulo).join(" · ")}`)))));
  }
  if (soltas.length) partes.push(el("h3", {}, textos.refazer!), el("ul", { class: "sorteado-estudar" }, ...soltas.map((id) => el("li", {}, el("a", { href: porId.get(id)!.url }, porId.get(id)!.titulo)))));
  if (certas === perguntas.length) partes.push(el("p", {}, textos.nadaAEstudar!));
  partes.push(
    el("p", { class: "passo-botoes" }, botao(textos.outro!, escolher, true)),
    el("h3", {}, textos.perguntas!),
    el("ul", { class: "sorteado-perguntas" }, ...perguntas.map((id) => {
      const rever = botao(textos.rever!, () => { revendo = id; mostrar(true); });
      rever.setAttribute("aria-label", `${textos.rever}: ${porId.get(id)!.titulo}`);
      return el("li", {}, el("span", {}, porId.get(id)!.titulo, el("small", { class: deuConta[id] ? "deu" : "faltou" }, textos[deuConta[id] ? "sim" : "nao"]!)), rever);
    })),
  );
  tela.replaceChildren(...partes);
}

function relogio() {
  tempo.hidden = !t || !!t.fim || !t.relogio;
  if (tempo.hidden) return;
  const restam = t!.minutos - Math.round((Date.now() - t!.inicio) / 60_000);
  tempo.textContent = restam > 0 ? diz("restam", { n: restam }) : textos.passou!;
}

function mostrar(foco = false) {
  form.hidden = !escolhendo;
  ficar.hidden = !t;
  $(".sorteado-resumo").hidden = !escolhendo;
  topo.hidden = tela.hidden = escolhendo;
  if (escolhendo) return foco ? form.querySelector<HTMLInputElement>("input:checked")!.focus() : undefined;
  const corrigir = t!.fim ? (revendo ?? t!.perguntas.find((id) => !(id in t!.deuConta))) : undefined;
  if (corrigir) corrigindo(corrigir);
  else if (t!.fim) resultado();
  else respondendo();
  ligarTabelas(tela);
  // Enquanto responde, a ripa acende na pergunta que já ficou para trás. Na correção, na que a pessoa deu conta.
  const atual = t!.perguntas.indexOf(passos[Math.min(t!.passo, passos.length - 1)]!.id);
  ripas.replaceChildren(...t!.perguntas.map((id, i) => {
    const r = document.createElement("i");
    r.toggleAttribute("data-feito", t!.fim ? !!t!.deuConta[id] : i < atual);
    return r;
  }));
  relogio();
  if (!foco) return;
  tela.querySelector<HTMLElement>("h2")!.focus({ preventScroll: true });
  topo.scrollIntoView({ block: "start" });
}

function escolher() {
  escolhendo = true;
  mostrar(true);
  window.scrollTo(0, 0);
}
ficar.addEventListener("click", () => { escolhendo = false; void abrir(); });

/** Busca o texto e mostra. Sem internet, avisa e deixa a tentativa guardada como estava. */
async function abrir() {
  aviso.textContent = textos.carregando!;
  try {
    passos = await carregar(t!.perguntas);
    aviso.textContent = "";
    mostrar(true);
    return true;
  } catch {
    aviso.replaceChildren(textos.erro!, " ");
    escolhendo = true;
    mostrar();
    return false;
  }
}

const parametros = new URL(location.href).searchParams;
for (const nome of ["nivel", "minutos"]) form.querySelector<HTMLInputElement>(`input[name=${nome}][value="${CSS.escape(parametros.get(nome) ?? "")}"]`)?.click();
const area = form.querySelector("select")!;
area.value = parametros.get("area") ?? "";
if (area.selectedIndex < 0) area.value = "";

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const pedido = { nivel: Number(f.get("nivel")) as Nivel, area: String(f.get("area")), minutos: Number(f.get("minutos")) };
  const url = new URL(location.href);
  for (const [k, v] of Object.entries(pedido)) v ? url.searchParams.set(k, String(v)) : url.searchParams.delete(k);
  history.replaceState(history.state, "", url);

  const antes = t ? [...new Set([...t.antes, ...t.perguntas])] : [];
  const perguntas = sortear(fichas, pedido, antes);
  if (!perguntas.length) {
    aviso.textContent = textos.nenhuma!;
    return;
  }
  const guardada = t;
  t = { inicio: Date.now(), passo: 0, relogio: f.has("relogio"), ia: "", respostas: [], notas: {}, minutos: pedido.minutos, perguntas, deuConta: {}, antes };
  escolhendo = false;
  revendo = undefined;
  // Só troca a tentativa guardada depois que o texto chegou.
  if (await abrir()) {
    salvar();
    if (faltouNivel(perguntas.map((id) => porId.get(id)!), pedido.nivel)) aviso.textContent = textos.faltouNivel!;
  } else {
    t = guardada;
    mostrar();
  }
});

setInterval(relogio, 15_000);
if (t) void abrir();
else mostrar();
