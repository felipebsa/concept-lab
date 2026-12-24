/** Anda pela linha do tempo das duas requisições, um passo por toque. */
document.querySelectorAll<HTMLElement>("[data-duas]").forEach((figura) => {
  const modos = figura.querySelectorAll<HTMLButtonElement>("[data-modo]");
  const linhas = figura.querySelectorAll<HTMLElement>("[data-linha]");
  const avancar = figura.querySelector<HTMLButtonElement>("[data-avancar]")!;
  const contagem = figura.querySelector("output")!;
  const pergunta = figura.querySelector<HTMLElement>(".duas-pergunta")!;
  let atual = "";
  let feitos = 0;

  const mostrar = () => {
    linhas.forEach((linha) => {
      linha.hidden = linha.dataset.linha !== atual;
      if (linha.hidden) return;
      const passos = [...linha.querySelectorAll<HTMLElement>("li")];
      passos.forEach((passo, i) => {
        passo.hidden = i >= feitos;
        passo.toggleAttribute("data-agora", i === feitos - 1);
      });
      const ultimo = passos[feitos - 1];
      const acabou = feitos === passos.length;
      contagem.textContent = ultimo?.dataset.contratos ?? "0";
      contagem.toggleAttribute("data-invalido", contagem.textContent === "2");
      pergunta.textContent = ultimo?.dataset.pergunta ?? "";
      linha.querySelector<HTMLElement>(".duas-fim")!.hidden = !acabou;
      avancar.textContent = (acabou ? figura.dataset.recomecar : figura.dataset.proximo)!;
    });
  };
  const trocar = (modo: string) => {
    atual = modo;
    feitos = 1;
    modos.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === modo)));
    mostrar();
  };

  modos.forEach((b) => b.addEventListener("click", () => trocar(b.dataset.modo!)));
  avancar.addEventListener("click", () => {
    const total = figura.querySelectorAll(`[data-linha="${atual}"] li`).length;
    feitos = feitos === total ? 1 : feitos + 1;
    mostrar();
  });
  figura.setAttribute("data-vivo", "");
  figura.querySelectorAll<HTMLElement>(".duas-modos, .duas-pe").forEach((e) => (e.hidden = false));
  figura.querySelectorAll("ol").forEach((lista) => lista.setAttribute("aria-live", "polite"));
  trocar(modos[0]!.dataset.modo!);
});
