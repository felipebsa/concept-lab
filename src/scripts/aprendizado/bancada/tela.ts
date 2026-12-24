/** Liga cada bancada da página. Nada pesado é baixado antes do primeiro "Testar". */
import type { EditorView } from "@codemirror/view";
import type { Resposta, Saida } from "./tipos";

const motores: Record<string, () => Worker> = {
  python: () => new Worker(new URL("./python.worker.ts", import.meta.url), { type: "module" }),
  sql: () => new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" }),
};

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
    pre.tabIndex = 0;
    return pre;
  }
  const rolagem = el("div");
  rolagem.className = "bancada-tabela";
  rolagem.tabIndex = 0;
  const tabela = el("table");
  tabela.append(el("caption", preencher(textos[saida.total === 1 ? "umaLinha" : "linhas"]!, { n: saida.total })));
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
  let motor: { worker: Worker; pronto: boolean } | undefined;
  let rodando = false;

  const ocupado = (sim: boolean) => {
    rodando = sim;
    testar.setAttribute("aria-disabled", String(sim));
    parar.hidden = !sim;
  };
  const desligar = () => {
    motor?.worker.terminate();
    motor = undefined;
  };
  const falhar = (texto: string) => {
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
    ocupado(true);
    saida.replaceChildren();
    estado.textContent = motor?.pronto ? textos.rodando! : textos[`baixando_${linguagem}`]!;
    let view: EditorView;
    try {
      view = await abrirEditor();
    } catch {
      editor = undefined;
      return falhar(textos.erroCarregar!);
    }
    if (!rodando) return; // a pessoa parou enquanto o editor baixava
    if (!motor) {
      motor = { worker: motores[linguagem]!(), pronto: false };
      motor.worker.onerror = () => falhar(textos.erroCarregar!);
      motor.worker.onmessage = ({ data }: MessageEvent<Resposta>) => {
        if (data.tipo === "pronto") {
          motor!.pronto = true;
          if (rodando) estado.textContent = textos.rodando!;
          return;
        }
        ocupado(false);
        if (!data.saidas.length && !data.erro) data.saidas.push({ tipo: "texto", texto: textos.semSaida! });
        estado.textContent = data.erro ? textos.deuErro! : textos.feito!;
        saida.replaceChildren(...data.saidas.map((s) => desenhar(s, textos)));
        if (data.erro) {
          const pre = el("pre", data.erro);
          pre.className = "codigo bancada-erro";
          pre.tabIndex = 0;
          saida.append(pre);
        }
      };
    }
    motor.worker.postMessage({ codigo: view.state.doc.toString(), preparo, semLinhas: textos.alteradas });
  }

  testar.hidden = false;
  testar.addEventListener("click", () => void rodar());
  parar.addEventListener("click", () => {
    falhar(textos.parado!);
    testar.focus();
  });
  voltar.addEventListener("click", async () => {
    const view = await abrirEditor();
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: original } });
    saida.replaceChildren();
    estado.textContent = "";
  });
});
