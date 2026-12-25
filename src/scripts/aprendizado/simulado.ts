/** Anda pelo simulado e guarda tudo a cada tecla, para recarregar sem perder. */
import { ligarDeuConta, ligarMarcas } from "./pratica";
import { progresso, type Tentativa } from "./progresso";

const pagina = document.querySelector<HTMLElement>("[data-simulado]")!;
const id = pagina.dataset.simulado!;
const textos = JSON.parse(pagina.dataset.textos!) as Record<string, string> & { criterios: Record<string, string[]>; ias: Record<string, string> };
const $ = <T extends Element = HTMLElement>(s: string) => pagina.querySelector<T>(s)!;
const inicio = $<HTMLFormElement>(".sim-inicio");
const itens = [...pagina.querySelectorAll<HTMLElement>(".passos > li")];
const caixas = itens.map((li) => li.querySelector<HTMLTextAreaElement>(".passo-resposta textarea")!);
const gabaritos = itens.map((li) => li.querySelector<HTMLDetailsElement>(".sim-gabarito")!);
const lista = $(".passos");
const botoes = $(".sim-botoes");
const tempo = $(".sim-tempo");
const rubrica = $(".sim-rubrica");
const tituloFim = $(".sim-fim-titulo");
const material = pagina.querySelector<HTMLElement>(".sim-material");

let t: Tentativa | undefined = progresso.simulado(id);
const salvar = () => progresso.salvarSimulado(id, t);
const esquecer = itens.map((li, i) => ligarMarcas([...li.querySelectorAll<HTMLInputElement>(".pontos input")], `simulado:${id}:${i}`));
const contas = itens.flatMap((li, i) => {
  const grupo = li.querySelector<HTMLElement>(".deu-conta");
  if (!grupo) return [];
  return ligarDeuConta(grupo, () => t?.deuConta?.[i], (v) => {
    (t!.deuConta ??= {})[i] = v;
    salvar();
  });
});
const minutos = (ate: number) => Math.round((ate - t!.inicio) / 60_000);

function relogio() {
  tempo.hidden = !t || (!t.fim && !t.relogio);
  tempo.classList.toggle("correndo", !!t && !t.fim);
  if (!t) return;
  if (t.fim) tempo.textContent = textos.levou!.replace("{n}", String(Math.max(1, minutos(t.fim))));
  else {
    const restam = Number(pagina.dataset.minutos) - minutos(Date.now());
    tempo.textContent = restam > 0 ? textos.restam!.replace("{n}", String(restam)) : textos.passou!;
  }
}

function fraco() {
  const notas = Object.entries(t!.notas);
  const menor = Math.min(...notas.map(([, n]) => n));
  const nomes = notas.filter(([, n]) => n === menor && n < 2).map(([c]) => textos.criterios[c]![0]);
  $(".sim-fraco").textContent = notas.length === Object.keys(textos.criterios).length && nomes.length ? textos.fraco!.replace("{c}", nomes.join(", ")) : "";
}

function mostrar(foco = false) {
  inicio.hidden = !!t;
  lista.hidden = !t;
  if (material) material.hidden = !t;
  botoes.hidden = !t || !!t.fim;
  rubrica.hidden = !t?.fim;
  tituloFim.hidden = !t?.fim;
  relogio();
  if (!t) return;
  contas.forEach((pintar) => pintar());
  const atual = Math.min(t.passo, itens.length - 1);
  itens.forEach((li, i) => {
    li.hidden = !t!.fim && i !== atual;
    gabaritos[i]!.hidden = !t!.fim;
    gabaritos[i]!.open = !!t!.fim;
    caixas[i]!.value = t!.respostas[i] ?? "";
    caixas[i]!.readOnly = !!t!.fim;
    caixas[i]!.placeholder = t!.fim ? textos.semResposta! : "";
    li.querySelector<HTMLElement>(".passo-resposta")!.hidden = false;
  });
  $("[data-anterior]").hidden = atual === 0;
  $("[data-proxima]").hidden = atual === itens.length - 1;
  $("[data-terminar]").hidden = atual !== itens.length - 1;
  rubrica.querySelectorAll<HTMLInputElement>("input[type=radio]").forEach((r) => (r.checked = t!.notas[r.name] === Number(r.value)));
  if (t.fim) fraco();
  if (foco) (t.fim ? tituloFim : itens[atual]!.querySelector("h2")!).focus();
}

inicio.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = new FormData(inicio);
  t = { inicio: Date.now(), passo: 0, relogio: f.has("relogio"), ia: String(f.get("ia")), respostas: [], notas: {} };
  salvar();
  mostrar(true);
});
caixas.forEach((caixa, i) =>
  caixa.addEventListener("input", () => {
    if (!t || t.fim) return;
    t.respostas[i] = caixa.value;
    salvar();
  }),
);
function ir(passo: number) {
  t!.passo = passo;
  salvar();
  mostrar(true);
}
$("[data-anterior]").addEventListener("click", () => ir(t!.passo - 1));
$("[data-proxima]").addEventListener("click", () => ir(t!.passo + 1));
$("[data-terminar]").addEventListener("click", () => {
  t!.fim = Date.now();
  salvar();
  mostrar(true);
});
rubrica.addEventListener("change", (e) => {
  const r = e.target as HTMLInputElement;
  if (r.type !== "radio") return;
  t!.notas[r.name] = Number(r.value);
  salvar();
  fraco();
});
$("[data-copiar]").addEventListener("click", async () => {
  const texto = [
    textos.pedido,
    `${textos.iaRotulo}: ${textos.ias[t!.ia]}`,
    ...itens.map((li, i) => `${i + 1}. ${li.dataset.texto}\n> ${(t!.respostas[i]?.trim() || textos.semResposta!).replaceAll("\n", "\n> ")}`),
  ].join("\n\n");
  const aviso = rubrica.querySelector(".passo-aviso")!;
  const manual = $<HTMLTextAreaElement>(".passo-pedido");
  try {
    await navigator.clipboard.writeText(texto);
    manual.hidden = true;
    aviso.textContent = textos.copiado!;
  } catch {
    aviso.textContent = textos.naoCopiou!;
    manual.value = texto;
    manual.hidden = false;
    manual.select();
  }
});
// Dois toques para apagar, sem caixa de confirmação do navegador.
const recomecar = $("[data-recomecar]");
recomecar.addEventListener("click", () => {
  if (recomecar.textContent !== textos.confirmar) {
    recomecar.textContent = textos.confirmar!;
    return;
  }
  recomecar.textContent = textos.recomecar!;
  t = undefined;
  salvar();
  esquecer.forEach((f) => f());
  mostrar();
  window.scrollTo(0, 0);
});
recomecar.addEventListener("blur", () => (recomecar.textContent = textos.recomecar!));

setInterval(relogio, 15_000);
mostrar();
