/**
 * Desenha o vidro canelado das portas: cada ripa mostra, deslocado, um pedaço do código daquela porta.
 * O desenho só roda enquanto algo muda. Em tela de toque ou com movimento reduzido, a onda não existe.
 */
const ALTURA_LINHA = 30;
const LARGURA = 640;

export function criarVidro(tela: HTMLCanvasElement, portas: HTMLElement[], parado: boolean) {
  const x = tela.getContext("2d");
  if (!x) return { mudar() {}, acender() {} };
  const estreito = matchMedia("(max-width: 1099px)");
  const raiz = document.documentElement;
  const palco = tela.parentElement!;
  const onda = !parado && matchMedia("(hover: hover)").matches;
  const codigos = portas.map((p) => [...p.querySelectorAll("pre span")].map((l) => l.textContent ?? ""));

  let cor = { fundo: "", aceso: "", texto: "", textoAceso: "", painel: "", brilho: "", sombra: "", brilhoAceso: "", sombraAcesa: "" };
  let texturas: [HTMLCanvasElement, HTMLCanvasElement][] = [];
  let aberta = -1;
  let alvo = 0; // quantas portas o pedido já passou
  let luz = 0;
  let fase = 0;
  let forca = 0; // tamanho da onda, que assenta sozinha
  let ate = 0;
  let quadro = 0;
  let visivel = true;
  let anterior = 0;
  const foco = portas.map(() => 0);
  let apontada = -1;

  function lerCores() {
    const e = getComputedStyle(raiz);
    const v = (n: string) => e.getPropertyValue(n).trim();
    cor = { fundo: v("--surface-sunken"), aceso: v("--primary"), texto: v("--ink-muted"), textoAceso: v("--on-primary"), painel: v("--surface"), brilho: v("--brilho"), sombra: v("--sombra"), brilhoAceso: v("--brilho-aceso"), sombraAcesa: v("--sombra-acesa") };
  }
  /** A mesma cor sem opacidade. O build encurta as cores do CSS, então o canvas as põe num formato só antes. */
  function transparente(c: string) {
    x!.fillStyle = c;
    const pronta = String(x!.fillStyle);
    return pronta.startsWith("#") ? `${pronta}00` : pronta.replace(/[\d.]+\)$/, "0)");
  }
  function textura(linhas: string[], altura: number, acesa: boolean) {
    const c = document.createElement("canvas");
    const g = c.getContext("2d", { alpha: false })!;
    c.width = LARGURA * 2;
    c.height = altura * 2;
    g.scale(2, 2);
    g.fillStyle = acesa ? cor.aceso : cor.fundo;
    g.fillRect(0, 0, LARGURA, altura);
    g.font = '600 19px "JetBrains Mono Variable"';
    g.fillStyle = acesa ? cor.textoAceso : cor.texto;
    g.globalAlpha = acesa ? 0.7 : 0.4;
    // O trecho se repete até o fim da porta, com duas linhas de respiro.
    for (let k = 0; k * ALTURA_LINHA < altura; k++) g.fillText(linhas[k % (linhas.length + 2)] ?? "", 40, 34 + k * ALTURA_LINHA);
    return c;
  }
  function medir() {
    const d = Math.min(devicePixelRatio, 2);
    tela.width = Math.round(palco.clientWidth * d);
    tela.height = Math.round(palco.clientHeight * d);
    const altura = Math.max(120, estreito.matches ? 120 : palco.clientHeight);
    if (texturas[0]?.[0].height !== Math.round(altura) * 2) texturas = codigos.map((l) => [textura(l, Math.round(altura), false), textura(l, Math.round(altura), true)]);
  }
  /** Brilho de um lado e sombra do outro: é o que dá volume à ripa. */
  function volume(largura: number, acesa: boolean) {
    const g = x!.createLinearGradient(0, 0, largura, 0);
    const [b, s] = acesa ? [cor.brilhoAceso, cor.sombraAcesa] : [cor.brilho, cor.sombra];
    g.addColorStop(0, b);
    g.addColorStop(0.18, transparente(b));
    g.addColorStop(0.55, transparente(s));
    g.addColorStop(1, s);
    return g;
  }

  function desenhar(agora: number) {
    quadro = 0;
    const dt = Math.min(50, agora - anterior || 16) / 16;
    anterior = agora;
    const suave = (de: number, para: number, k: number) => (parado || Math.abs(para - de) < 0.002 ? para : de + (para - de) * Math.min(1, k * dt));
    luz = suave(luz, alvo, 0.12);
    forca = suave(forca, onda && agora < ate - 900 ? 1 : 0, 0.05);
    fase += 0.012 * dt * forca;

    const d = tela.width / palco.clientWidth;
    const o = palco.getBoundingClientRect();
    const deitado = estreito.matches;
    x!.setTransform(d, 0, 0, d, 0, 0);
    x!.clearRect(0, 0, o.width, o.height);
    portas.forEach((p, i) => {
      const r = p.getBoundingClientRect();
      const [X, Y, w, h] = [r.left - o.left, r.top - o.top, r.width, r.height];
      if (i === aberta) {
        x!.fillStyle = cor.painel;
        x!.fillRect(X, Y, w, h);
        return;
      }
      foco[i] = suave(foco[i]!, i === apontada ? 1 : 0, 0.14);
      const n = Math.max(3, Math.round(w / (deitado ? 33 : 38)));
      const rw = w / n;
      const lente = 1.75 - 0.75 * foco[i]!;
      const alto = Math.min(h, texturas[i]![0].height / 2);
      for (let k = 0; k < n; k++) {
        const acesa = i + (k + 0.5) / n < luz;
        const centro = (k + 0.5) * rw;
        const desvio = Math.sin(fase * 6 + (i * n + k) * 0.75) * 9 * (1 - foco[i]!);
        const sx = Math.max(0, centro - (rw * lente) / 2 + 28 + desvio + (deitado ? -110 : 0));
        x!.save();
        x!.translate(X + k * rw, Y);
        x!.fillStyle = acesa ? cor.aceso : cor.fundo;
        x!.fillRect(0, 0, rw + 0.5, h);
        x!.drawImage(texturas[i]![acesa ? 1 : 0], sx * 2, 0, rw * lente * 2, alto * 2, 0, 0, rw + 0.5, alto);
        x!.fillStyle = volume(rw, acesa);
        x!.fillRect(0, 0, rw + 0.5, h);
        x!.restore();
      }
      // Limpa a área do nome, para o código não passar por trás das letras.
      const acesa = i + 0.5 < luz;
      const base = acesa ? cor.aceso : cor.fundo;
      const g = deitado ? x!.createLinearGradient(X + w * 0.42, 0, X + w * 0.72, 0) : x!.createLinearGradient(0, Y + h - 90, 0, Y + h - 190);
      g.addColorStop(0, base);
      g.addColorStop(1, transparente(base));
      x!.fillStyle = g;
      x!.fillRect(X, Y, w, h);
    });

    const mexendo = agora < ate || luz !== alvo || forca > 0 || foco.some((f, i) => i !== aberta && f !== (i === apontada ? 1 : 0));
    if (mexendo && visivel) pedir();
  }
  const pedir = () => { quadro ||= requestAnimationFrame(desenhar); };
  /** Mantém o desenho rodando pelo tempo da animação das portas e da onda. */
  const acordar = (ms: number) => {
    ate = Math.max(ate, performance.now() + (parado ? 0 : ms));
    pedir();
  };

  lerCores();
  medir();
  // Mudar o tamanho apaga o canvas: redesenha na hora, senão as portas somem enquanto uma delas abre.
  new ResizeObserver(() => {
    medir();
    cancelAnimationFrame(quadro);
    desenhar(performance.now());
  }).observe(palco);
  new IntersectionObserver(([e]) => { visivel = e!.isIntersecting; if (visivel) pedir(); }).observe(palco);
  new MutationObserver(() => { lerCores(); texturas = []; medir(); acordar(0); }).observe(raiz, { attributeFilter: ["data-theme"] });
  // As texturas têm texto: refaz quando a letra certa chega.
  document.fonts.load('600 19px "JetBrains Mono Variable"').then(() => { texturas = []; medir(); acordar(0); }, () => {});
  if (onda) {
    portas.forEach((p, i) => {
      p.addEventListener("pointerenter", () => { apontada = i; acordar(400); });
      p.addEventListener("pointerleave", () => { if (apontada === i) apontada = -1; acordar(400); });
    });
  }

  return {
    /** Abre a porta `onde` (-1: nenhuma) e acende as anteriores. */
    mudar(onde: number) {
      aberta = onde;
      alvo = Math.max(0, onde);
      if (onde < 0) luz = 0;
      acordar(3500);
    },
    acender(quantas: number) {
      alvo = quantas;
      acordar(3500);
    },
  };
}
