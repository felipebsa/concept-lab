/** Confere a alternativa escolhida e mostra a explicação dela. */
const ICONE = (d: string) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

document.querySelectorAll<HTMLElement>("[data-quiz]").forEach((quiz) => {
  const textos = quiz.dataset;
  quiz.querySelectorAll("fieldset").forEach((grupo) => {
    const botao = grupo.querySelector("button")!;
    const retorno = grupo.querySelector<HTMLElement>(".retorno")!;
    botao.hidden = false;
    let respondida = false;

    const limpar = () => {
      retorno.textContent = "";
      retorno.removeAttribute("data-certo");
      botao.removeAttribute("aria-disabled");
      botao.textContent = textos.conferir!;
    };
    grupo.addEventListener("change", limpar);

    botao.addEventListener("click", () => {
      if (retorno.dataset.certo === "true") return; // já contou: clicar de novo não soma outro acerto
      const escolhida = grupo.querySelector<HTMLInputElement>("input:checked");
      if (retorno.dataset.certo === "false") {
        if (escolhida) escolhida.checked = false;
        limpar();
        grupo.querySelector("input")!.focus();
        return;
      }
      if (!escolhida) {
        retorno.textContent = textos.escolha!;
        return;
      }
      const certo = escolhida.hasAttribute("data-correta");
      retorno.dataset.certo = String(certo);
      const titulo = document.createElement("b");
      titulo.innerHTML = ICONE(certo ? "M4 12l5 5L20 6" : "M6 6l12 12M18 6L6 18");
      titulo.append(certo ? textos.certo! : textos.errado!);
      retorno.replaceChildren(titulo, escolhida.dataset.explica!);
      if (certo) botao.setAttribute("aria-disabled", "true");
      else botao.textContent = textos.refazer!;
      quiz.dispatchEvent(new CustomEvent("resposta", { bubbles: true, detail: { conceito: textos.quiz, certo, chave: grupo.dataset.chave, primeira: !respondida } }));
      respondida = true;
    });
  });
});
