/** Preencher o assunto nos pedidos de estudo e copiá-los. */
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

  raiz.querySelectorAll<HTMLButtonElement>("[data-copiar]").forEach((botao) => {
    const bloco = botao.closest<HTMLElement>("[data-bloco]")!;
    const aviso = bloco.querySelector<HTMLElement>("[role=status]")!;
    botao.hidden = false;
    botao.addEventListener("click", async () => {
      const pre = bloco.querySelector("pre")!;
      try {
        await navigator.clipboard.writeText(pre.textContent!);
        aviso.textContent = raiz.dataset.feito!;
      } catch {
        // Sem área de transferência: o texto fica selecionado.
        getSelection()!.selectAllChildren(pre);
        aviso.textContent = raiz.dataset.falhou!;
      }
    });
  });
});
