document.querySelectorAll<HTMLElement>("[data-camadas]").forEach((figura) => {
  const grupo = figura.querySelector<HTMLElement>(".camadas-botoes")!;
  const botoes = [...grupo.querySelectorAll<HTMLButtonElement>("button")];
  const tela = figura.querySelector<HTMLElement>(".tela")!;
  const motivo = figura.querySelector<HTMLElement>(".camadas-motivo")!;
  const mostrar = (n: number) => {
    botoes.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    for (let i = 1; i < botoes.length; i++) tela.classList.toggle(`p${i}`, i <= n);
    motivo.textContent = botoes[n]!.dataset.motivo ?? figura.dataset.inicio!;
  };
  botoes.forEach((b, i) => b.addEventListener("click", () => mostrar(i)));
  grupo.hidden = motivo.hidden = false;
  figura.querySelector<HTMLElement>(".camadas-lista")!.hidden = true;
  mostrar(0);
});
