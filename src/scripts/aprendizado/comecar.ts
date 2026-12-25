/** Formulário de "Por onde começar". A escolha fica no endereço, para voltar ou mandar o link. */
import { INICIO, sugerir, termosDoPedido, type Item, type Stack } from "../../lib/aprendizado/sugerir";
import { montarEstudo } from "./pedido";
import type { Lang } from "../../i18n/aprendizado";

const pagina = document.querySelector<HTMLElement>(".comecar")!;
const lang = pagina.dataset.lang as Lang;
const textos = JSON.parse(pagina.dataset.textos!) as { um: string; varios: string; erro: string; escolha: string; porque: string; tipos: Record<Item["tipo"], string> };
const form = pagina.querySelector("form")!;
const campo = form.querySelector<HTMLInputElement>("[name=q]")!;
const caixas = [...form.querySelectorAll<HTMLInputElement>("[name=s]")];
const estado = pagina.querySelector<HTMLElement>(".banco-contagem")!;
const lista = pagina.querySelector<HTMLOListElement>(".banco-lista")!;
const nada = pagina.querySelector<HTMLElement>(".comecar-nada")!;
/** O aviso para quem nunca programou, que fica no fim da página até alguém dizer que está começando. */
const base = pagina.querySelector<HTMLElement>(".base")!;
const pre = nada.querySelector("pre")!;

let indice: Promise<Item[]> | undefined;
function carregar() {
  indice ??= fetch(pagina.dataset.indice!).then((r) => (r.ok ? (r.json() as Promise<Item[]>) : Promise.reject(r.status)));
  indice.catch(() => (indice = undefined));
  return indice;
}

function no<K extends keyof HTMLElementTagNameMap>(tag: K, texto: string, classe = "") {
  const el = document.createElement(tag);
  el.textContent = texto;
  if (classe) el.className = classe;
  return el;
}

async function mostrar() {
  const texto = campo.value.trim();
  const stacks = caixas.filter((c) => c.checked).map((c) => c.value as Stack);
  const url = new URL(location.href);
  url.search = "";
  if (texto) url.searchParams.set("q", texto);
  stacks.forEach((s) => url.searchParams.append("s", s));
  history.replaceState(history.state, "", url);

  lista.replaceChildren();
  nada.hidden = true;
  const termos = termosDoPedido(texto);
  if (termos.includes(INICIO)) estado.before(base);
  else pagina.append(base);
  if (!termos.length && !stacks.length) {
    estado.textContent = textos.escolha;
    return;
  }
  let itens: Item[];
  try {
    itens = (await carregar()).filter((i) => i.tipo !== "base"); // o aviso já está na página
  } catch {
    estado.textContent = textos.erro;
    return;
  }
  const achados = sugerir(itens, texto, stacks);
  lista.replaceChildren(
    ...achados.map((a) => {
      const li = document.createElement("li");
      const titulo = document.createElement("h2");
      const link = no("a", a.titulo);
      link.href = a.url;
      titulo.append(link);
      li.append(no("p", textos.tipos[a.tipo], "banco-meta"), titulo);
      // Pergunta de um passo só teria o título repetido como resumo.
      if (a.resumo !== a.titulo) li.append(no("p", a.resumo.length > 180 ? `${a.resumo.slice(0, 177).trimEnd()}...` : a.resumo));
      if (a.porque.length) li.append(no("p", `${textos.porque} ${a.porque.join(", ")}`, "estudar-dica"));
      return li;
    }),
  );
  const n = achados.length;
  estado.textContent = n === 0 ? "" : n === 1 ? textos.um : textos.varios.replace("{n}", String(n));
  nada.hidden = n > 0;
  if (!n) {
    pre.textContent = montarEstudo(lang, "aprender", texto);
    nada.querySelector("[role=status]")!.textContent = "";
  }
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  void mostrar();
});
caixas.forEach((c) => c.addEventListener("change", () => void mostrar()));
const inicial = new URL(location.href).searchParams;
campo.value = inicial.get("q") ?? "";
caixas.forEach((c) => (c.checked = inicial.getAll("s").includes(c.value)));
form.hidden = false;
void mostrar();
