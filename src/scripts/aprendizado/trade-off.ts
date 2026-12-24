/** Decidir antes de ver a análise, e copiar o pedido para a IA. */
document.querySelectorAll<HTMLElement>("[data-decida]").forEach((secao) => {
  secao.querySelectorAll("fieldset").forEach((caso) => {
    const botao = caso.querySelector("button")!;
    const aviso = caso.querySelector<HTMLElement>("[role=status]")!;
    const analise = caso.querySelector("details")!;
    botao.hidden = false;
    analise.hidden = true;

    const marcar = () => {
      const escolhida = caso.querySelector<HTMLInputElement>("input:checked");
      caso.querySelectorAll<HTMLElement>("[data-opcao]").forEach((item) => {
        item.querySelector("em")?.remove();
        const sua = item.dataset.opcao === escolhida?.value;
        item.toggleAttribute("data-sua", sua);
        if (!sua) return;
        const selo = document.createElement("em");
        selo.textContent = secao.dataset.sua!;
        item.querySelector("p")!.append(" ", selo);
      });
      return escolhida;
    };

    caso.addEventListener("change", () => {
      aviso.textContent = "";
      if (!analise.hidden) marcar(); // depois de aberta, trocar a escolha só muda o selo
    });
    botao.addEventListener("click", () => {
      if (!marcar()) {
        aviso.textContent = secao.dataset.aviso!;
        return;
      }
      analise.hidden = false;
      analise.open = true;
      botao.hidden = true;
      analise.querySelector("summary")!.focus();
    });
  });
});

document.querySelectorAll<HTMLElement>("[data-pedido]").forEach((secao) => {
  const botao = secao.querySelector("button")!;
  const retorno = secao.querySelector<HTMLElement>("[role=status]")!;
  botao.hidden = false;
  botao.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(secao.querySelector("pre")!.textContent!);
      retorno.textContent = secao.dataset.feito!;
    } catch {
      retorno.textContent = secao.dataset.falhou!;
    }
  });
});
