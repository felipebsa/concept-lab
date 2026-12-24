/** Liga a página do caminho do contrato: monta o pedido, anda pelas portas, guarda as respostas achadas e roda a corrida. */
import type { Lang } from "../../i18n/aprendizado";
import { blocos, corridas, DURACAO } from "../../lib/aprendizado/sistema-contrato/corrida.ts";
import { campos, corpo, estadoDa, pedidoInicial, portas, resolver, sqlDe, type Final, type Pedido, type Porta } from "../../lib/aprendizado/sistema-contrato/regras.ts";
import { contrato } from "../../lib/aprendizado/sistema-contrato/textos.ts";

const parado = matchMedia("(prefers-reduced-motion: reduce)");

const raiz = document.querySelector<HTMLElement>("[data-contrato]");
if (raiz) {
  ligarPedido(raiz);
  ligarCorrida(raiz.querySelector<HTMLElement>("[data-corrida]")!, raiz.dataset.lang as Lang);
}

function ligarPedido(raiz: HTMLElement) {
  const t = contrato[raiz.dataset.lang as Lang];
  const um = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const form = um<HTMLFormElement>("[data-pedido]");
  const saida = um("[data-saida]");
  const lista = um("[data-sql]");
  const botoes = new Map(portas.map((p) => [p, um<HTMLButtonElement>(`[data-porta="${p}"]`)]));
  const detalhes = new Map(portas.map((p) => [p, um(`[data-detalhe="${p}"]`)]));
  const metas = [...raiz.querySelectorAll<HTMLButtonElement>("[data-meta]")];
  const achadas = new Map<Final, Pedido>();
  let aberta: Porta = "tela";
  let relogio: ReturnType<typeof setTimeout> | undefined;

  const ler = () => Object.fromEntries(campos.map((c) => [c, (form.elements.namedItem(c) as HTMLSelectElement).value])) as Pedido;
  const escrever = (p: Pedido) => campos.forEach((c) => ((form.elements.namedItem(c) as HTMLSelectElement).value = p[c]));

  function mostrarHttp() {
    const p = ler();
    const login = p.login === "sem" ? "" : "Authorization: Bearer eyJhbGciOi…\n";
    um("[data-http]").textContent = `POST /contract/register\n${login}Content-Type: application/json\n\n${JSON.stringify(corpo(p), null, 2)}`;
  }

  function abrir(porta: Porta) {
    aberta = porta;
    for (const p of portas) {
      botoes.get(p)!.setAttribute("aria-pressed", String(p === porta));
      detalhes.get(p)!.hidden = p !== porta;
    }
    lista.querySelectorAll<HTMLElement>("li").forEach((li) => li.classList.toggle("daqui", li.dataset.de === porta));
    const i = portas.indexOf(porta);
    raiz.querySelectorAll<HTMLButtonElement>("[data-anda]").forEach((b) => b.setAttribute("aria-disabled", String(portas[i + Number(b.dataset.anda)] === undefined)));
  }

  function enviar() {
    clearTimeout(relogio);
    const pedido = ler();
    const r = resolver(pedido);
    const fim = portas.indexOf(r.para);
    mostrarHttp();
    saida.hidden = false;
    saida.classList.add("andando");
    lista.replaceChildren();
    um("[data-nada]").hidden = true;
    for (const p of portas) {
      botoes.get(p)!.dataset.estado = "fechada";
      detalhes.get(p)!.querySelector("[data-estado]")!.textContent = "";
    }

    const passar = (i: number) => {
      const porta = portas[i]!;
      const estado = estadoDa(porta, r);
      botoes.get(porta)!.dataset.estado = estado;
      for (const { consulta } of r.sql.filter((x) => x.porta === porta)) {
        const li = document.createElement("li");
        li.dataset.de = porta;
        li.textContent = sqlDe(consulta, pedido);
        lista.append(li);
      }
      if (i < fim) relogio = setTimeout(passar, 260, i + 1);
      else relogio = setTimeout(terminar, 260);
    };
    const terminar = () => {
      for (const p of portas) detalhes.get(p)!.querySelector("[data-estado]")!.textContent = t.naPorta[estadoDa(p, r)];
      saida.classList.remove("andando");
      saida.dataset.ok = String(r.final === "gravado");
      um("[data-numero]").textContent = String(r.status);
      um("[data-titulo]").textContent = t.finais[r.final].titulo;
      um("[data-explica]").textContent = t.finais[r.final].explica;
      um("[data-corpo]").textContent = r.detalhe === null ? JSON.stringify({ id: 31, landlord_id: 7, ...corpo(pedido), created_at: "2026-12-24T04:26:33" }) : JSON.stringify({ detail: r.detalhe });
      um("[data-nada]").hidden = r.sql.length > 0;
      achar(r.final, pedido);
      abrir(r.para);
    };

    if (parado.matches) {
      for (let i = 0; i <= fim; i++) {
        passar(i);
        clearTimeout(relogio);
      }
      terminar();
    } else passar(0);
  }

  function achar(final: Final, pedido: Pedido) {
    achadas.set(final, pedido);
    const b = metas.find((m) => m.dataset.meta === final)!;
    b.dataset.achada = "";
    b.removeAttribute("aria-expanded");
    b.querySelector("[data-legenda]")!.textContent = t.finais[final].titulo;
    um("[data-placar]").textContent = achadas.size === metas.length ? t.todas : t.placar.replace("{n}", String(achadas.size));
  }

  metas.forEach((b) =>
    b.addEventListener("click", () => {
      const final = b.dataset.meta as Final;
      const pedido = achadas.get(final);
      if (pedido) {
        escrever(pedido);
        form.scrollIntoView({ block: "start", behavior: parado.matches ? "auto" : "smooth" });
        return enviar();
      }
      const abrirPista = b.getAttribute("aria-expanded") === "false";
      b.setAttribute("aria-expanded", String(abrirPista));
      b.querySelector("[data-legenda]")!.textContent = abrirPista ? t.finais[final].pista : "";
    }),
  );
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    enviar();
  });
  form.addEventListener("change", mostrarHttp);
  botoes.forEach((b, p) => b.addEventListener("click", () => abrir(p)));
  raiz.querySelectorAll<HTMLButtonElement>("[data-anda]").forEach((b) =>
    b.addEventListener("click", () => {
      const p = portas[portas.indexOf(aberta) + Number(b.dataset.anda)];
      if (p) abrir(p);
    }),
  );

  escrever(pedidoInicial); // o Firefox guarda a escolha antiga ao recarregar
  um("[data-andar]").hidden = false;
  um("[data-metas]").hidden = false;
  um("[data-placar]").textContent = t.placar.replace("{n}", "0");
  mostrarHttp();
  abrir("tela");
}

function ligarCorrida(raiz: HTMLElement, lang: Lang) {
  const t = contrato[lang].corrida;
  const um = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const [conta, imovel] = [um<HTMLInputElement>("[name=conta]"), um<HTMLInputElement>("[name=imovel]")];
  const pistas = um("[data-pistas]");
  const palpite = um("[data-palpite]");
  const fim = um("[data-fim]");
  let relogio: ReturnType<typeof setTimeout> | undefined;

  function desenhar() {
    clearTimeout(relogio);
    const c = corridas[`${conta.checked ? 1 : 0}${imovel.checked ? 1 : 0}` as keyof typeof corridas];
    for (const lado of ["a", "b"] as const) {
      um(`[data-trilho="${lado}"]`).replaceChildren(
        ...blocos(c[lado]).map((b) => {
          const div = document.createElement("div");
          div.dataset.tipo = b.tipo;
          div.style.setProperty("--de", String(b.de / DURACAO));
          div.style.setProperty("--ate", String(b.ate / DURACAO));
          const span = document.createElement("span");
          span.textContent = t.blocos[b.tipo];
          div.append(span);
          return div;
        }),
      );
    }
    pistas.classList.remove("rodando", "vista");
    palpite.hidden = false;
    fim.hidden = true;
    return c;
  }

  [conta, imovel].forEach((x) => x.addEventListener("change", desenhar));
  palpite.querySelectorAll<HTMLButtonElement>("[data-ativos]").forEach((b) =>
    b.addEventListener("click", () => {
      const c = desenhar();
      const chave = `${conta.checked ? 1 : 0}${imovel.checked ? 1 : 0}` as keyof typeof corridas;
      palpite.hidden = true;
      const mostrar = () => {
        pistas.classList.add("vista");
        fim.hidden = false;
        raiz.dataset.ativos = String(c.ativos);
        um("[data-certo]").textContent = Number(b.dataset.ativos) === c.ativos ? t.certo : t.errado;
        um("[data-veredito]").textContent = t.veredito[chave];
        um("[data-rever]").focus({ preventScroll: true });
      };
      if (parado.matches) return mostrar();
      void pistas.offsetWidth; // reinicia a animação
      pistas.classList.add("rodando");
      relogio = setTimeout(mostrar, 3600);
    }),
  );
  um("[data-rever]").addEventListener("click", () => {
    desenhar();
    conta.focus({ preventScroll: true });
  });
  um("[data-mesa]").hidden = false;
  conta.checked = imovel.checked = true;
  desenhar();
}
