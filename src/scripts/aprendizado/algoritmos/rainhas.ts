import { rainhas, type Estado } from "../../../lib/aprendizado/algoritmos/rainhas.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const casas = [...palco.querySelectorAll<HTMLElement>("[data-casa]")];
  const nos = [...palco.querySelectorAll<HTMLElement>("[data-no]")];
  const ramos = [...palco.querySelectorAll<SVGPathElement>("[data-ramo]")];

  return ({ estado: e, fim }, esperando) => {
    const achou = fim === "achou";
    // Com a pergunta aberta, a linha marcada é a próxima, que ainda está vazia.
    const linha = esperando ? e.cols.length : fim ? -1 : e.linha;
    casas.forEach((casa, k) => {
      const [r, c] = [Math.floor(k / e.n), k % e.n];
      casa.classList.toggle("rainha", e.cols[r] === c);
      casa.classList.toggle("linha", r === linha);
      casa.classList.toggle("nova", !achou && !esperando && !e.saiu && r === e.linha && e.cols[r] === c);
      casa.classList.toggle("atacada", !esperando && r === e.linha && e.atacadas.includes(c));
      casa.classList.toggle("saiu", !esperando && e.saiu?.linha === r && e.saiu.coluna === c);
    });
    for (const no of nos) {
      no.dataset.situacao = e.situacoes[Number(no.dataset.no)];
      no.classList.toggle("atual", !fim && Number(no.dataset.no) === e.atual);
    }
    for (const ramo of ramos) ramo.dataset.situacao = e.situacoes[Number(ramo.dataset.ramo)];
  };
};

ligar(rainhas, montar);
