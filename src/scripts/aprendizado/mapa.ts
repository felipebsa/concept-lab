/** O mapa da trilha: escolhe um conceito, desenha as ligações e troca o painel. */
const mapa = document.querySelector<HTMLElement>("[data-mapa]");
if (mapa) {
  const vidros = [...mapa.querySelectorAll<HTMLButtonElement>("[data-no]")];
  const paineis = [...mapa.querySelectorAll<HTMLElement>("[data-painel]")];
  const painel = mapa.querySelector<HTMLElement>(".mapa-painel")!;
  const svg = mapa.querySelector("svg")!;
  const por = new Map(vidros.map((v) => [v.dataset.no!, v]));
  let atual = por.get(mapa.dataset.primeiro!)!;

  const ligados = (lado: "antes" | "depois") => atual.dataset[lado]!.split(" ").flatMap((id) => por.get(id) ?? []);

  function desenhar() {
    const quadro = svg.getBoundingClientRect();
    const meio = (v: Element) => {
      const r = v.getBoundingClientRect();
      return { x: r.x - quadro.x + r.width / 2, y: r.y - quadro.y + r.height / 2, h: r.height / 2 };
    };
    const fio = (de: Element, para: Element, lado: string) => {
      const a = meio(de), b = meio(para);
      // Na mesma aula o fio passa por cima, para não atravessar o vidro do meio.
      const d = a.y === b.y
        ? `M${a.x} ${a.y - a.h}C${a.x} ${a.y - a.h - 14} ${b.x} ${b.y - b.h - 14} ${b.x} ${b.y - b.h}`
        : (() => { const s = Math.sign(b.y - a.y), y1 = a.y + a.h * s, y2 = b.y - b.h * s, m = (y1 + y2) / 2; return `M${a.x} ${y1}C${a.x} ${m} ${b.x} ${m} ${b.x} ${y2}`; })();
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
      p.setAttribute("d", d);
      p.dataset.lado = lado;
      return p;
    };
    svg.replaceChildren(...ligados("antes").map((v) => fio(v, atual, "antes")), ...ligados("depois").map((v) => fio(atual, v, "depois")));
  }

  function escolher(vidro: HTMLButtonElement) {
    atual = vidro;
    const antes = ligados("antes"), depois = ligados("depois");
    for (const v of vidros) {
      v.setAttribute("aria-pressed", String(v === atual));
      v.toggleAttribute("data-ligado", antes.includes(v) || depois.includes(v));
    }
    paineis.forEach((p) => (p.hidden = p.dataset.painel !== atual.dataset.no));
    desenhar();
  }

  mapa.hidden = false;
  vidros.forEach((v) => v.addEventListener("click", () => {
    escolher(v);
    // No celular o painel gruda embaixo e muda de altura: o vidro tocado continua à vista.
    const coberto = v.getBoundingClientRect().bottom + 12 - painel.getBoundingClientRect().top;
    if (coberto > 0 && getComputedStyle(painel).bottom === "0px") scrollBy({ top: coberto, behavior: "instant" });
  }));
  escolher(atual);
  new ResizeObserver(desenhar).observe(svg);
}
export {};
