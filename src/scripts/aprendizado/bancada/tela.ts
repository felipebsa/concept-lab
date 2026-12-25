/** Liga cada bancada da página. Nada pesado é baixado antes do primeiro "Testar". */
import type { EditorView } from "@codemirror/view";
import type { Caso, Conferencia } from "../../../lib/aprendizado/arnes";
import { FEITO_E_CONTADO, praticar } from "../pratica";
import { progresso } from "../progresso";
import type { Resposta, Saida } from "./tipos";

const motores: Record<string, () => Worker> = {
  js: () => new Worker(new URL("./js.worker.ts", import.meta.url), { type: "module" }),
  python: () => new Worker(new URL("./python.worker.ts", import.meta.url), { type: "module" }),
  sql: () => new Worker(new URL("./sql.worker.ts", import.meta.url), { type: "module" }),
};

/** Quanto o JavaScript pode demorar. Um laço sem fim ou uma promessa que nunca resolve para aqui. */
const LIMITE_JS = 5000;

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

/** Um item por caso: o que foi chamado e, quando falha, o esperado e o que veio. */
function listar(casos: Caso[], resultados: Conferencia[], textos: Record<string, string>) {
  const lista = el("ul");
  lista.className = "exercicio-testes";
  casos.forEach(([chamada, espera], i) => {
    const r = resultados[i]!;
    const item = el("li");
    const marca = el("span", r.ok ? "✓" : "✗");
    marca.setAttribute("role", "img");
    marca.setAttribute("aria-label", r.ok ? textos.passou! : textos.falhou!);
    const texto = el("div");
    texto.translate = false;
    // Em SQL a chamada é o roteiro em volta da consulta da pessoa.
    texto.append(el("code", chamada.replace("{consulta}", textos.suaConsulta!).trim()));
    if (!r.ok) {
      const obtido = el("code", `${textos.esperado} ${espera === "erro" ? textos.erroDoBanco : espera}\n${r.erro ?? `${textos.veio} ${r.veio || textos.semResultado}`}`);
      obtido.className = "obtido";
      texto.append(obtido);
    }
    item.append(marca, texto);
    lista.append(item);
  });
  return lista;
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
  // Exercício: o rascunho fica guardado, e o primeiro clique só abre o editor.
  const exercicio = bancada.dataset.exercicio;
  const casos = bancada.dataset.testes ? (JSON.parse(bancada.dataset.testes) as Caso[]) : undefined;
  const feito = bancada.querySelector<HTMLElement>(".exercicio-feito");
  if (feito) feito.hidden = !progresso.resposta(`exercicio-feito:${exercicio}`);

  let editor: Promise<EditorView> | undefined;
  let motor: Motor | undefined;
  /** Muda a cada execução e a cada parada: o que volta de uma execução antiga é ignorado. */
  let vez = 0;
  let rodando = false;
  let limite: ReturnType<typeof setTimeout> | undefined;

  const ocupado = (sim: boolean) => {
    rodando = sim;
    if (!sim) clearTimeout(limite);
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
      const rascunho = exercicio ? progresso.resposta(`exercicio:${exercicio}`) : "";
      const guardar = exercicio ? (texto: string) => progresso.salvarResposta(`exercicio:${exercicio}`, texto === original ? "" : texto) : undefined;
      const view = await criarEditor(onde, rascunho || original, linguagem, textos.editor!, () => void rodar(), guardar);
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
      // O Python é reaproveitado. O JavaScript começa do zero: sobram timers e variáveis globais.
      if (linguagem === "js") desligar();
      else (livres[linguagem] ??= []).push(atual);
      motor = undefined;
      ocupado(false);
      if (!casos && !data.saidas.length && !data.erro) data.saidas.push({ tipo: "texto", texto: textos.semSaida! });
      estado.textContent = data.erro ? textos.deuErro! : textos.feito!;
      saida.replaceChildren(...data.saidas.map((s) => desenhar(s, textos)));
      if (casos && data.testes) {
        const certos = data.testes.filter((r) => r.ok).length;
        const todos = certos === casos.length;
        estado.textContent = preencher(textos[todos ? "todos" : "alguns"]!, { n: casos.length, m: certos });
        saida.prepend(listar(casos, data.testes, textos));
        if (todos) {
          if (!progresso.resposta(`exercicio-feito:${exercicio}`)) praticar(exercicio!.split(":")[0]!, true);
          progresso.salvarResposta(`exercicio-feito:${exercicio}`, FEITO_E_CONTADO);
          if (feito) feito.hidden = false;
        }
      }
      if (data.erro) {
        const pre = el("pre", data.erro);
        pre.className = "codigo bancada-erro";
        pre.setAttribute("role", "alert");
        saida.append(pre);
      }
    };
    if (linguagem === "js") limite = setTimeout(() => falhar(textos.tempo!), LIMITE_JS);
    atual.worker.postMessage({ codigo: view.state.doc.toString(), preparo, semLinhas: textos.alteradas, testes: casos });
  }

  testar.hidden = false;
  testar.addEventListener("click", async () => {
    if (!exercicio || testar.textContent === textos.rodar) return void rodar();
    try {
      (await abrirEditor()).focus();
    } catch {
      editor = undefined;
      estado.textContent = textos.erroCarregar!;
    }
  });
  parar.addEventListener("click", () => falhar(textos.parado!));
  voltar.addEventListener("click", async () => {
    const view = await abrirEditor();
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: original } });
    if (rodando) return;
    saida.replaceChildren();
    estado.textContent = "";
  });
});
