/** Raízes de uma linguagem: no computador há sempre uma aberta; no celular, tocar de novo fecha. */
const raizes = document.querySelector<HTMLElement>("[data-raizes]");
if (raizes) {
  const botoes = [...raizes.querySelectorAll<HTMLButtonElement>(".raiz button")];
  const desenhos = [...raizes.querySelectorAll("path")];
  const larga = matchMedia("(min-width: 900px)");
  const abrir = (escolhida: number) => {
    botoes.forEach((b, i) => {
      b.setAttribute("aria-expanded", String(i === escolhida));
      document.getElementById(b.getAttribute("aria-controls")!)!.toggleAttribute("data-fechada", i !== escolhida);
      desenhos[i]!.classList.toggle("ativa", i === escolhida);
    });
  };
  // A raiz escolhida é desenhada por cima das outras.
  const porCima = (i: number) => desenhos[i]?.parentElement!.append(desenhos[i]!);
  porCima(botoes.findIndex((b) => b.getAttribute("aria-expanded") === "true"));
  botoes.forEach((b, i) => b.addEventListener("click", () => {
    const aberto = b.getAttribute("aria-expanded") === "true";
    abrir(aberto && !larga.matches ? -1 : i);
    porCima(i);
  }));
  // Quem fechou tudo no celular e alargou a janela volta a ver uma área.
  larga.addEventListener("change", () => { if (larga.matches && !botoes.some((b) => b.getAttribute("aria-expanded") === "true")) abrir(0); });
}
