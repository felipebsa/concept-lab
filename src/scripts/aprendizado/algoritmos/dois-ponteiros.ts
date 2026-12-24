import { doisPonteiros, type Estado } from "../../../lib/aprendizado/algoritmos/dois-ponteiros.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const todos = <T extends HTMLElement>(s: string) => [...palco.querySelectorAll<T>(s)];
  const fichas = todos(".dp-ficha");
  const marcas = todos("[data-marca]");
  const pares = todos(".dp-par");
  const linhas = todos("[data-lin]");
  const colunas = todos("[data-col]");
  const conta = palco.querySelector<HTMLElement>("[data-conta]")!;

  return ({ estado: e, fim }, esperando) => {
    const olhando = e.soma !== undefined && e.left < e.nums.length && e.right >= 0;
    fichas.forEach((f, i) => {
      f.classList.toggle("fora", i < e.left || i > e.right);
      f.classList.toggle("ponta", i === e.left || i === e.right);
      f.classList.toggle("achou", !!e.achou && (i === e.left || i === e.right));
    });
    for (const m of marcas) m.style.setProperty("--i", String(m.dataset.marca === "left" ? e.left : e.right));
    linhas.forEach((c, i) => c.classList.toggle("atual", i === e.left));
    colunas.forEach((c, j) => c.classList.toggle("atual", j === e.right));
    for (const p of pares) {
      const l = Number(p.dataset.l);
      const r = Number(p.dataset.r);
      const atual = l === e.left && r === e.right;
      // O par que servia e foi descartado aparece no fim.
      const servia = l !== r && e.nums[l]! + e.nums[r]! === e.alvo;
      p.classList.toggle("fora", l < e.left || r > e.right);
      if (l === r) p.textContent = atual && olhando ? String(e.nums[l]! * 2) : "";
      p.classList.toggle("atual", atual && olhando);
      p.classList.toggle("achou", atual && !!e.achou);
      p.classList.toggle("perdido", fim === "falhou" && ((servia && !atual) || (atual && olhando && l === r)));
      // Durante a pergunta, o vidro cobre a linha e a coluna que podem sair.
      p.classList.toggle("fechada", esperando && !atual && (l === e.left || r === e.right));
    }
    conta.textContent = e.soma === undefined || !olhando ? "" : `${e.nums[e.left]} + ${e.nums[e.right]} = ${e.soma}`;
    conta.dataset.sinal = e.soma === undefined ? "" : e.soma === e.alvo ? "=" : e.soma < e.alvo ? "<" : ">";
  };
};

ligar(doisPonteiros, montar);
