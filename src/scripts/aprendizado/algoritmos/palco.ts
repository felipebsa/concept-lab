/** Liga uma peça à tela: controles, pergunta, código aceso, teclado e formulário. Não sabe qual é o algoritmo. */
import type { Lang } from "../../../i18n/aprendizado";
import { criarTocador, type Passo, type Peca, type Situacao, type Tocador } from "../../../lib/aprendizado/algoritmos/motor.ts";
import { comCodigo, textos } from "../../../lib/aprendizado/algoritmos/textos.ts";

/**
 * Recebe o palco com o desenho pronto e devolve a função que o deixa igual a um passo qualquer.
 * `esperando`: há uma pergunta sobre o próximo passo, então o lugar dele fica atrás do vidro.
 */
export type Montar<E> = (palco: HTMLElement) => (passo: Passo<E>, esperando: boolean) => void;

export function ligar<E, Entrada>(peca: Peca<E, Entrada>, montar: Montar<E>) {
  document.querySelectorAll<HTMLElement>(`[data-algo="${peca.id}"]`).forEach((raiz) => ligarUma(raiz, peca, montar));
}

function ligarUma<E, Entrada>(raiz: HTMLElement, peca: Peca<E, Entrada>, montar: Montar<E>) {
  const lang = raiz.dataset.lang as Lang;
  const t = textos[lang];
  const um = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const palco = um("[data-palco]");
  const texto = um("[data-texto]");
  const veredito = um("[data-veredito]");
  const pergunta = um("[data-pergunta]");
  const opcoes = um("[data-opcoes]");
  const posicao = um<HTMLInputElement>("[data-posicao]");
  const tocar = um<HTMLButtonElement>('[data-acao="alternar"]');
  const avancar = um<HTMLButtonElement>('[data-acao="avancar"]');
  const voltar = um<HTMLButtonElement>('[data-acao="voltar"]');
  const formulario = um<HTMLFormElement>("[data-mexa]");
  const erro = um("[data-erro]");
  const prever = um<HTMLInputElement>("[data-prever]");
  const todos = um("[data-todos] ol");
  const casos = raiz.querySelectorAll<HTMLButtonElement>("[data-cenario]");

  let passos: Passo<E>[] = [];
  let tocador: Tocador | undefined;
  let pintar: ReturnType<Montar<E>> = () => {};
  let linhas: HTMLElement[] = [];
  let mostrado = -1;
  let perguntando = false;

  function carregar(entrada: Entrada) {
    const velocidade = tocador?.situacao().velocidade ?? 1;
    tocador?.encerrar();
    passos = peca.passos(entrada);
    palco.innerHTML = peca.desenho(passos, lang);
    pintar = montar(palco);
    const versao = peca.versao(entrada);
    raiz.querySelectorAll<HTMLElement>("[data-versao]").forEach((bloco) => {
      bloco.hidden = bloco.dataset.versao !== versao;
      if (!bloco.hidden) linhas = [...bloco.querySelectorAll<HTMLElement>(".line")];
    });
    todos.innerHTML = passos.map((p, i) => `<li><button type="button" data-ir="${i}">${comCodigo(p.texto[lang])}</button></li>`).join("");
    posicao.max = String(passos.length);
    mostrado = -1;
    // Trocar de caso com uma pergunta aberta: ela era do caso anterior.
    perguntando = false;
    pergunta.hidden = true;
    texto.hidden = false;
    tocador = criarTocador(passos, mostrar, { lang, prever: prever.checked, velocidade });
    mostrar(tocador.situacao());
  }

  function mostrar(s: Situacao) {
    const passo = passos[s.indice]!;
    pintar(passo, s.esperando);
    if (mostrado !== s.indice) {
      linhas.forEach((l, i) => l.classList.toggle("acesa", passo.linhas.includes(i + 1)));
      um("[data-valores]").querySelectorAll("div").forEach((d, i) => {
        // Uma versão do código pode ter uma variável a menos que a primeira.
        const variavel = passo.variaveis[i];
        d.hidden = !variavel;
        if (!variavel) return;
        const [nome, valor] = variavel;
        const dd = d.querySelector("dd")!;
        d.querySelector("dt")!.textContent = nome;
        d.classList.toggle("mudou", mostrado >= 0 && dd.textContent !== valor);
        dd.textContent = valor;
      });
      texto.innerHTML = comCodigo(passo.texto[lang]);
      todos.querySelectorAll("button").forEach((b, i) => (i === s.indice ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
      mostrado = s.indice;
    }

    const certa = s.resposta === undefined || s.resposta === null ? undefined : s.resposta === passo.pergunta?.certa;
    veredito.hidden = certa === undefined || s.esperando;
    veredito.dataset.certo = String(certa);
    veredito.textContent = certa ? t.acertou : t.errou;
    raiz.dataset.fim = passo.fim ?? "";

    if (s.esperando !== perguntando) abrirPergunta(s);

    const i = s.indice + 1;
    posicao.value = String(i);
    posicao.style.setProperty("--p", `${(s.indice / Math.max(1, s.total - 1)) * 100}%`);
    posicao.setAttribute("aria-valuetext", t.passoDe.replace("{i}", String(i)).replace("{n}", String(s.total)));
    um("[data-contagem]").textContent = `${i}/${s.total}`;
    const noFim = i === s.total;
    tocar.dataset.estado = s.tocando ? "tocando" : "parado";
    um("[data-rotulo]").textContent = s.tocando ? t.pausar : noFim ? t.denovo : t.tocar;
    // aria-disabled em vez de disabled: o foco do teclado não se perde ao chegar na ponta.
    avancar.setAttribute("aria-disabled", String(noFim || s.esperando));
    voltar.setAttribute("aria-disabled", String(s.indice === 0 && !s.esperando));
    um("[data-placar]").textContent = s.respondidas ? t.placar.replace("{c}", String(s.certas)).replace("{r}", String(s.respondidas)) : "";
  }

  function abrirPergunta(s: Situacao) {
    const tinhaFoco = raiz.contains(document.activeElement) && document.activeElement !== prever;
    perguntando = s.esperando;
    pergunta.hidden = !s.esperando;
    texto.hidden = s.esperando;
    if (!s.esperando) {
      if (tinhaFoco) avancar.focus({ preventScroll: true });
      return;
    }
    const p = passos[s.indice + 1]!.pergunta!;
    pergunta.querySelector("p")!.innerHTML = comCodigo(p.texto[lang]);
    opcoes.replaceChildren(
      ...p.opcoes.map((o, i) => {
        const b = botao(o.texto[lang], () => tocador!.responder(o.id));
        const tecla = document.createElement("kbd");
        tecla.textContent = String(i + 1);
        tecla.setAttribute("aria-hidden", "true");
        b.prepend(tecla);
        return b;
      }),
      Object.assign(botao(t.pular, () => tocador!.responder(null)), { className: "algo-pular" }),
    );
    pergunta.scrollIntoView({ block: "nearest" });
    if (tinhaFoco) opcoes.querySelector("button")!.focus({ preventScroll: true });
  }

  function botao(rotulo: string, acao: () => void) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = rotulo;
    b.addEventListener("click", acao);
    return b;
  }

  function preencher(entrada: Entrada) {
    for (const [nome, valor] of Object.entries(peca.campos(entrada))) {
      const campo = formulario.elements.namedItem(nome);
      if (campo instanceof HTMLInputElement || campo instanceof HTMLSelectElement) campo.value = valor;
    }
    mostrarErro("");
  }

  function mostrarErro(mensagem: string) {
    erro.textContent = mensagem;
    formulario.classList.toggle("com-erro", mensagem !== "");
  }

  casos.forEach((b) =>
    b.addEventListener("click", () => {
      casos.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const { entrada } = peca.cenarios.find((c) => c.id === b.dataset.cenario)!;
      preencher(entrada);
      carregar(entrada);
    }),
  );

  formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    const dados = Object.fromEntries([...new FormData(formulario)].map(([k, v]) => [k, String(v)]));
    const r = peca.ler(dados);
    if ("erro" in r) return mostrarErro(r.erro[lang]);
    mostrarErro("");
    casos.forEach((x) => x.setAttribute("aria-pressed", "false"));
    carregar(r.entrada);
    // O desenho fica acima do formulário: sem isto, no celular, nada parece acontecer.
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    palco.scrollIntoView({ block: "nearest", behavior: suave ? "smooth" : "auto" });
  });

  const acoes = { alternar: () => tocador!.alternar(), avancar: () => tocador!.avancar(), voltar: () => tocador!.voltar(), reiniciar: () => tocador!.reiniciar() };
  raiz.querySelectorAll<HTMLButtonElement>("[data-acao]").forEach((b) => b.addEventListener("click", acoes[b.dataset.acao as keyof typeof acoes]));
  posicao.addEventListener("input", () => tocador!.irPara(Number(posicao.value) - 1));
  prever.addEventListener("change", () => tocador!.ligarPrevisao(prever.checked));
  raiz.querySelectorAll<HTMLInputElement>(".algo-velocidade input").forEach((r) => r.addEventListener("change", () => tocador!.mudarVelocidade(Number(r.value))));
  todos.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-ir]");
    if (b) tocador!.irPara(Number(b.dataset.ir));
  });

  raiz.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as Element).matches("input:not([type=checkbox]), select")) return;
    if (e.key === "ArrowRight") tocador!.avancar();
    else if (e.key === "ArrowLeft") tocador!.voltar();
    else if (perguntando && /^[1-9]$/.test(e.key)) opcoes.querySelectorAll<HTMLButtonElement>("button:not(.algo-pular)")[Number(e.key) - 1]?.click();
    else return;
    e.preventDefault();
  });

  preencher(peca.cenarios[0]!.entrada);
  carregar(peca.cenarios[0]!.entrada);
}
