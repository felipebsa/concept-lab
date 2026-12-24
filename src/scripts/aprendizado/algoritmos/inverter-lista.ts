import { inverterLista, type Estado } from "../../../lib/aprendizado/algoritmos/inverter-lista.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const um = (s: string) => palco.querySelector<HTMLElement>(s)!;
  const nos = [...palco.querySelectorAll<HTMLElement>(".il-no")];
  const elos = [...palco.querySelectorAll<HTMLElement>("[data-elo]")];
  const marcas = [...palco.querySelectorAll<HTMLElement>("[data-marca]")];
  const pontas = [um('[data-ponta="0"]'), um('[data-ponta="1"]')];
  const nadas = [um('[data-nada="0"]'), um('[data-nada="1"]')];
  const resposta = um("[data-resposta]");

  return ({ estado: e }, esperando) => {
    const n = e.nums.length;
    nos.forEach((no, i) => {
      no.classList.toggle("atual", i === e.head);
      no.classList.toggle("virado", e.prev !== null && i <= e.prev);
      no.classList.toggle("perdido", e.resposta !== undefined && !e.resposta.includes(i));
    });
    elos.forEach((elo, i) => {
      elo.dataset.seta = e.next[i] === i + 1 ? "frente" : e.next[i + 1] === i ? "tras" : "";
      elo.classList.toggle("fechada", esperando && e.head !== null && (i === e.head || i === e.head - 1));
    });
    // As pontas mostram o primeiro nó apontando para None (virado) e o último (ainda original).
    pontas[0]!.dataset.seta = e.next[0] === null ? "tras" : "";
    pontas[1]!.dataset.seta = e.next[n - 1] === null && n > 0 && e.head !== null && (e.prev === null || e.prev < n - 1) ? "frente" : "";
    nadas.forEach((x, i) => x.classList.toggle("visto", pontas[i]!.dataset.seta !== ""));
    for (const m of marcas) {
      const nome = m.dataset.marca as "prev" | "head" | "nxt";
      const v = e[nome];
      m.hidden = v === undefined;
      // None fica à esquerda (prev no começo) ou à direita (head e nxt no fim).
      m.dataset.none = v !== null ? "" : nome === "prev" ? "esq" : "dir";
      m.style.setProperty("--i", String(v ?? 0));
    }
    resposta.textContent = e.resposta === undefined ? "–" : e.resposta.length ? e.resposta.map((p) => e.nums[p]).join(" → ") : "None";
  };
};

ligar(inverterLista, montar);
