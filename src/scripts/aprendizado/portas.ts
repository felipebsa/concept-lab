/** Leva um pedido pelas portas (components/aprendizado/Portas.astro). O desenho do vidro fica em vidro.ts. */
import { criarVidro } from "./vidro";

document.querySelectorAll<HTMLElement>("[data-sistema]").forEach((raiz) => {
  const portas = [...raiz.querySelectorAll<HTMLElement>("[data-porta]")];
  const botoes = [...raiz.querySelectorAll<HTMLButtonElement>("[data-pedido]")];
  const aviso = raiz.querySelector<HTMLElement>("[data-aviso]")!;
  const parado = matchMedia("(prefers-reduced-motion: reduce)");
  const vidro = criarVidro(raiz.querySelector("canvas")!, portas, parado.matches);
  let relogio = 0;

  const limpar = () => {
    clearTimeout(relogio);
    for (const p of portas) for (const marca of ["passou", "aberta", "parou", "ok"]) delete p.dataset[marca];
  };
  const abrir = (onde: number) => {
    portas.forEach((p, i) => {
      p.toggleAttribute("data-aberta", i === onde);
      p.toggleAttribute("data-passou", i < onde);
      p.querySelector("button")!.setAttribute("aria-expanded", String(i === onde));
    });
    vidro.mudar(onde);
  };
  const escrever = (porta: HTMLElement, titulo: string, explica = "", resposta = "") => {
    porta.querySelector(".painel-titulo")!.textContent = titulo;
    const [selo, texto] = porta.querySelector(".painel-explica")!.children as unknown as [HTMLElement, HTMLElement];
    selo.textContent = resposta;
    selo.hidden = !resposta;
    texto.textContent = explica;
  };

  /** Abre a porta `onde` só para olhar o que ela faz. */
  const olhar = (onde: number) => {
    limpar();
    botoes.forEach((b) => b.setAttribute("aria-pressed", "false"));
    const titulo = portas[onde]!.querySelector<HTMLElement>(".painel-titulo")!;
    escrever(portas[onde]!, titulo.dataset.faz!);
    abrir(onde);
  };

  const enviar = (botao: HTMLButtonElement, avisar = true) => {
    limpar();
    botoes.forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
    // Em tela estreita os pedidos rolam para o lado: deixa o escolhido à vista, sem mexer na página.
    const grupo = botao.parentElement!;
    grupo.scrollLeft = botao.offsetLeft - (grupo.clientWidth - botao.offsetWidth) / 2;
    const { para, titulo, explica, resposta, ok } = botao.dataset;
    const fim = portas.findIndex((p) => p.dataset.porta === para);
    const chegar = () => {
      const porta = portas[fim]!;
      porta.toggleAttribute(ok === undefined ? "data-parou" : "data-ok", true);
      escrever(porta, titulo!, explica, resposta);
      abrir(fim);
      if (avisar) aviso.textContent = `${porta.querySelector("button")!.lastChild!.textContent!.trim()}: ${titulo} ${explica}`;
    };
    aviso.textContent = "";
    if (parado.matches) return chegar();
    // Uma porta por vez, para dar para seguir; nenhuma fica aberta no caminho.
    abrir(-1);
    const passo = (i: number) => {
      if (i === fim) return chegar();
      portas[i]!.toggleAttribute("data-passou", true);
      vidro.acender(i + 1);
      relogio = window.setTimeout(passo, 300, i + 1);
    };
    relogio = window.setTimeout(passo, 200, 0);
  };

  portas.forEach((p, i) => p.querySelector("button")!.addEventListener("click", () => olhar(i)));
  botoes.forEach((b) => b.addEventListener("click", () => enviar(b)));
  enviar(botoes.find((b) => b.getAttribute("aria-pressed") === "true") ?? botoes[0]!, false);
});
