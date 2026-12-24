/** Liga o caminho do login. A cena abre o token quando ele nasce e marca o que não confere. */
import type { Lang } from "../../i18n/aprendizado";
import { loginCaminho } from "../../lib/aprendizado/caminhos/login.ts";
import { login } from "../../lib/aprendizado/caminhos/textos-login.ts";
import { ligarCaminho } from "./caminho.ts";
import { ligarExperimento } from "./experimento.ts";

const raiz = document.querySelector<HTMLElement>("[data-caminho]");
if (raiz) {
  const t = login[raiz.dataset.lang as Lang];
  const cena = raiz.querySelector<HTMLElement>("[data-token]")!;
  const por = (estado: keyof typeof t.token.estados) => {
    cena.dataset.token = estado;
    cena.querySelector("[data-token-estado]")!.textContent = t.token.estados[estado];
  };
  ligarCaminho(raiz, loginCaminho, t, {
    comecar: () => por("fechado"),
    passar: (porta, p, r) => {
      if (porta === "token") por("logo");
      if (porta === r.para && r.para !== "senha" && r.para !== "limite") por(p.depois);
    },
  });
  ligarExperimento(raiz.querySelector<HTMLElement>("[data-experimento]")!, t.experimento);
}
