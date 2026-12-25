/**
 * Liga as cenas 3D. A biblioteca só é baixada quando a cena vai aparecer: sozinha no computador,
 * e só com um toque no celular, com pouca rede ou com movimento reduzido.
 */
import type { Cena, Montar, Valores, Controle } from "./cenas/tipos";

const cenas = import.meta.glob<{ default: Montar }>(["./cenas/*.ts", "!./cenas/tipos.ts", "!./cenas/comum.ts"]);

const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
const folgado = matchMedia("(min-width: 50rem) and (pointer: fine)").matches
  && !(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

function controle(c: Controle, lang: "pt" | "en", v: Valores, mudou: () => void, apertou: (id: string) => void) {
  if (c.tipo === "botao") {
    const b = document.createElement("button");
    b.type = "button"; b.className = "botao"; b.textContent = c.rotulo[lang];
    b.addEventListener("click", () => apertou(c.id));
    return b;
  }
  v[c.id] = c.valor;
  const rotulo = document.createElement("label");
  const nome = document.createElement("span");
  nome.textContent = c.rotulo[lang];
  if (c.tipo === "opcao") {
    const s = document.createElement("select");
    for (const o of c.opcoes) s.add(new Option(o.rotulo[lang], o.valor, false, o.valor === c.valor));
    s.addEventListener("change", () => { v[c.id] = s.value; mudou(); });
    rotulo.append(nome, s);
    return rotulo;
  }
  const i = document.createElement("input");
  if (c.tipo === "chave") {
    i.type = "checkbox"; i.checked = c.valor;
    i.addEventListener("change", () => { v[c.id] = i.checked; mudou(); });
    rotulo.append(i, nome);
  } else {
    i.type = "range"; i.min = String(c.min); i.max = String(c.max); i.step = String(c.passo); i.value = String(c.valor);
    const lido = document.createElement("output");
    lido.textContent = String(c.valor);
    i.addEventListener("input", () => { v[c.id] = Number(i.value); lido.textContent = i.value; mudou(); });
    rotulo.append(nome, i, lido);
  }
  return rotulo;
}

async function ligar(figura: HTMLElement) {
  if (figura.dataset.ligada) return;
  figura.dataset.ligada = "1";
  const lang = figura.dataset.lang as "pt" | "en";
  const palco = figura.querySelector<HTMLElement>(".cena3d-palco")!;
  const ligarBotao = figura.querySelector<HTMLButtonElement>(".cena3d-ligar")!;
  const aviso = figura.querySelector<HTMLElement>(".cena3d-leitura")!;
  const veioDoBotao = document.activeElement === ligarBotao;
  ligarBotao.disabled = true;
  ligarBotao.textContent = figura.dataset.carregando!;
  try {
    const [THREE, modulo] = await Promise.all([import("three"), cenas[`./cenas/${figura.dataset.cena}.ts`]!()]);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const cena: Cena = modulo.default({ THREE, renderer });
    const tela = renderer.domElement;
    tela.setAttribute("role", "img");
    tela.setAttribute("aria-label", figura.querySelector("img")!.alt);

    const v: Valores = {};
    let pausada = calmo, visivel = true, pedido = 0, antes = 0;
    const desenhar = (agora: number) => {
      pedido = 0;
      // Volta de aba escondida não pode virar um salto de vários segundos.
      const dt = pausada || !antes ? 0 : Math.min((agora - antes) / 1000, 0.1);
      antes = agora;
      cena.quadro(dt, v);
      const texto = cena.leitura?.(v, lang) ?? "";
      if (aviso.textContent !== texto) aviso.textContent = texto;
      if (cena.animada && !pausada && visivel) pedir();
      else antes = 0;
    };
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(desenhar); };

    const caixa = figura.querySelector<HTMLElement>(".cena3d-controles")!;
    for (const c of cena.controles) caixa.append(controle(c, lang, v, pedir, (id) => { cena.botao?.(id, v); pedir(); }));
    if (cena.animada) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "botao";
      const nomear = () => { b.textContent = pausada ? figura.dataset.animar! : figura.dataset.pausar!; };
      b.addEventListener("click", () => { pausada = !pausada; nomear(); pedir(); });
      nomear();
      caixa.append(b);
    }
    caixa.hidden = aviso.hidden = false;

    palco.replaceChildren(tela);
    // O botão some junto com a imagem: sem isto, quem usa teclado volta ao começo da página.
    if (veioDoBotao) caixa.querySelector<HTMLElement>("input, select, button")?.focus({ preventScroll: true });
    new ResizeObserver(() => {
      const { clientWidth: l, clientHeight: a } = palco;
      if (!l || !a) return;
      renderer.setSize(l, a, false);
      cena.medir(l, a);
      pedir();
    }).observe(palco);
    new IntersectionObserver(([e]) => { visivel = e!.isIntersecting; if (visivel) pedir(); }).observe(palco);
    tela.addEventListener("webglcontextlost", () => { aviso.textContent = figura.dataset.falhou!; });
    addEventListener("pagehide", (e) => { if (!e.persisted) { cena.descartar?.(); renderer.dispose(); } });
  } catch (erro) {
    console.error(erro);
    ligarBotao.remove();
    aviso.hidden = false;
    aviso.textContent = figura.dataset.falhou!;
  }
}

document.querySelectorAll<HTMLElement>("[data-cena]").forEach((figura) => {
  const botao = figura.querySelector<HTMLButtonElement>(".cena3d-ligar")!;
  botao.hidden = false;
  botao.addEventListener("click", () => ligar(figura));
  if (folgado && !calmo) {
    const vigia = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { vigia.disconnect(); ligar(figura); } });
    vigia.observe(figura);
  }
});
