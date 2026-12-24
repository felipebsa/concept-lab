import { ordenacoes, raiaDe, type Estado, type Raia } from "../../../lib/aprendizado/algoritmos/ordenacoes.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const raias = [...palco.querySelectorAll<HTMLElement>("[data-raia]")].map((raiz) => ({
    raiz,
    id: raiz.dataset.raia as Raia,
    conta: raiz.querySelector<HTMLElement>("[data-conta]")!,
    fichas: [...raiz.querySelectorAll<HTMLElement>("[data-id]")],
  }));
  const pt = palco.closest<HTMLElement>("[data-lang]")!.dataset.lang === "pt";

  return ({ estado: e, fim }) => {
    for (const { raiz, id, conta, fichas } of raias) {
      const c = e.corridas[id];
      const foco = id === raiaDe(e.foco);
      const total = c.pares.length;
      const feitas = Math.min(e.comparacoes, total);
      const pronta = c.terminou && (foco ? fim === "terminou" : feitas === total);
      const ordem = (foco && e.parada?.ordem) || c.historia[feitas]!;
      const par = foco ? e.parada?.par : undefined;
      const trecho = foco ? e.parada?.trecho : undefined;
      raiz.style.setProperty("--c", String(feitas));
      raiz.classList.toggle("pronta", pronta);
      raiz.classList.toggle("presa", foco && fim === "falhou");
      conta.textContent = `${feitas} ${pt ? (feitas === 1 ? "comparação" : "comparações") : feitas === 1 ? "comparison" : "comparisons"}${pronta ? (pt ? ", pronto" : ", done") : ""}`;
      fichas.forEach((f, i) => {
        const y = ordem.indexOf(i);
        f.style.setProperty("--y", String(y));
        f.classList.toggle("comparada", par?.includes(i) ?? false);
        f.classList.toggle("pivo", foco && e.parada?.pivo === i);
        f.classList.toggle("fora", trecho !== undefined && (y < trecho[0] || y > trecho[1]));
      });
    }
  };
};

ligar(ordenacoes, montar);
