import { pilhaParenteses, type Estado } from "../../../lib/aprendizado/algoritmos/pilha-parenteses.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const sinais = [...palco.querySelectorAll<HTMLElement>(".pp-texto b")];
  const arcos = [...palco.querySelectorAll<HTMLElement>(".pp-arcos i")];
  const vagas = [...palco.querySelectorAll<HTMLElement>(".pp-tubo span")];
  const tubo = palco.querySelector<HTMLElement>(".pp-tubo")!;

  return ({ estado: e, fim }, esperando) => {
    sinais.forEach((b, i) => {
      b.classList.toggle("atual", i === e.i);
      b.classList.toggle("lido", i < (e.i ?? (fim ? e.s.length : 0)));
      b.classList.toggle("casado", e.pares.some(([a, f]) => a === i || f === i));
      b.classList.toggle("errado", i === e.erro || (fim !== undefined && e.i === undefined && e.pilha.includes(i)));
    });
    arcos.forEach((arco, n) => {
      const par = e.pares[n];
      arco.classList.toggle("visto", par !== undefined);
      if (!par) return;
      arco.style.setProperty("--de", String(par[0]));
      arco.style.setProperty("--ate", String(par[1]));
      arco.style.setProperty("--nivel", String(e.fila ? n % 3 : par[2]));
    });
    vagas.forEach((v, i) => {
      const p = e.pilha[i];
      v.textContent = p === undefined ? "" : e.s[p]!;
      v.classList.toggle("cheia", p !== undefined);
      // O próximo a sair: o topo na pilha, o de baixo na fila.
      v.classList.toggle("proximo", p !== undefined && i === (e.fila ? 0 : e.pilha.length - 1));
    });
    tubo.classList.toggle("fechada", esperando);
  };
};

ligar(pilhaParenteses, montar);
