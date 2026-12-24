import { gradeBfsDfs, LARGURA, type Estado } from "../../../lib/aprendizado/algoritmos/grade-bfs-dfs.ts";
import { ligar, type Montar } from "./palco";

const montar: Montar<Estado> = (palco) => {
  const casas = [...palco.querySelectorAll<HTMLElement>("[data-c]")];
  const fila = palco.querySelector<HTMLElement>("[data-fila]")!;
  const formulario = palco.closest("[data-algo]")!.querySelector<HTMLFormElement>("[data-mexa]")!;

  // Clicar numa casa põe ou tira parede no campo do mapa e roda de novo.
  casas.forEach((c, i) =>
    c.addEventListener("click", () => {
      const campo = formulario.elements.namedItem("mapa") as HTMLInputElement;
      const mapa = [...campo.value.replace(/[\s/]/g, "")];
      if (mapa[i] !== "." && mapa[i] !== "#") return;
      mapa[i] = mapa[i] === "#" ? "." : "#";
      campo.value = mapa.join("").match(new RegExp(`.{${LARGURA}}`, "g"))!.join("/");
      formulario.requestSubmit();
    }),
  );

  return ({ estado: e }, esperando) => {
    const vistas = new Map(e.vistas);
    casas.forEach((c, i) => {
      const d = vistas.get(i);
      c.classList.toggle("vista", d !== undefined);
      c.classList.toggle("espera", e.fila.includes(i));
      c.classList.toggle("atual", i === e.atual);
      c.classList.toggle("caminho-final", !!e.caminho?.includes(i));
      c.textContent = c.dataset.marca || (d === undefined ? "" : String(d));
    });
    palco.querySelector(".gr-mapa")!.classList.toggle("fechada", esperando);
    fila.textContent = `todo: ${e.fila.length}`;
  };
};

ligar(gradeBfsDfs, montar);
