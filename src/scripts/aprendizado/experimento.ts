/** Liga o experimento de um caminho: escolher o caso, dar o palpite e ver o que foi medido. */
import type { TextosExperimento } from "../../lib/aprendizado/caminhos/comum.ts";

export function ligarExperimento(raiz: HTMLElement, t: TextosExperimento) {
  const um = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!;
  const radios = [...raiz.querySelectorAll<HTMLInputElement>("[name=caso]")];
  const casos = [...raiz.querySelectorAll<HTMLElement>("[data-caso]")];
  const atual = () => t.casos.find((c) => c.id === radios.find((r) => r.checked)!.value)!;

  function perguntar() {
    raiz.classList.remove("vista");
    casos.forEach((c) => (c.hidden = c.dataset.caso !== atual().id));
    um("[data-palpite]").hidden = false;
    um("[data-fim]").hidden = true;
  }

  radios.forEach((r) => r.addEventListener("change", perguntar));
  raiz.querySelectorAll<HTMLButtonElement>("[data-resposta]").forEach((b) =>
    b.addEventListener("click", () => {
      const caso = atual();
      raiz.classList.add("vista");
      um("[data-palpite]").hidden = true;
      um("[data-fim]").hidden = false;
      um("[data-certo]").textContent = (Number(b.dataset.resposta) === caso.certa ? raiz.dataset.certo : raiz.dataset.errado)!;
      um("[data-veredito]").textContent = caso.veredito;
      um("[data-rever]").focus({ preventScroll: true });
    }),
  );
  um("[data-rever]").addEventListener("click", () => {
    const i = radios.findIndex((r) => r.checked);
    radios[(i + 1) % radios.length]!.checked = true;
    perguntar();
    radios.find((r) => r.checked)!.focus({ preventScroll: true });
  });

  radios[0]!.checked = true; // o Firefox guarda a escolha antiga ao recarregar
  um("[data-lista]").hidden = true;
  um("[data-mesa]").hidden = false;
  perguntar();
}
