document.querySelectorAll<HTMLElement>("[data-troca]").forEach((figura) => {
  const botoes = figura.querySelectorAll("button");
  const fonte = figura.querySelector<HTMLElement>(".troca-fonte")!;
  botoes.forEach((botao) =>
    botao.addEventListener("click", () => {
      botoes.forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
      fonte.querySelector("[data-nome]")!.textContent = botao.dataset.funcao!;
      fonte.querySelector("[data-texto]")!.textContent = botao.dataset.detalhe!;
      fonte.classList.remove("entrando");
      void fonte.offsetWidth; // reinicia a animação
      fonte.classList.add("entrando");
    }),
  );
});
