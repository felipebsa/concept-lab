import { buscaBinaria, type Estado } from "../../../lib/aprendizado/algoritmos/busca-binaria.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const colunas = [...palco.querySelectorAll<HTMLElement>(".bb-coluna")];
  const marcas = [...palco.querySelectorAll<HTMLElement>("[data-marca]")];
  const faixas = [...palco.querySelectorAll<HTMLElement>(".bb-faixa")];

  return ({ estado: e, fim }, esperando) => {
    // Quem sai cai em onda, a partir do meio que acabou de ser olhado.
    const origem = e.mid ?? 0;
    colunas.forEach((c, i) => {
      c.classList.toggle("fora", e.achou === undefined ? i < e.left || i > e.right : i !== e.achou);
      c.classList.toggle("meio", i === e.mid);
      c.classList.toggle("achou", i === e.achou);
      // A busca errou: mostra onde o alvo estava o tempo todo.
      c.classList.toggle("perdido", fim === "falhou" && e.nums[i] === e.alvo);
      c.style.setProperty("--onda", String(Math.abs(i - origem)));
    });
    for (const m of marcas) {
      const i = e[m.dataset.marca as "left" | "mid" | "right"];
      m.hidden = i === undefined;
      if (i !== undefined) m.style.setProperty("--i", String(i));
    }
    faixas.forEach((f, i) => {
      const faixa = e.faixas[i];
      f.classList.toggle("vista", faixa !== undefined);
      f.classList.toggle("atual", i === e.faixas.length - 1 && e.left <= e.right);
      f.classList.toggle("fechada", esperando && i === e.faixas.length);
      if (!faixa) return;
      f.style.setProperty("--de", String(faixa.left));
      f.style.setProperty("--quantos", String(faixa.right - faixa.left + 1));
      f.querySelector("span")!.textContent = String(faixa.right - faixa.left + 1);
    });
  };
};

ligar(buscaBinaria, montar);
