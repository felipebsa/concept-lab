/** Guarda a explicação da pessoa e copia o pedido para a IA. */
import type { Lang } from "../../i18n/aprendizado";
import { montarPedido } from "./pedido";
import { progresso } from "./progresso";

document.querySelectorAll<HTMLElement>("[data-explique]").forEach((bloco) => {
  const chave = `conceito:${bloco.dataset.explique}`;
  const caixa = bloco.querySelector<HTMLTextAreaElement>("label textarea")!;
  const botao = bloco.querySelector("button")!;
  const aviso = bloco.querySelector<HTMLElement>(".explique-aviso")!;
  const manual = bloco.querySelector<HTMLTextAreaElement>(".explique-pedido")!;
  caixa.value = progresso.resposta(chave);
  caixa.addEventListener("input", () => progresso.salvarResposta(chave, caixa.value));
  botao.hidden = false;
  botao.addEventListener("click", async () => {
    const texto = montarPedido(bloco.dataset.lang as Lang, {
      contexto: bloco.dataset.contexto!,
      pergunta: bloco.querySelector(".explique-pergunta")!.textContent!.trim(),
      resposta: caixa.value,
    });
    try {
      await navigator.clipboard.writeText(texto);
      manual.hidden = true;
      aviso.textContent = bloco.dataset.copiado!;
    } catch {
      aviso.textContent = bloco.dataset.copiarManual!;
      manual.value = texto;
      manual.hidden = false;
      manual.select();
    }
  });
});
