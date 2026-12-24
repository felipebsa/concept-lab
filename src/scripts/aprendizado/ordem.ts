/** Montar a ordem: cada toque certo revela o passo e o porquê dele. */
document.querySelectorAll<HTMLElement>("[data-ordem]").forEach((peca) => {
  const passos = [...peca.querySelectorAll<HTMLElement>("ol > li")];
  const opcoes = peca.querySelector<HTMLElement>(".ordem-opcoes")!;
  const botoes = [...opcoes.querySelectorAll("button")];
  const aviso = peca.querySelector<HTMLElement>(".ordem-aviso")!;
  const refazer = peca.querySelector<HTMLButtonElement>("[data-refazer]")!;
  let feitos = 0;

  const comecar = () => {
    feitos = 0;
    passos.forEach((p) => (p.hidden = true));
    botoes.forEach((b) => (b.hidden = false));
    opcoes.hidden = false;
    refazer.hidden = true;
    aviso.textContent = "";
    aviso.removeAttribute("data-errado");
  };

  botoes.forEach((botao) =>
    botao.addEventListener("click", () => {
      const certo = Number(botao.dataset.passo) === feitos;
      aviso.toggleAttribute("data-errado", !certo);
      if (!certo) {
        aviso.textContent = peca.dataset.errado!;
        return;
      }
      const passo = passos[feitos++]!;
      passo.hidden = false;
      botao.hidden = true;
      const fim = feitos === passos.length;
      // O leitor de tela ouve o porquê; na tela ele já aparece na lista.
      aviso.textContent = fim ? peca.dataset.fim! : `${peca.dataset.certo} ${passo.querySelector("span")!.textContent}`;
      opcoes.hidden = fim;
      refazer.hidden = !fim;
      // O botão com foco sumiu: leva o foco para o próximo.
      (fim ? refazer : botoes.find((b) => !b.hidden))?.focus();
    }),
  );
  refazer.addEventListener("click", () => {
    comecar();
    botoes[0]!.focus();
  });
  comecar();
});
