/** Liga cada bancada da página. Nada pesado é baixado antes do primeiro "Testar". */
import type { EditorView } from "@codemirror/view";
import type { Resposta, Saida } from "./tipos";

const motores: Record<string, () => Worker> = {
  python: () => new Worker(new URL("./python.worker.ts", import.meta.url), { type: "module" }),
  sql: () => new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" }),
};

type Motor = { worker: Worker };
/** Motores parados, prontos para a próxima execução: a página inteira divide o mesmo em vez de abrir um por bancada. */
const livres: Record<string, Motor[]> = {};
/** Linguagens cujo motor já abriu nesta página: daí em diante ele vem do cache do navegador. */
const baixados = new Set<string>();

const preencher = (m: string, v: Record<string, string | number>) => m.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]));

function el<K extends keyof HTMLElementTagNameMap>(tag: K, texto = "") {
  const e = document.createElement(tag);
  e.textContent = texto;
  return e;
}

function desenhar(saida: Saida, textos: Record<string, string>) {
  if (saida.tipo === "texto") {
    const pre = el("pre", saida.texto);
    pre.className = "codigo";
    return pre;
  }
  const rolagem = el("div");
  rolagem.className = "bancada-tabela";
  rolagem.tabIndex = 0;
  rolagem.setAttribute("role", "region");
  rolagem.setAttribute("aria-label", textos.resultado!);
  const tabela = el("table");
  tabela.append(el("caption", preencher(textos[saida.total === 1 ? "umaLinha" : saida.total > saida.linhas.length ? "linhasCortadas" : "linhas"]!, { n: saida.total, m: saida.linhas.length })));
  const cabeca = tabela.createTHead().insertRow();
  for (const c of saida.colunas) {
    const th = el("th", c);
    th.scope = "col";
    cabeca.append(th);
  }
  const corpo = tabela.createTBody();
  for (const linha of saida.linhas) {
    const tr = corpo.insertRow();
    for (const valor of linha) {
      const td = tr.insertCell();
      td.textContent = valor ?? "NULL";
      if (valor === null) td.className = "bancada-nulo";
    }
  }
  rolagem.append(tabela);
  return rolagem;
}

document.querySelectorAll<HTMLElement>("[data-bancada]").forEach((bancada) => {
  const linguagem = bancada.dataset.bancada!;
  const textos = JSON.parse(bancada.dataset.textos!) as Record<string, string>;
  const caixa = bancada.querySelector<HTMLElement>(".bancada-codigo")!;
  const estado = bancada.querySelector<HTMLElement>(".bancada-estado")!;
  const saida = bancada.querySelector<HTMLElement>(".bancada-saida")!;
  const testar = bancada.querySelector<HTMLButtonElement>("[data-testar]")!;
  const parar = bancada.querySelector<HTMLButtonElement>("[data-parar]")!;
  const voltar = bancada.querySelector<HTMLButtonElement>("[data-voltar]")!;
  const template = (nome: string) => bancada.querySelector<HTMLTemplateElement>(`template[data-${nome}]`)!.content.textContent ?? "";
  const original = template("original");
  const preparo = template("antes");

  let editor: Promise<EditorView> | undefined;
  let motor: Motor | undefined;
  /** Muda a cada execução e a cada parada: o que volta de uma execução antiga é ignorado. */
  let vez = 0;
  let rodando = false;

  const ocupado = (sim: boolean) => {
    rodando = sim;
    testar.setAttribute("aria-disabled", String(sim));
    if (!sim && document.activeElement === parar) testar.focus();
    parar.hidden = !sim;
  };
  const desligar = () => {
    motor?.worker.terminate();
    motor = undefined;
  };
  const falhar = (texto: string) => {
    vez++;
    desligar();
    ocupado(false);
    estado.textContent = texto;
  };

  async function abrirEditor() {
    editor ??= import("./editor").then(async ({ criarEditor }) => {
      const onde = el("div");
      const view = await criarEditor(onde, original, linguagem, textos.editor!, () => void rodar());
      caixa.replaceChildren(onde);
      testar.textContent = textos.rodar!;
      voltar.hidden = false;
      return view;
    });
    return editor;
  }

  async function rodar() {
    if (rodando) return;
    const minha = ++vez;
    ocupado(true);
    saida.replaceChildren();
    motor = livres[linguagem]?.pop();
    estado.textContent = motor ? textos.rodando! : textos[baixados.has(linguagem) ? "preparando" : `baixando_${linguagem}`]!;
    let view: EditorView;
    try {
      view = await abrirEditor();
    } catch {
      editor = undefined;
      if (minha === vez) falhar(textos.erroCarregar!);
      return;
    }
    if (minha !== vez) return; // a pessoa parou enquanto o editor baixava
    const atual = (motor ??= { worker: motores[linguagem]!() });
    atual.worker.onerror = () => {
      if (minha === vez && rodando) falhar(textos.erroCarregar!);
    };
    atual.worker.onmessage = ({ data }: MessageEvent<Resposta>) => {
      if (minha !== vez) return;
      if (data.tipo === "falhou") return falhar(textos.erroCarregar!);
      if (data.tipo === "pronto") {
        baixados.add(linguagem);
        estado.textContent = textos.rodando!;
        return;
      }
      motor = undefined;
      (livres[linguagem] ??= []).push(atual);
      ocupado(false);
      if (!data.saidas.length && !data.erro) data.saidas.push({ tipo: "texto", texto: textos.semSaida! });
      estado.textContent = data.erro ? textos.deuErro! : textos.feito!;
      saida.replaceChildren(...data.saidas.map((s) => desenhar(s, textos)));
      if (data.erro) {
        const pre = el("pre", data.erro);
        pre.className = "codigo bancada-erro";
        pre.setAttribute("role", "alert");
        saida.append(pre);
      }
    };
    atual.worker.postMessage({ codigo: view.state.doc.toString(), preparo, semLinhas: textos.alteradas });
  }

  testar.hidden = false;
  testar.addEventListener("click", () => void rodar());
  parar.addEventListener("click", () => falhar(textos.parado!));
  voltar.addEventListener("click", async () => {
    const view = await abrirEditor();
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: original } });
    if (rodando) return;
    saida.replaceChildren();
    estado.textContent = "";
  });
});
