/** Marcar, conferir e trocar o arranjo. Ao trocar, a seta vira. */
import type { Arquivo } from "../../lib/aprendizado/setas";

type Dados = Record<string, Record<string, { mudam: Arquivo[]; porque: string }>>;

document.querySelectorAll<HTMLElement>("[data-setas]").forEach((figura) => {
  const dados = JSON.parse(figura.dataset.setas!) as Dados;
  const caixas = [...figura.querySelectorAll<HTMLButtonElement>("[data-arquivo]")];
  const retorno = figura.querySelector<HTMLElement>(".setas-retorno")!;
  figura.querySelectorAll<HTMLElement>("[data-so-script]").forEach((e) => (e.hidden = false));

  const limparResultado = () => {
    retorno.textContent = "";
    caixas.forEach((c) => {
      delete c.dataset.resultado;
      c.querySelector("[data-estado]")!.textContent = "";
    });
  };
  const recomecar = () => {
    limparResultado();
    caixas.forEach((c) => c.setAttribute("aria-pressed", "false"));
  };

  caixas.forEach((caixa) =>
    caixa.addEventListener("click", () => {
      limparResultado();
      caixa.setAttribute("aria-pressed", String(caixa.getAttribute("aria-pressed") !== "true"));
    }),
  );
  figura.querySelectorAll("input").forEach((i) => i.addEventListener("change", recomecar));
  figura.querySelectorAll<HTMLButtonElement>("[data-ver]").forEach((botao, _, todos) =>
    botao.addEventListener("click", () => {
      figura.dataset.arranjo = botao.dataset.ver!;
      todos.forEach((b) => b.setAttribute("aria-pressed", String(b === botao)));
      recomecar();
    }),
  );

  figura.querySelector("[data-conferir]")!.addEventListener("click", () => {
    const mudanca = figura.querySelector<HTMLInputElement>("input:checked")!.value;
    const { mudam, porque } = dados[figura.dataset.arranjo!]![mudanca]!;
    let acertou = true;
    caixas.forEach((caixa) => {
      const visivel = caixa.offsetParent !== null;
      const muda = mudam.includes(caixa.dataset.arquivo as Arquivo);
      if (visivel && muda !== (caixa.getAttribute("aria-pressed") === "true")) acertou = false;
      caixa.dataset.resultado = muda ? "muda" : "fica";
      caixa.querySelector("[data-estado]")!.textContent = muda ? figura.dataset.muda! : figura.dataset.fica!;
    });
    const titulo = document.createElement("b");
    titulo.textContent = acertou ? figura.dataset.acertou! : figura.dataset.errou!;
    retorno.replaceChildren(titulo, ` ${porque}`);
  });
});
