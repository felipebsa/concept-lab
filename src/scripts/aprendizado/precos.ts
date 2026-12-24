/** Abre todos os preços de uma vez, para quem voltou só para rever. */
document.querySelectorAll<HTMLButtonElement>("[data-abrir-precos]").forEach((botao) => {
  botao.hidden = false;
  botao.addEventListener("click", () => {
    document.querySelectorAll<HTMLDetailsElement>(".decisoes details").forEach((d) => (d.open = true));
    botao.hidden = true;
    document.querySelector<HTMLElement>(".decisoes summary")?.focus();
  });
});
