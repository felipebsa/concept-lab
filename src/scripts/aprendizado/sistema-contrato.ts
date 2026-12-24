/** Liga a página do caminho do contrato: as portas e a corrida de dois pedidos. */
import type { Lang } from "../../i18n/aprendizado";
import { contratoCaminho } from "../../lib/aprendizado/sistema-contrato/caminho.ts";
import { blocos, corridas, DURACAO } from "../../lib/aprendizado/sistema-contrato/corrida.ts";
import { contrato } from "../../lib/aprendizado/sistema-contrato/textos.ts";
import { ligarCaminho, parado } from "./caminho.ts";

const raiz = document.querySelector<HTMLElement>("[data-caminho]");
if (raiz) {
  const lang = raiz.dataset.lang as Lang;
  ligarCaminho(raiz, contratoCaminho, contrato[lang]);
  ligarCorrida(raiz.querySelector<HTMLElement>("[data-corrida]")!, lang);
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
