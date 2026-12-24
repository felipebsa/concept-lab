/** Copiar os pedidos de estudo e guardar o que a pessoa escreveu em "Explique você". */
import { montarEstudo, montarExplicacao, type Modo } from "./pedido";
import { progresso } from "./progresso";
import type { Lang } from "../../i18n/aprendizado";

document.querySelectorAll<HTMLElement>("[data-estudar]").forEach((raiz) => {
  const lang = raiz.dataset.lang as Lang;
  const campo = raiz.querySelector<HTMLInputElement | HTMLTextAreaElement>("[data-campo]")!;
  const chave = raiz.dataset.chave;
  if (chave) campo.value = progresso.resposta(chave);

  const atualizar = () => {
    raiz.querySelectorAll<HTMLElement>("[data-modo]").forEach((pre) => {
      pre.textContent = montarEstudo(lang, pre.dataset.modo as Modo, campo.value);
    });
  };
  campo.addEventListener("input", () => {
    if (chave) progresso.salvarResposta(chave, campo.value);
    else atualizar();
  });
  atualizar(); // o navegador pode devolver o campo preenchido ao voltar

  raiz.querySelectorAll<HTMLButtonElement>("[data-copiar]").forEach((botao) => {
    const bloco = botao.closest<HTMLElement>("[data-bloco]")!;
    const aviso = bloco.querySelector<HTMLElement>("[role=status]")!;
    botao.hidden = false;
    botao.addEventListener("click", async () => {
      const pre = bloco.querySelector("pre")!;
      if (chave) pre.textContent = montarExplicacao(lang, raiz.dataset.pergunta!, campo.value);
      try {
        await navigator.clipboard.writeText(pre.textContent!);
        aviso.textContent = raiz.dataset.feito!;
      } catch {
        // Sem área de transferência: o texto fica na tela, já selecionado.
        pre.hidden = false;
        getSelection()!.selectAllChildren(pre);
        aviso.textContent = raiz.dataset.falhou!;
      }
    });
  });
});
