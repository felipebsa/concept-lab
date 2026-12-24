import { hashMap, type Estado } from "../../../lib/aprendizado/algoritmos/hash-map.ts";
import { ligar, type Montar } from "./palco";

const el = (tag: string, textContent: string, className = "") => Object.assign(document.createElement(tag), { textContent, className });

const montar: Montar<Estado> = (palco) => {
  const um = (s: string) => palco.querySelector<HTMLElement>(s)!;
  const fila = [...palco.querySelectorAll<HTMLElement>("[data-p]")];
  const gavetas = [...palco.querySelectorAll<HTMLElement>(".hm-gaveta")];
  const letras = um("[data-letras]");
  const resto = um("[data-resto]");
  const comparacoes = um("[data-comparacoes]");

  return ({ estado: e, fim }, esperando) => {
    const palavra = e.atual === undefined ? "" : e.palavras[e.atual]!;
    fila.forEach((f, i) => {
      f.classList.toggle("atual", i === e.atual);
      f.classList.toggle("feita", i < (e.atual ?? (fim ? e.palavras.length : 0)));
    });
    // A conta: cada letra com o código dela. Com a conta ruim, só o tamanho.
    const porTamanho = e.soma !== undefined && e.soma === palavra.length;
    letras.replaceChildren(
      ...[...palavra].map((c) => {
        const caixa = el("span", c);
        if (e.soma !== undefined) caixa.append(el("small", porTamanho ? "1" : String(c.charCodeAt(0))));
        return caixa;
      }),
    );
    resto.textContent = e.soma === undefined ? "" : esperando ? `h = ${e.soma}` : `${e.soma} % ${e.gavetas.length} = ${e.gaveta}`;
    comparacoes.textContent = String(e.comparacoes);
    gavetas.forEach((g, i) => {
      const escolhida = !esperando && i === e.gaveta;
      g.classList.toggle("atual", escolhida);
      g.classList.toggle("fechada", esperando);
      g.querySelector("div")!.replaceChildren(
        ...e.gavetas[i]!.map((p, c) => {
          const comparada = escolhida && c === e.comparando;
          const classe = !comparada ? "" : p === palavra ? "igual" : fim === "falhou" ? "errada" : "outra";
          return el("span", comparada && p !== palavra ? `${p} ≠` : comparada ? `${p} =` : p, classe);
        }),
      );
    });
  };
};

ligar(hashMap, montar);
