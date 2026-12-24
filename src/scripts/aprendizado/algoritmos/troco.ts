import { troco, type Estado } from "../../../lib/aprendizado/algoritmos/troco.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const casas = [...palco.querySelectorAll<HTMLElement>("[data-casa]")];
  const arcos = [...palco.querySelectorAll<SVGPathElement>("[data-arco]")].map((arco) => {
    const [a, moeda] = arco.dataset.arco!.split("-").map(Number) as [number, number];
    return { arco, a, moeda, nome: palco.querySelector<HTMLElement>(`[data-nome="${arco.dataset.arco}"]`)! };
  });
  const soma = palco.querySelector<HTMLElement>("[data-soma]")!;

  return ({ estado: e }, esperando) => {
    // O caminho sai do valor pedido e desce uma moeda de cada vez.
    const caminho = new Set<string>();
    if (e.caminho) {
      let a = e.valor;
      for (const m of e.troco) {
        caminho.add(`${a}-${m}`);
        a -= m;
      }
    }
    casas.forEach((casa, a) => {
      const n = e.casas[a];
      casa.classList.toggle("aberta", n !== undefined);
      casa.classList.toggle("atual", a === e.atual);
      casa.classList.toggle("proxima", esperando && a === (e.atual ?? 0) + 1);
      casa.classList.toggle("impossivel", n === Infinity);
      casa.querySelector("b")!.textContent = n === undefined ? "" : n === Infinity ? "∞" : String(n);
    });
    for (const { arco, a, moeda, nome } of arcos) {
      const noCaminho = caminho.has(`${a}-${moeda}`);
      const testada = !e.caminho && a === e.atual && e.testadas.includes(moeda);
      const melhor = e.ultima[a] === moeda && e.versao !== "gulosa";
      const estado = noCaminho || (testada && melhor) ? "forte" : testada ? "testada" : melhor ? "guardada" : "";
      arco.dataset.estado = nome.dataset.estado = estado;
    }
    // A conta do passo, em tamanho grande: 10 = 5 + 5.
    const usado = e.troco.reduce((s, m) => s + m, 0);
    const alvo = e.versao === "gulosa" ? usado : (e.atual ?? 0);
    soma.textContent = e.troco.length ? `${alvo} = ${(e.versao === "gulosa" ? e.troco : [...e.troco].sort((x, y) => y - x)).join(" + ")}` : "";
  };
};

ligar(troco, montar);
