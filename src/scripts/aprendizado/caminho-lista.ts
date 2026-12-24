/** Liga o caminho da lista. A cena é a tabela: cada porta tira linhas, a da ordem rearruma e a da página acende. */
import type { Lang } from "../../i18n/aprendizado";
import { comCodigo } from "../../lib/aprendizado/algoritmos/textos.ts";
import { restam, servicos, servicosCaminho, type Porta } from "../../lib/aprendizado/caminhos/servicos.ts";
import { lista } from "../../lib/aprendizado/caminhos/textos-servicos.ts";
import { ligarCaminho, parado } from "./caminho.ts";
import { ligarExperimento } from "./experimento.ts";

const raiz = document.querySelector<HTMLElement>("[data-caminho]");
if (raiz) {
  const t = lista[raiz.dataset.lang as Lang];
  const cena = raiz.querySelector<HTMLElement>("[data-lista-cena]")!;
  const quadros = new Map([...cena.querySelectorAll<HTMLElement>("[data-id]")].map((li) => [Number(li.dataset.id), li]));
  const dizer = (n: number, texto: string) => {
    cena.querySelector("[data-restam]")!.textContent = String(n);
    cena.querySelector("[data-lista-estado]")!.innerHTML = comCodigo(texto);
  };

  /** Muda a ordem na tela e faz cada quadrado andar do lugar antigo para o novo. */
  function ordenar(ids: number[]) {
    const antes = new Map([...quadros].map(([id, li]) => [id, li.getBoundingClientRect()]));
    quadros.forEach((li, id) => (li.style.order = String(ids.includes(id) ? ids.indexOf(id) : 100)));
    if (parado.matches) return;
    quadros.forEach((li, id) => {
      const [a, b] = [antes.get(id)!, li.getBoundingClientRect()];
      if (a.left !== b.left || a.top !== b.top) li.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.2, .8, .2, 1)" });
    });
  }

  ligarCaminho(raiz, servicosCaminho, t, {
    passo: 420,
    comecar: () => {
      quadros.forEach((li) => {
        li.className = "";
        li.style.order = "";
      });
      dizer(servicos.length, t.cena.antes);
    },
    passar: (porta, p, r) => {
      if (!r.ok) return porta === r.para ? dizer(servicos.length, t.cena.barrada) : undefined;
      if (!(porta in t.cena.portas)) return;
      const ids = restam(porta as Porta, p).map((s) => s.id);
      if (porta === "ordem") ordenar(ids);
      quadros.forEach((li, id) => {
        if (porta === "pagina") li.classList.toggle("acesa", ids.includes(id));
        else li.classList.toggle("fora", !ids.includes(id));
      });
      dizer(ids.length, porta === "pagina" && ids.length === 0 ? t.cena.vazia : r.puladas.includes(porta) ? t.cena.semRecorte : t.cena.portas[porta as keyof typeof t.cena.portas]);
    },
  });
  ligarExperimento(raiz.querySelector<HTMLElement>("[data-experimento]")!, t.experimento);
}
