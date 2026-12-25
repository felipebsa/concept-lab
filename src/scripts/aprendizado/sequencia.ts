/** Página de uma pergunta: um passo por vez, resposta salva e pedido pronto para a IA. */
import { ligarDeuConta, ligarMarcas } from "./pratica";
import { progresso } from "./progresso";
import { montarPedido } from "./pedido";
import { ligarBotoesDeLista } from "./lista";
import type { Lang } from "../../i18n/aprendizado";

const pagina = document.querySelector<HTMLElement>("[data-sequencia]")!;
const id = pagina.dataset.sequencia!;
const passos = [...pagina.querySelectorAll<HTMLElement>(".passo")];
const enunciado = (p: HTMLElement) => p.querySelector("h2")!.textContent!.trim();
const chave = (i: number) => `${id}:${passos[i]!.dataset.passo}`;
// A situação e os trechos já mostrados vão no pedido: sem eles a IA não sabe do que se trata.
const textoDe = (e: Element | null) => e?.textContent?.trim() ?? "";
const situacao = (ate: number) =>
  [textoDe(pagina.querySelector(".abertura")), ...passos.slice(0, ate + 1).map((p) => textoDe(p.querySelector(":scope > .trecho pre")))].filter(Boolean).join("\n\n");

// Retoma de onde parou: mostra até o passo seguinte ao último respondido.
let aberto = 0;
passos.forEach((_, i) => {
  if (progresso.resposta(chave(i)).trim()) aberto = Math.min(i + 1, passos.length - 1);
});

passos.forEach((passo, i) => {
  passo.hidden = i > aberto;
  ligarMarcas([...passo.querySelectorAll<HTMLInputElement>(".pontos input")], chave(i));
  const conta = passo.querySelector<HTMLElement>(".deu-conta");
  const escolha = () => progresso.resposta(`deuconta:${chave(i)}`);
  if (conta) ligarDeuConta(conta, () => (escolha() ? escolha() === "1" : undefined), (v) => progresso.salvarResposta(`deuconta:${chave(i)}`, v ? "1" : "0"));
  const caixa = passo.querySelector<HTMLTextAreaElement>(".passo-resposta textarea")!;
  caixa.value = progresso.resposta(chave(i));
  caixa.addEventListener("input", () => progresso.salvarResposta(chave(i), caixa.value));
  passo.querySelector<HTMLElement>(".passo-resposta")!.hidden = false;

  const proxima = passo.querySelector<HTMLButtonElement>("[data-proxima]");
  if (proxima) {
    proxima.hidden = i < aberto;
    proxima.addEventListener("click", () => {
      proxima.hidden = true;
      const seguinte = passos[i + 1]!;
      seguinte.hidden = false;
      seguinte.querySelector("h2")!.focus();
    });
  }

  const copiar = passo.querySelector<HTMLButtonElement>("[data-copiar]")!;
  const aviso = passo.querySelector<HTMLElement>(".passo-aviso")!;
  const manual = passo.querySelector<HTMLTextAreaElement>(".passo-pedido")!;
  copiar.hidden = false;
  copiar.addEventListener("click", async () => {
    const texto = montarPedido(pagina.dataset.lang as Lang, {
      contexto: situacao(i),
      pergunta: enunciado(passo),
      resposta: caixa.value,
      anteriores: passos.slice(0, i).map(enunciado),
    });
    try {
      await navigator.clipboard.writeText(texto);
      manual.hidden = true;
      aviso.textContent = pagina.dataset.copiado!;
    } catch {
      aviso.textContent = pagina.dataset.copiarManual!;
      manual.value = texto;
      manual.hidden = false;
      manual.select();
    }
  });
});

// Se a pessoa está treinando a lista, oferece a próxima.
const link = pagina.querySelector<HTMLAnchorElement>("[data-proxima-lista]")!;
function mostrarProxima() {
  const lista = progresso.lista();
  const onde = lista.indexOf(id);
  const seguinte = onde >= 0 ? lista[onde + 1] : undefined;
  link.hidden = !seguinte;
  if (seguinte) link.href = `${link.dataset.base}/${encodeURIComponent(seguinte)}`;
}
ligarBotoesDeLista(mostrarProxima);
mostrarProxima();
