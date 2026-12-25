/** Botões de "Seu progresso", na página Revisar. O arquivo é feito e lido no navegador: nada é enviado. */
import { escrever, gravarAqui, juntarTudo, ler, lerDaqui, MAXIMO, vazia } from "./copia";

const bloco = document.querySelector<HTMLElement>("[data-copia-progresso]")!;
const textos = JSON.parse(bloco.dataset.textos!) as Record<string, string>;
const recado = bloco.querySelector<HTMLElement>("[role=status]")!;
const continuar = bloco.querySelector<HTMLAnchorElement>("[data-continuar-estudo]")!;
const arquivo = bloco.querySelector<HTMLInputElement>("input[type=file]")!;
const avisar = (texto = "", pronto = false) => {
  recado.textContent = texto;
  continuar.hidden = !pronto;
};

bloco.querySelector("[data-baixar]")!.addEventListener("click", () => {
  try {
    const tudo = lerDaqui(localStorage);
    if (vazia(tudo)) return avisar(textos.semNada);
    const agora = new Date();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([escrever(tudo, agora)], { type: "application/json" }));
    const dia = [agora.getFullYear(), agora.getMonth() + 1, agora.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
    link.download = `radicis-${textos.nomeArquivo}-${dia}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
    avisar(textos.baixou!.replace("{arquivo}", link.download));
  } catch {
    avisar(textos.bloqueado);
  }
});

bloco.querySelector("[data-trazer]")!.addEventListener("click", () => arquivo.click());
arquivo.addEventListener("change", async () => {
  const escolhido = arquivo.files?.[0];
  if (!escolhido) return;
  try {
    const lida = escolhido.size > MAXIMO ? ({ erro: "arquivo" } as const) : ler(await escolhido.text());
    if ("erro" in lida) return avisar(lida.erro === "versao" ? textos.versaoNova : textos.arquivoErrado);
    if (vazia(lida.tudo)) return avisar(textos.copiaVazia);
    const { tudo, diferentes } = juntarTudo(lerDaqui(localStorage), lida.tudo);
    gravarAqui(localStorage, tudo);
    document.dispatchEvent(new Event("copia-trazida"));
    const estudados = Object.values(tudo.conceitos).filter((r) => r.estudado).length;
    const partes = [textos.trouxe!.replace("{c}", String(estudados)).replace("{p}", String(Object.keys(tudo.revisao).length))];
    if (diferentes) partes.push(textos.diferentes!.replace("{n}", String(diferentes)));
    avisar(partes.join(" "), true);
  } catch {
    avisar(textos.naoGravou);
  } finally {
    arquivo.value = ""; // escolher o mesmo arquivo de novo também conta
  }
});
bloco.hidden = false;
