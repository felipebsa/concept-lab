/** Troca o quadro à vista e leva cada peça do lugar antigo ao novo. */
const calmo = matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll<HTMLElement>("[data-sim]").forEach((figura) => {
  const botoes = [...figura.querySelectorAll<HTMLButtonElement>("[data-modo]")];
  const modos = [...figura.querySelectorAll<HTMLElement>("[data-de]")];
  const avancar = figura.querySelector<HTMLButtonElement>("[data-avancar]")!;
  const voltar = figura.querySelector<HTMLButtonElement>("[data-voltar]")!;
  const conta = figura.querySelector<HTMLElement>(".sim-conta")!;
  const textos = figura.dataset;
  let modo = modos[0]!;
  let passo = 0;

  const passos = () => [...modo.querySelectorAll<HTMLElement>(".sim-passos > li")];
  const pecas = () => figura.querySelectorAll<HTMLElement>(".sim-quadro[data-vista] .sim-peca");

  function mostrar(mover: boolean) {
    const antes = new Map([...pecas()].map((p) => [p.dataset.chave, p.getBoundingClientRect()]));
    const lista = passos();
    const pergunta = lista[passo]!.dataset.pergunta;
    const fim = passo === lista.length - 1;
    for (const m of modos) {
      m.toggleAttribute("data-vista", m === modo);
      m.querySelectorAll(".sim-quadro").forEach((q, i) => q.toggleAttribute("data-vista", m === modo && i === passo));
      m.toggleAttribute("data-fim", m === modo && fim);
    }
    lista.forEach((l, i) => l.toggleAttribute("data-vista", i === passo));
    botoes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.modo === modo.dataset.de)));
    conta.textContent = textos.passo!.replace("{i}", String(passo + 1)).replace("{n}", String(lista.length));
    avancar.textContent = (fim ? textos.recomecar : pergunta ? textos.ver : textos.proximo)!;
    voltar.disabled = passo === 0;
    if (!mover || calmo.matches) return;
    for (const p of pecas()) {
      const de = antes.get(p.dataset.chave);
      const para = p.getBoundingClientRect();
      const opcoes = { duration: 550, easing: "cubic-bezier(.16, 1, .3, 1)" };
      if (!de) p.animate([{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }], opcoes);
      else if (de.x !== para.x || de.y !== para.y) p.animate([{ transform: `translate(${de.x - para.x}px, ${de.y - para.y}px)` }, { transform: "none" }], opcoes);
    }
  }

  botoes.forEach((b) => b.addEventListener("click", () => {
    modo = modos.find((m) => m.dataset.de === b.dataset.modo)!;
    passo = 0;
    mostrar(false);
  }));
  avancar.addEventListener("click", () => {
    passo = passo === passos().length - 1 ? 0 : passo + 1;
    mostrar(true);
  });
  voltar.addEventListener("click", () => {
    passo = Math.max(0, passo - 1);
    mostrar(true);
    if (voltar.disabled) avancar.focus();
  });

  figura.setAttribute("data-vivo", "");
  figura.querySelectorAll(".sim-passos").forEach((l) => l.setAttribute("aria-live", "polite"));
  figura.querySelectorAll<HTMLElement>(".sim-modos, .sim-pe").forEach((e) => (e.hidden = false));
  mostrar(false);
});
