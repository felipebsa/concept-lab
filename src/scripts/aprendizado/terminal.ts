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
  const comando = (i: number) => passos[i]!.querySelector(".terminal-comando")!.textContent!;
  let atual = 0;

  function mostrar() {
    passos.forEach((p, i) => (p.hidden = i >= atual));
    const acabou = atual === passos.length;
    estado.textContent = acabou ? textos.fim! : textos.passo!.replace("{i}", String(atual + 1)).replace("{n}", String(passos.length));
    form.hidden = acabou;
    usar.hidden = acabou;
    (usar.previousElementSibling as HTMLElement).hidden = acabou;
    if (!acabou) usar.textContent = comando(atual);
    recomecar.hidden = atual === 0;
    tela.scrollTop = tela.scrollHeight;
  }

  function enviar(texto: string) {
    if (!texto.trim()) return;
    if (!mesmoComando(texto, comando(atual))) {
      estado.textContent = textos.outro!.replace("{comando}", comando(atual));
      return;
    }
    atual++;
    campo.value = "";
    mostrar();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    enviar(campo.value);
  });
  usar.addEventListener("click", () => {
    enviar(comando(atual));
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
