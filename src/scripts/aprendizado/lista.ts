/** Botões "Pôr na lista", iguais no banco e na página da pergunta. */
import { progresso } from "./progresso";

export function ligarBotoesDeLista(aoMudar: () => void = () => {}) {
  const botoes = document.querySelectorAll<HTMLButtonElement>("button[data-lista]");
  const mostrar = () => {
    const lista = progresso.lista();
    botoes.forEach((b) => {
      const tem = lista.includes(b.dataset.lista!);
      b.setAttribute("aria-pressed", String(tem));
      b.textContent = tem ? b.dataset.tirar! : b.dataset.por!;
      b.hidden = false;
    });
  };
  mostrar();
  botoes.forEach((b) =>
    b.addEventListener("click", () => {
      progresso.alternarNaLista(b.dataset.lista!);
      mostrar();
      aoMudar();
    }),
  );
}
