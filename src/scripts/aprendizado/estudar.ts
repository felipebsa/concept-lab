/** Preenche o assunto nos pedidos de estudo. */
import { montarEstudo, type Modo } from "./pedido";
import type { Lang } from "../../i18n/aprendizado";

document.querySelectorAll<HTMLElement>("[data-estudar]").forEach((raiz) => {
  const lang = raiz.dataset.lang as Lang;
  const campo = raiz.querySelector<HTMLInputElement>("[data-campo]")!;
  const atualizar = () => {
    raiz.querySelectorAll<HTMLElement>("[data-modo]").forEach((pre) => {
      pre.textContent = montarEstudo(lang, pre.dataset.modo as Modo, campo.value);
    });
  };
  campo.addEventListener("input", atualizar);
  atualizar(); // o navegador pode devolver o campo preenchido ao voltar
});
