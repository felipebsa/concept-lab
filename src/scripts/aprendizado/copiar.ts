/** Botão que copia o texto do bloco indicado em `data-copia`. Sem permissão, seleciona o texto para a pessoa copiar. */
document.querySelectorAll<HTMLButtonElement>("[data-copia]").forEach((botao) => {
  const alvo = document.getElementById(botao.dataset.copia!)!;
  const aviso = botao.parentElement!.querySelector<HTMLElement>("[role=status]")!;
  botao.hidden = false;
  botao.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(alvo.textContent!);
      aviso.textContent = botao.dataset.copiado!;
    } catch {
      getSelection()?.selectAllChildren(alvo);
      aviso.textContent = botao.dataset.copiarManual!;
    }
  });
});
