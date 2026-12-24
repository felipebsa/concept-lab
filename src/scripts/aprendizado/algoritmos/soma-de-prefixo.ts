import { escala, LINHAS, somaDePrefixo, type Estado } from "../../../lib/aprendizado/algoritmos/soma-de-prefixo.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const um = (s: string) => palco.querySelector<HTMLElement>(s)!;
  const todos = (s: string) => [...palco.querySelectorAll<HTMLElement>(s)];
  const numeros = todos("[data-n]");
  const colunas = todos(".sp-col");
  const linhas = todos(".sp-trecho");
  const zero = um(".sp-zero");
  const busca = um(".sp-busca");
  const seen = um("[data-seen]");
  const found = um("[data-found]");

  return ({ estado: e, linhas: rodou, fim }, esperando) => {
    const y = escala(e.nums, e.k);
    const atual = e.totais.length - 1;
    const olhou = rodou.includes(6);
    zero.style.setProperty("--y", String(y(0)));
    colunas.forEach((c, i) => {
      const v = e.totais[i];
      c.classList.toggle("vista", v !== undefined);
      c.classList.toggle("atual", i === atual && fim === undefined);
      c.classList.toggle("par", e.pares.includes(i));
      if (v === undefined) return;
      c.style.setProperty("--de", String(Math.min(y(v), y(0))));
      c.style.setProperty("--alto", String(Math.abs(y(v) - y(0))));
      c.style.setProperty("--y", String(y(v)));
      c.querySelector("span")!.textContent = String(v);
    });
    // A linha procurada aparece na consulta, ou fechada pelo vidro durante a pergunta.
    const procurando = esperando || olhou;
    busca.hidden = !procurando;
    busca.classList.toggle("fechada", esperando);
    if (procurando) {
      const alvo = e.totais[atual]! - e.k;
      busca.style.setProperty("--y", String(y(alvo)));
      busca.querySelector("span")!.textContent = `total - k = ${alvo}`;
    }
    numeros.forEach((n, i) => {
      n.classList.toggle("somado", i < atual);
      n.classList.toggle("atual", i === atual - 1 && fim === undefined);
      n.classList.toggle("trecho", e.pares.some((p) => i >= p && i < atual));
    });
    seen.replaceChildren(...e.seen.map(([total, vezes]) => Object.assign(document.createElement("i"), { textContent: `${total}: ${vezes}` })));
    found.textContent = String(e.found);
    // Cabem as últimas; as anteriores continuam na conta acima.
    const visiveis = e.trechos.slice(-LINHAS);
    linhas.forEach((l, i) => {
      const trecho = visiveis[i];
      l.classList.toggle("vista", trecho !== undefined);
      if (!trecho) return;
      const [de, ate] = trecho;
      l.classList.toggle("novo", ate === atual - 1 && e.pares.includes(de));
      l.classList.toggle("vazio", de > ate);
      l.style.setProperty("--de", String(Math.min(de + 1, e.nums.length)));
      l.style.setProperty("--quantos", String(Math.max(1, ate - de + 1)));
      l.querySelector("span")!.textContent = de > ate ? "∅" : e.nums.slice(de, ate + 1).join(" ");
    });
  };
};

ligar(somaDePrefixo, montar);
