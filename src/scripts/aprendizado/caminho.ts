/** Liga um caminho do sistema aberto: monta o pedido, anda pelas portas e guarda as respostas achadas. */
import { comCodigo } from "../../lib/aprendizado/algoritmos/textos.ts";
import type { TextosCaminho } from "../../lib/aprendizado/caminhos/comum.ts";
import { estadoDa, primeiro, type Caminho, type Resultado } from "../../lib/aprendizado/caminhos/tipos.ts";

export const parado = matchMedia("(prefers-reduced-motion: reduce)");

interface Cena<P> {
  /** Milissegundos entre uma porta e outra. */
  passo?: number;
  /** Antes da primeira porta. */
  comecar?(p: P): void;
  /** Cada porta alcançada, na ordem. */
  passar?(porta: string, p: P, r: Resultado): void;
}

export function ligarCaminho<P extends Record<string, string>>(raiz: HTMLElement, caminho: Caminho<P>, t: TextosCaminho, cena: Cena<P> = {}) {
  const { portas, resolver, sqlDe, pedidoDe, respostaDe } = caminho;
  const campos = Object.keys(caminho.opcoes) as (keyof P & string)[];
  const espera = cena.passo ?? 260;
  const um = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const form = um<HTMLFormElement>("[data-pedido]");
  const saida = um("[data-saida]");
  const lista = um("[data-sql]");
  const botoes = new Map(portas.map((p) => [p, um<HTMLButtonElement>(`[data-porta="${p}"]`)]));
  const detalhes = new Map(portas.map((p) => [p, um(`[data-detalhe="${p}"]`)]));
  const metas = [...raiz.querySelectorAll<HTMLButtonElement>("[data-meta]")];
  const achadas = new Map<string, P>();
  let aberta = portas[0]!;
  let relogio: ReturnType<typeof setTimeout> | undefined;

  const ler = () => Object.fromEntries(campos.map((c) => [c, (form.elements.namedItem(c) as HTMLSelectElement).value])) as P;
  const escrever = (p: P) => campos.forEach((c) => ((form.elements.namedItem(c) as HTMLSelectElement).value = p[c]));

  const placar = (n: number) => t.placar.replace("{n}", String(n)).replace("{total}", String(metas.length));
  const mostrarHttp = () => (um("[data-http]").textContent = pedidoDe(ler()));

  function abrir(porta: string) {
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
    cena.comecar?.(pedido);
    um("[data-nada]").hidden = true;
    for (const p of portas) {
      botoes.get(p)!.dataset.estado = "fechada";
      detalhes.get(p)!.querySelector("[data-estado]")!.textContent = "";
    }

    const passar = (i: number) => {
      const porta = portas[i]!;
      const estado = estadoDa(portas, porta, r);
      botoes.get(porta)!.dataset.estado = estado;
      cena.passar?.(porta, pedido, r);
      for (const { consulta } of r.sql.filter((x) => x.porta === porta)) {
        const li = document.createElement("li");
        li.dataset.de = porta;
        li.textContent = sqlDe(consulta, pedido);
        lista.append(li);
      }
      if (i < fim) relogio = setTimeout(passar, espera, i + 1);
      else relogio = setTimeout(terminar, espera);
    };
    const terminar = () => {
      for (const p of portas) detalhes.get(p)!.querySelector("[data-estado]")!.textContent = t.naPorta[estadoDa(portas, p, r)];
      saida.classList.remove("andando");
      saida.dataset.ok = String(r.ok);
      um("[data-numero]").textContent = caminho.finais[r.final]!;
      um("[data-titulo]").textContent = t.finais[r.final]!.titulo;
      um("[data-explica]").innerHTML = comCodigo(t.finais[r.final]!.explica);
      um("[data-corpo]").textContent = respostaDe(pedido, r);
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

  function achar(final: string, pedido: P) {
    achadas.set(final, pedido);
    const b = metas.find((m) => m.dataset.meta === final)!;
    b.dataset.achada = "";
    b.removeAttribute("aria-expanded");
    b.querySelector("[data-legenda]")!.textContent = t.finais[final]!.titulo;
    um("[data-placar]").textContent = achadas.size === metas.length ? t.todas : placar(achadas.size);
  }

  metas.forEach((b) =>
    b.addEventListener("click", () => {
      const final = b.dataset.meta!;
      const pedido = achadas.get(final);
      if (pedido) {
        escrever(pedido);
        form.scrollIntoView({ block: "start", behavior: parado.matches ? "auto" : "smooth" });
        return enviar();
      }
      const abrirPista = b.getAttribute("aria-expanded") === "false";
      b.setAttribute("aria-expanded", String(abrirPista));
      b.querySelector("[data-legenda]")!.textContent = abrirPista ? t.finais[final]!.pista : "";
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

  escrever(primeiro<P>(caminho.opcoes)); // o Firefox guarda a escolha antiga ao recarregar
  um("[data-andar]").hidden = false;
  um("[data-metas]").hidden = false;
  um("[data-placar]").textContent = placar(0);
  mostrarHttp();
  abrir(portas[0]!);
}
