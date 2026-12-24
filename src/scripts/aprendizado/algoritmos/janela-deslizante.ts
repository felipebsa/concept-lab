import { janelaDeslizante, type Estado } from "../../../lib/aprendizado/algoritmos/janela-deslizante.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const um = (s: string) => palco.querySelector<HTMLElement>(s)!;
  const letras = [...palco.querySelectorAll<HTMLElement>(".jd-letra")];
  const voltas = [...palco.querySelectorAll<HTMLElement>(".jd-volta")];
  const janela = um(".jd-janela");
  const set = um("[data-set]");
  const best = um("[data-best]");

  return ({ estado: e, fim }, esperando) => {
    const dentro = e.right >= 0 ? e.s.slice(e.left, e.right + 1) : "";
    letras.forEach((l, i) => {
      const na = i >= e.left && i <= e.right;
      const c = e.s[i]!;
      // Na janela e contada duas vezes: é o que o algoritmo precisa desfazer.
      l.classList.toggle("repetida", na && dentro.indexOf(c) !== dentro.lastIndexOf(c));
      l.classList.toggle("chegou", i === e.right && fim === undefined);
      l.classList.toggle("saiu", i < e.left);
    });
    janela.hidden = e.right < e.left;
    janela.style.setProperty("--de", String(e.left));
    janela.style.setProperty("--quantos", String(Math.max(1, e.right - e.left + 1)));
    janela.classList.toggle("fechada", esperando);
    set.replaceChildren(...e.seen.map((c) => Object.assign(document.createElement("i"), { textContent: c })));
    best.textContent = String(e.best);
    voltas.forEach((v, i) => {
      const volta = e.historico[i];
      v.classList.toggle("vista", volta !== undefined);
      if (!volta) return;
      v.classList.toggle("recorde", e.melhor?.right === volta.right && e.melhor.left === volta.left);
      v.classList.toggle("repete", volta.repete);
      v.style.setProperty("--de", String(volta.left));
      v.style.setProperty("--quantos", String(volta.right - volta.left + 1));
      v.querySelector("span")!.textContent = String(volta.right - volta.left + 1);
    });
  };
};

ligar(janelaDeslizante, montar);
