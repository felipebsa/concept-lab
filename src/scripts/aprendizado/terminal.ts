/** Terminal simulado: mostra um passo a cada comando certo. */
import { mesmoComando } from "./comando";

document.querySelectorAll<HTMLElement>("[data-terminal]").forEach((terminal) => {
  const textos = JSON.parse(terminal.dataset.textos!) as Record<string, string>;
  const tela = terminal.querySelector<HTMLElement>(".terminal-tela")!;
  const passos = [...tela.querySelectorAll<HTMLElement>(":scope > li")];
  const form = terminal.querySelector("form")!;
  const campo = form.querySelector("input")!;
  const estado = terminal.querySelector<HTMLElement>(".terminal-estado")!;
  const ajuda = terminal.querySelector<HTMLElement>(".terminal-ajuda")!;
  const usar = ajuda.querySelector<HTMLButtonElement>("[data-usar]")!;
  const recomecar = ajuda.querySelector<HTMLButtonElement>("[data-recomecar]")!;
  const aceitos = (i: number) => JSON.parse(passos[i]!.dataset.aceita!) as string[];
  const pede = (i: number) => passos[i]!.querySelector(".terminal-pede")!.textContent!;
  let atual = 0;

  function mostrar() {
    passos.forEach((p, i) => (p.hidden = i >= atual));
    const acabou = atual === passos.length;
    estado.textContent = acabou ? textos.fim! : textos.passo!.replace("{i}", String(atual + 1)).replace("{n}", String(passos.length)).replace("{pede}", pede(atual));
    form.hidden = acabou;
    usar.hidden = acabou;
    recomecar.hidden = atual === 0;
    tela.scrollTop = tela.scrollHeight;
  }

  function enviar(texto: string) {
    if (!texto.trim()) return;
    if (!aceitos(atual).some((c) => mesmoComando(texto, c))) {
      estado.textContent = textos.outro!.replace("{pede}", pede(atual));
      return;
    }
    passos[atual]!.querySelector(".terminal-comando")!.textContent = texto.trim().replace(/^\$\s*/, "");
    atual++;
    campo.value = "";
    mostrar();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    enviar(campo.value);
  });
  usar.addEventListener("click", () => {
    enviar(aceitos(atual)[0]!);
    if (atual === passos.length) recomecar.focus();
  });
  recomecar.addEventListener("click", () => {
    atual = 0;
    mostrar();
    campo.focus();
  });
  form.hidden = false;
  ajuda.hidden = false;
  mostrar();
});
