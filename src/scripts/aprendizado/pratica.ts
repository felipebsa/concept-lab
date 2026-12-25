/**
 * Exercício, pergunta aberta e simulado também contam na revisão e na abertura.
 * A prática entra no mesmo registro do quiz, então o formato salvo não muda.
 */
import { progresso, type criarProgresso } from "./progresso.ts";

type Progresso = ReturnType<typeof criarProgresso>;

/** Chame uma vez por item e tentativa. */
export function praticar(conceito: string, certo: boolean, p: Progresso = progresso) {
  p.responder(conceito, certo);
}

/** Quem resolveu um exercício antes de ele contar não perde: entra na primeira vez que o site olhar. */
export function contarExerciciosFeitos(p: Progresso = progresso) {
  for (const chave of Object.keys(p.respostas())) {
    const id = chave.startsWith("exercicio-feito:") ? chave.split(":")[1] : undefined;
    if (id && !p.ler(id).acertos) praticar(id, true, p);
  }
}

/** As caixas de "uma boa resposta tem" ficam guardadas. Devolve uma função que esquece as marcas. */
export function ligarMarcas(caixas: HTMLInputElement[], item: string, p: Progresso = progresso) {
  const salvas = p.resposta(`marcas:${item}`);
  caixas.forEach((caixa, i) => {
    caixa.checked = salvas[i] === "1";
    caixa.addEventListener("change", () => {
      const marcas = caixas.map((c) => (c.checked ? "1" : "0")).join("");
      p.salvarResposta(`marcas:${item}`, marcas.includes("1") ? marcas : "");
    });
  });
  return () => {
    caixas.forEach((c) => (c.checked = false));
    p.salvarResposta(`marcas:${item}`, "");
  };
}

/**
 * "Dei conta" ou "Preciso estudar": só este toque conta a pergunta, e só o primeiro.
 * Devolve uma função que redesenha os botões, para quando a tentativa muda.
 */
export function ligarDeuConta(
  grupo: HTMLElement,
  ler: () => boolean | undefined,
  gravar: (deuConta: boolean) => void,
  p: Progresso = progresso,
) {
  const conceitos = grupo.dataset.liga!.split(" ");
  const botoes = [...grupo.querySelectorAll<HTMLButtonElement>("[data-conta]")];
  const pintar = () => {
    const escolha = ler();
    for (const botao of botoes) {
      const sua = escolha === (botao.dataset.conta === "1");
      botao.setAttribute("aria-pressed", String(sua));
      botao.setAttribute("aria-disabled", String(escolha !== undefined && !sua));
    }
  };
  for (const botao of botoes) {
    botao.addEventListener("click", () => {
      if (ler() !== undefined) return;
      const certo = botao.dataset.conta === "1";
      gravar(certo);
      for (const id of conceitos) praticar(id, certo, p);
      pintar();
    });
  }
  grupo.hidden = false;
  pintar();
  return pintar;
}
