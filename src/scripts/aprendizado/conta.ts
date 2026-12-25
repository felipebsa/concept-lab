/** Entrar, sair e manter o progresso igual ao da conta. Só existe no site quando PUBLIC_API_URL está definida no build. */
import { CHAVE_VISITA, gravarEstudo, progresso } from "./progresso";
import { juntar, mudancas, vazio, type Estudo } from "./juntar";

interface Conta {
  id: string;
  nome: string;
  provedor: string;
}

const API = String(import.meta.env.PUBLIC_API_URL).replace(/\/+$/, "");
/** Qual conta este navegador acompanha e até quando já enviou. */
const CHAVE = "aprendizado:conta:v1";
/** Sem mudança aqui, basta perguntar à conta de vez em quando. */
const INTERVALO = 5 * 60_000;
/** O navegador recusa um envio na saída da página acima de 64 KB. */
const MAXIMO_NA_SAIDA = 60_000;

const janela = document.querySelector<HTMLDialogElement>("#conta")!;
const abrir = document.querySelector<HTMLButtonElement>("[data-abrir-conta]")!;
const textos = JSON.parse(janela.dataset.textos!) as Record<string, string>;
const recado = janela.querySelector<HTMLElement>("[data-recado]")!;
const parte = (nome: string) => janela.querySelector<HTMLElement>(`[data-${nome}]`)!;

let conta: Conta | null = null;

const pedir = (caminho: string, opcoes: RequestInit = {}) => fetch(API + caminho, { credentials: "include", ...opcoes });

class Falha extends Error {
  status: number;
  constructor(status: number) {
    super(String(status));
    this.status = status;
  }
}

function lerMarca(): { id: string; ultima: number } | null {
  try {
    const m = JSON.parse(localStorage.getItem(CHAVE) ?? "null") as { id: string; ultima: number } | null;
    return m && typeof m.id === "string" && typeof m.ultima === "number" ? m : null;
  } catch {
    return null;
  }
}

const daqui = (): Estudo => ({ conceitos: progresso.todos(), revisao: progresso.agenda() });

/** Envia o que mudou, recebe tudo e grava junto. Devolve se algo mudou neste navegador. */
async function sincronizar({ sempre = false, saindo = false } = {}): Promise<boolean> {
  if (!conta) return false;
  const { id } = conta;
  const marca = lerMarca();
  // O progresso daqui é de outra conta: não vai para esta.
  const deOutra = marca !== null && marca.id !== id;
  const desde = marca && !deOutra ? marca.ultima : 0;
  const inicio = Date.now();
  const envio = deOutra ? { conceitos: {}, revisao: {} } : mudancas(daqui(), desde);
  if (vazio(envio) && !sempre && !deOutra && inicio - desde < INTERVALO) return false;

  const corpo = JSON.stringify(envio);
  // Sem espaço na saída, o envio fica para a próxima página: as mudanças continuam aqui.
  if (saindo && corpo.length > MAXIMO_NA_SAIDA) return false;
  const resposta = await pedir(`/progresso?conta=${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: corpo, keepalive: saindo });
  if (!resposta.ok) throw new Falha(resposta.status);
  const remoto = (await resposta.json()) as Estudo;
  // Saiu enquanto o pedido andava: o progresso não volta para este navegador.
  if (conta?.id !== id) return false;

  // Lê de novo: a pessoa pode ter respondido algo enquanto o pedido andava.
  const antes = daqui();
  const depois = deOutra ? remoto : juntar(antes, remoto);
  const mudou = !iguais(antes, depois);
  if (mudou) gravarEstudo(localStorage, depois.conceitos, depois.revisao);
  localStorage.setItem(CHAVE, JSON.stringify({ id, ultima: inicio }));
  if (mudou) document.dispatchEvent(new Event("progresso-juntado"));
  return mudou;
}

function iguais(a: Estudo, b: Estudo) {
  const mesmo = <T extends object>(x: Record<string, T>, y: Record<string, T>) => {
    const chaves = Object.keys(y);
    return chaves.length === Object.keys(x).length && chaves.every((k) => x[k] && (Object.keys(y[k]!) as (keyof T)[]).every((c) => x[k]![c] === y[k]![c]));
  };
  return mesmo(a.conceitos, b.conceitos) && mesmo(a.revisao, b.revisao);
}

const avisar = (texto = "") => (recado.textContent = texto);
/** 409: outra pessoa entrou neste navegador, em outra aba. Tentar de novo aqui nunca daria certo. */
const avisarFalha = (erro: unknown, texto?: string) => avisar(erro instanceof Falha && erro.status === 409 ? textos.outraConta : texto);

function mostrar() {
  parte("fora").hidden = conta !== null;
  parte("dentro").hidden = conta === null;
  abrir.querySelector("span")!.textContent = conta ? textos.conta! : textos.entrar!;
  janela.querySelector("h2")!.textContent = conta ? textos.tituloDentro! : textos.tituloFora!;
  if (!conta) return;
  parte("nome").textContent = conta.nome;
  parte("via").textContent = textos.via!.replace("{provedor}", { github: "GitHub", google: "Google" }[conta.provedor] ?? conta.provedor);
}

async function salvar(opcoes?: { sempre?: boolean }) {
  avisar(textos.salvando);
  try {
    const mudou = await sincronizar(opcoes);
    avisar(textos.salvo);
    return mudou;
  } catch (erro) {
    avisarFalha(erro, textos.naoSalvou);
    return false;
  }
}

/** Só uma ação por vez, para dois toques seguidos não virarem dois pedidos. */
function aoTocar(nome: string, acao: () => Promise<void>) {
  const botao = parte(nome) as HTMLButtonElement;
  botao.addEventListener("click", async () => {
    if (botao.getAttribute("aria-disabled") === "true") return;
    botao.setAttribute("aria-disabled", "true");
    await acao();
    botao.removeAttribute("aria-disabled");
  });
}

function saiuDaConta(aviso: string) {
  conta = null;
  localStorage.removeItem(CHAVE);
  mostrar();
  avisar(aviso);
  janela.querySelector("h2")!.focus(); // o botão que tinha o foco sumiu
}

aoTocar("sair", async () => {
  try {
    await sincronizar({ sempre: true });
    const resposta = await pedir("/sair", { method: "POST" });
    if (!resposta.ok) throw new Falha(resposta.status);
    // Num computador dividido, o próximo não encontra o progresso de quem saiu.
    gravarEstudo(localStorage, {}, {});
    localStorage.removeItem(CHAVE_VISITA);
    saiuDaConta(textos.saiu!);
    document.dispatchEvent(new Event("progresso-juntado"));
  } catch (erro) {
    avisarFalha(erro, textos.naoSaiu);
  }
});

aoTocar("apagar", async () => {
  try {
    const resposta = await pedir(`/conta?conta=${conta!.id}`, { method: "DELETE" });
    if (!resposta.ok) throw new Falha(resposta.status);
    saiuDaConta(textos.apagou!);
  } catch (erro) {
    avisarFalha(erro, textos.naoApagou);
  }
});

// O que veio de uma cópia pode ser mais antigo que o último envio: o próximo confere tudo de novo.
document.addEventListener("copia-trazida", () => {
  const marca = lerMarca();
  if (marca) localStorage.setItem(CHAVE, JSON.stringify({ ...marca, ultima: 0 }));
});

abrir.addEventListener("click", () => janela.showModal());
janela.querySelector("[data-fechar]")!.addEventListener("click", () => janela.close());
janela.addEventListener("click", (e) => {
  if (e.target === janela) janela.close(); // toque fora da caixa
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") sincronizar({ saindo: true }).catch(() => {}); // a próxima página tenta de novo
});

async function comecar() {
  const url = new URL(location.href);
  const entrada = url.searchParams.get("entrada");
  if (entrada) {
    url.searchParams.delete("entrada");
    history.replaceState(history.state, "", url);
  }
  localStorage.getItem(CHAVE); // armazenamento bloqueado: lança erro aqui, e a conta não aparece
  const resposta = await pedir("/conta");
  if (!resposta.ok) return;
  const situacao = (await resposta.json()) as { conta: Conta | null; provedores: string[] };
  conta = situacao.conta;
  if (!conta && !situacao.provedores.length) return;

  for (const link of janela.querySelectorAll<HTMLAnchorElement>("[data-provedor]")) {
    const nome = link.dataset.provedor!;
    link.hidden = !situacao.provedores.includes(nome);
    link.href = `${API}/entrar/${nome}?voltar=${encodeURIComponent(location.pathname)}`;
  }
  mostrar();
  abrir.hidden = false;

  if (conta) {
    const mudou = await salvar({ sempre: entrada === "ok" });
    // Acabou de entrar e veio progresso da conta: a página inteira se redesenha com ele.
    if (mudou && entrada === "ok") location.reload();
  } else if (entrada === "cancelada" || entrada === "falhou") {
    avisar(textos[entrada]);
    janela.showModal();
  }
}

// Api fora do ar ou armazenamento bloqueado: o site segue como sem conta, e o botão não aparece.
comecar().catch(() => {});
