/** Liga o módulo de progresso aos botões, ao quiz e à lista de aulas. */
import { progresso } from "./progresso";

document.querySelectorAll<HTMLButtonElement>("[data-estudado]").forEach((botao) => {
  const id = botao.dataset.estudado!;
  const mostrar = (sim: boolean) => {
    botao.setAttribute("aria-pressed", String(sim));
    botao.querySelector("span")!.textContent = sim ? botao.dataset.feito! : botao.dataset.marcar!;
  };
  mostrar(progresso.ler(id).estudado);
  botao.hidden = false;
  botao.addEventListener("click", () => mostrar(progresso.marcarEstudado(id, !progresso.ler(id).estudado).estudado));
  // Sem conta no build, esta linha nem vai para o site.
  if (import.meta.env.PUBLIC_API_URL) document.addEventListener("progresso-juntado", () => mostrar(progresso.ler(id).estudado));
});

document.addEventListener("resposta", (e) => {
  const { conceito, certo, chave, primeira } = (e as CustomEvent<{ conceito: string; certo: boolean; chave: string; primeira: boolean }>).detail;
  progresso.responder(conceito, certo);
  if (primeira) progresso.revisar(chave, certo);
});

// Uma aula conta como feita quando todos os conceitos dela estão estudados.
document.querySelectorAll<HTMLElement>("[data-conceitos]").forEach((parada) => {
  const ids = parada.dataset.conceitos!.split(" ");
  const feitos = ids.filter((id) => progresso.ler(id).estudado).length;
  if (feitos === ids.length) parada.setAttribute("data-feito", "");
  const saida = parada.querySelector("[data-progresso]");
  if (saida && feitos > 0) saida.textContent = parada.dataset[`texto${feitos}`] ?? saida.textContent;
});

document.querySelectorAll<HTMLElement>("[data-varias]").forEach((texto) => {
  const feitas = texto.closest("small")!.querySelectorAll("[data-feito]").length;
  texto.hidden = !feitas;
  texto.textContent = `, ${feitas} ${feitas === 1 ? texto.dataset.uma : texto.dataset.varias}`;
});

// Abrir de passagem não conta: a aula vira "onde parou" depois de um tempo na tela.
const LENDO = 15;
const aulaAtual = document.querySelector<HTMLElement>("[data-aula-atual]")?.dataset.aulaAtual;
if (aulaAtual) {
  let segundos = 0;
  const relogio = setInterval(() => {
    if (document.visibilityState !== "visible" || ++segundos < LENDO) return;
    progresso.visitar(aulaAtual);
    clearInterval(relogio);
  }, 1000);
}
