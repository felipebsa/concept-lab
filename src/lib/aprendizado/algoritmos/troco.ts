/**
 * O menor troco: programação dinâmica em uma tabela, e a escolha gulosa para comparar.
 * Cada passo da tabela resolve um valor. O teste compara as linhas com o Python.
 */
import type { Lang } from "../../../i18n/aprendizado";
import type { Passo, Peca, Pergunta, Texto } from "./motor.ts";

export type Versao = "tabela" | "gulosa" | "sem-base";
export interface Entrada { moedas: number[]; valor: number; versao: Versao }
export interface Estado {
  moedas: number[];
  valor: number;
  versao: Versao;
  /** O que cada casa mostra: a conta, `Infinity` se não dá, `undefined` se ainda não foi olhada. */
  casas: (number | undefined)[];
  /** A última moeda do melhor troco de cada casa. */
  ultima: (number | undefined)[];
  /** A casa deste passo. */
  atual?: number;
  /** Moedas testadas na casa atual. */
  testadas: number[];
  /** Moedas do troco da casa atual, da última para a primeira. */
  troco: number[];
  /** No fim, o caminho do valor pedido até o zero. */
  caminho: boolean;
}

export const MAXIMO = 15;
export const MOEDAS = 5;

const tabela = `def coin_change(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a and best[a - coin] + 1 < best[a]:
                best[a] = best[a - coin] + 1
    if best[amount] == float("inf"):
        return -1
    return best[amount]`;

export const codigos: Record<Versao, string> = {
  tabela,
  gulosa: `def coin_change(coins, amount):
    count = 0
    for coin in sorted(coins, reverse=True):
        while coin <= amount:
            amount -= coin
            count += 1
    if amount > 0:
        return -1
    return count`,
  "sem-base": tabela.replace('[0] + [float("inf")] * amount', '[float("inf")] * (amount + 1)'),
};

/** A tabela pronta: quantas moedas para cada valor e qual foi a última. */
export function resolver(moedas: readonly number[], valor: number, base = 0) {
  const casas = [base, ...Array.from({ length: valor }, () => Infinity)];
  const ultima: (number | undefined)[] = casas.map(() => undefined);
  for (let a = 1; a <= valor; a++) for (const m of moedas) if (m <= a && casas[a - m]! + 1 < casas[a]!) [casas[a], ultima[a]] = [casas[a - m]! + 1, m];
  return { casas, ultima };
}

function trocoDe(ultima: readonly (number | undefined)[], valor: number) {
  const saida: number[] = [];
  for (let a = valor; a > 0 && ultima[a] !== undefined; a -= ultima[a]!) saida.push(ultima[a]!);
  return saida;
}

const quantas = (n: number): Texto => ({ pt: n === 1 ? "1 moeda" : `${n} moedas`, en: n === 1 ? "1 coin" : `${n} coins` });
const soma = (moedas: readonly number[]) => [...moedas].sort((a, b) => b - a).join(" + ");
const conta = (n: number) => (n === Infinity ? "inf" : String(n));

function daTabela({ moedas, valor, versao }: Entrada): Passo<Estado>[] {
  const semBase = versao === "sem-base";
  const pronta = resolver(moedas, valor, semBase ? Infinity : 0);
  const estado = (atual: number | undefined, resto: Partial<Estado> = {}): Estado => ({
    moedas, valor, versao, atual,
    casas: pronta.casas.map((n, a) => (a <= (atual ?? 0) ? n : undefined)),
    ultima: pronta.ultima.map((m, a) => (a <= (atual ?? 0) ? m : undefined)),
    testadas: [], troco: [], caminho: false, ...resto,
  });
  const variaveis = (a?: number): [string, string][] => [["a", a === undefined ? "–" : String(a)], ["best[a]", a === undefined ? "–" : conta(pronta.casas[a]!)], ["amount", String(valor)]];

  const saida: Passo<Estado>[] = [{
    estado: estado(0), linhas: [2], variaveis: variaveis(),
    texto: semBase
      ? { pt: "A tabela começa toda em `inf`, até a casa do zero. Falta dizer que trocar 0 custa 0 moedas.", en: "The table starts full of `inf`, even at zero. It never says that making 0 takes 0 coins." }
      : { pt: `Queremos trocar ${valor} com o menor número de moedas. A única resposta que já sabemos é a do zero: nenhuma moeda. As outras vão sair dela.`, en: `We want to make ${valor} with the fewest coins. The only answer we already know is for zero: no coins. The others will come from it.` },
  }];

  // Pergunta no primeiro valor em que há escolha de verdade e no valor pedido.
  const opcoesDe = (a: number) => moedas.filter((m) => m <= a && pronta.casas[a - m]! < Infinity);
  const unica = (a: number) => opcoesDe(a).filter((m) => pronta.casas[a - m]! + 1 === pronta.casas[a]).length === 1;
  const comPergunta = new Set<number>();
  const maior = Math.max(...moedas);
  for (let a = 1; a <= valor; a++) if (opcoesDe(a).length >= 2 && unica(a) && a > maior) { comPergunta.add(a); break; }
  if (opcoesDe(valor).length >= 2 && unica(valor)) comPergunta.add(valor);

  for (let a = 1; a <= valor; a++) {
    const linhas = [3];
    let melhor = Infinity;
    for (const m of moedas) {
      linhas.push(4, 5);
      if (m <= a && pronta.casas[a - m]! + 1 < melhor) {
        melhor = pronta.casas[a - m]! + 1;
        linhas.push(6);
      }
    }
    linhas.push(4);
    const usaveis = moedas.filter((m) => m <= a);
    const servem = opcoesDe(a);
    const m = pronta.ultima[a];
    const troco = trocoDe(pronta.ultima, a);
    const resta = m === undefined ? 0 : a - m;
    const texto: Texto =
      semBase
        ? { pt: `Para trocar ${a}, toda conta é \`inf + 1\`, que não é menor que \`inf\`. A casa fica como estava.`, en: `To make ${a}, every sum is \`inf + 1\`, which is not less than \`inf\`. The cell stays as it was.` }
        : m === undefined
          ? usaveis.length === 0
            ? { pt: `Nenhuma moeda cabe em ${a}. A casa fica em \`inf\`, que quer dizer "não dá".`, en: `No coin fits in ${a}. The cell stays at \`inf\`, which means "can't be done".` }
            : { pt: `${usaveis.map((u) => `Tirando ${u}, sobra ${a - u}`).join(". ")}. E ${usaveis.length === 1 ? "isso também não dá" : "nada disso dá"} para trocar, então ${a} também não dá.`, en: `${usaveis.map((u) => `Taking ${u} leaves ${a - u}`).join(". ")}. ${usaveis.length === 1 ? "That can't be made either" : "None of those can be made"}, so neither can ${a}.` }
          : servem.length === 1
            ? resta === 0
              ? { pt: `Existe uma moeda de ${m}: trocar ${a} custa 1 moeda.`, en: `There is a ${m} coin: making ${a} takes 1 coin.` }
              : { pt: `Só a moeda de ${m} serve. Ela deixa ${resta}, que a tabela já sabe trocar com ${quantas(pronta.casas[resta]!).pt}. Mais uma: ${pronta.casas[a]}.`, en: `Only the ${m} coin works. It leaves ${resta}, which the table already makes with ${quantas(pronta.casas[resta]!).en}. One more: ${pronta.casas[a]}.` }
            : resta === 0
              ? { pt: `Dá para começar por ${servem.length} moedas, mas existe uma de ${m}: resolve sozinha.`, en: `There are ${servem.length} coins to start from, but one of them is ${m}: it does the job alone.` }
              : { pt: `${servem.map((s) => `Usar ${s} deixa ${a - s}, que custa ${pronta.casas[a - s]}`).join(". ")}. O mais barato é a de ${m}: ${pronta.casas[resta]} + 1 = ${pronta.casas[a]}.`, en: `${servem.map((s) => `Using ${s} leaves ${a - s}, which costs ${pronta.casas[a - s]}`).join(". ")}. The cheapest is ${m}: ${pronta.casas[resta]} + 1 = ${pronta.casas[a]}.` };
    const pergunta: Pergunta | undefined = comPergunta.has(a)
      ? {
          texto: { pt: `Vamos trocar ${a}. Olhe as casas que já estão prontas: qual moeda sai mais barata?`, en: `Let’s make ${a}. Look at the cells that are ready: which coin is the cheapest choice?` },
          opcoes: servem.map((s) => ({ id: String(s), texto: { pt: `A de ${s}, que deixa ${a - s}`, en: `The ${s}, which leaves ${a - s}` } })),
          certa: String(m),
        }
      : undefined;
    saida.push({ estado: estado(a, { testadas: servem, troco }), linhas, variaveis: variaveis(a), texto, pergunta });
  }

  const resposta = pronta.casas[valor]!;
  const troco = trocoDe(pronta.ultima, valor);
  const gulosa = contaGulosa(moedas, valor);
  const contas = valor * moedas.length;
  const certo = resolver(moedas, valor).casas[valor]!;
  if (semBase && certo < Infinity) {
    saida.push({
      estado: estado(valor), linhas: [3, 7, 8], variaveis: variaveis(valor), fim: "falhou",
      texto: { pt: `O código devolve -1, mas dá para trocar ${valor} com ${quantas(certo).pt}. Sem o caso do zero, nenhuma conta tem de onde sair, e nenhum erro aparece.`, en: `The code returns -1, but ${valor} can be made with ${quantas(certo).en}. Without the zero case, no sum has anywhere to start from, and no error shows up.` },
    });
  } else if (resposta === Infinity) {
    saida.push({
      estado: estado(valor), linhas: [3, 7, 8], variaveis: variaveis(valor), fim: "terminou",
      texto: { pt: `A última casa ficou em \`inf\`: não existe troco para ${valor} com essas moedas, e o código devolve -1. A tabela prova isso, porque testou todas as saídas.`, en: `The last cell stayed at \`inf\`: ${valor} can’t be made with these coins, and the code returns -1. The table proves it, because it tried every option.` },
    });
  } else {
    const comparacao: Texto = gulosa.sobra > 0
      ? { pt: ` Quem pega sempre a maior moeda trava com ${gulosa.sobra} sobrando.`, en: ` Always taking the biggest coin gets stuck with ${gulosa.sobra} left.` }
      : gulosa.pegas.length > resposta
        ? { pt: ` Pegar sempre a maior moeda daria ${gulosa.pegas.length}.`, en: ` Always taking the biggest coin would use ${gulosa.pegas.length}.` }
        : { pt: "", en: "" };
    saida.push({
      estado: estado(valor, { troco, caminho: true }), linhas: [3, 7, 9], variaveis: variaveis(valor), fim: "achou",
      texto: {
        pt: `${valor} = ${soma(troco)}: ${quantas(resposta).pt}. Foram ${contas} contas pequenas, cada casa resolvida uma vez só.${comparacao.pt}`,
        en: `${valor} = ${soma(troco)}: ${quantas(resposta).en}. It took ${contas} small sums, with each cell solved only once.${comparacao.en}`,
      },
    });
  }
  return saida;
}

export function contaGulosa(moedas: readonly number[], valor: number) {
  const pegas: number[] = [];
  let sobra = valor;
  for (const m of [...moedas].sort((a, b) => b - a)) while (m <= sobra) [sobra] = [sobra - m, pegas.push(m)];
  return { pegas, sobra };
}

function daGulosa({ moedas, valor, versao }: Entrada): Passo<Estado>[] {
  const casas: (number | undefined)[] = Array.from({ length: valor + 1 }, () => undefined);
  const ultima = [...casas];
  const pegas: number[] = [];
  casas[valor] = 0;
  let sobra = valor;
  const estado = (resto: Partial<Estado> = {}): Estado => ({ moedas, valor, versao, casas: [...casas], ultima: [...ultima], atual: sobra, testadas: [], troco: [...pegas], caminho: true, ...resto });
  const variaveis = (m?: number): [string, string][] => [["coin", m === undefined ? "–" : String(m)], ["amount", String(sobra)], ["count", String(pegas.length)]];
  const saida: Passo<Estado>[] = [{
    estado: estado(), linhas: [2], variaveis: variaveis(),
    texto: { pt: `O jeito que parece óbvio: pegar sempre a maior moeda que cabe. Começamos com ${valor} para trocar.`, en: `The way that seems obvious: always take the biggest coin that fits. We start with ${valor} to make.` },
  }];
  let linhas: number[] = [];
  const ordem = [...moedas].sort((a, b) => b - a);
  for (const m of ordem) {
    linhas.push(3, 4);
    while (m <= sobra) {
      ultima[sobra] = m;
      sobra -= m;
      pegas.push(m);
      casas[sobra] = pegas.length;
      saida.push({
        estado: estado(), linhas: [...linhas, 5, 6], variaveis: variaveis(m),
        texto: { pt: `A maior moeda que cabe é a de ${m}. ${sobra === 0 ? "Não sobrou nada para trocar." : `Sobram ${sobra}.`}`, en: `The biggest coin that fits is ${m}. ${sobra === 0 ? "Nothing is left to make." : `${sobra} left.`}` },
      });
      linhas = [4];
    }
  }
  linhas.push(3, 7, sobra > 0 ? 8 : 9);
  const melhor = resolver(moedas, valor);
  const minimo = melhor.casas[valor]!;
  const n = pegas.length;
  const errou = sobra > 0 ? minimo < Infinity : n > minimo;
  const exemplo = soma(trocoDe(melhor.ultima, valor));
  saida.push({
    estado: estado(), linhas, variaveis: variaveis(), fim: errou ? "falhou" : "terminou",
    texto: errou
      ? sobra > 0
        ? { pt: `Travou: sobraram ${sobra} e nenhuma moeda cabe. O código devolve -1, mas dá para trocar com ${exemplo}. A escolha gulosa nunca volta atrás.`, en: `Stuck: ${sobra} left and no coin fits. The code returns -1, but ${exemplo} works. The greedy choice never goes back.` }
        : { pt: `Deu ${quantas(n).pt}, mas ${exemplo} resolve com ${minimo}. A primeira moeda parecia a melhor, e a gulosa nunca volta atrás para conferir.`, en: `That took ${quantas(n).en}, but ${exemplo} does it with ${minimo}. The first coin looked like the best one, and greedy never goes back to check.` }
      : sobra > 0
        ? { pt: `Sobraram ${sobra} e nenhuma moeda cabe. Desta vez não dava mesmo, mas a gulosa não sabe disso: ela só travou.`, en: `${sobra} left and no coin fits. This time it really can’t be done, but greedy doesn’t know that: it just got stuck.` }
        : { pt: `Deu ${quantas(n).pt}, e esse é mesmo o mínimo. Com estas moedas e este valor a gulosa acerta, olhando só ${n === 1 ? "1 casa" : `${n} casas`} da tabela. Só que ela não prova nada: troque as moedas e pode errar.`, en: `That took ${quantas(n).en}, and it really is the minimum. With these coins and this amount greedy gets it right, looking at only ${n === 1 ? "1 cell" : `${n} cells`} of the table. But it proves nothing: change the coins and it may fail.` },
    pergunta: sobra === 0 && n > 1
      ? {
          texto: { pt: `A gulosa trocou ${valor} com ${quantas(n).pt}: ${soma(pegas)}. Dá para usar menos?`, en: `Greedy made ${valor} with ${quantas(n).en}: ${soma(pegas)}. Can you use fewer?` },
          opcoes: [{ id: "sim", texto: { pt: "Dá", en: "Yes" } }, { id: "nao", texto: { pt: "Não, esse é o mínimo", en: "No, this is the minimum" } }],
          certa: errou ? "sim" : "nao",
        }
      : undefined,
  });
  return saida;
}

export const passos = (e: Entrada) => (e.versao === "gulosa" ? daGulosa(e) : daTabela(e));

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;
/** Metade da maior moeda é a altura do maior arco. `achata` deixa o desenho baixo o bastante para a tela. */
export const alturaDosArcos = (moedas: readonly number[], valor: number) => {
  const maior = Math.max(1, ...moedas.filter((m) => m <= valor));
  return { maior, altura: Math.min(maior / 2, (valor + 1) * 0.26) };
};

function desenho(lista: Passo<Estado>[], lang: Lang) {
  const { moedas, valor } = lista[0]!.estado;
  const n = valor + 1;
  const { maior, altura } = alturaDosArcos(moedas, valor);
  let arcos = "";
  let nomes = "";
  for (let a = 1; a <= valor; a++)
    for (const m of moedas) {
      if (m > a) continue;
      const alto = (m / maior) * altura;
      arcos += `<path data-arco="${a}-${m}" d="M${a + 0.5} ${altura}A${m / 2} ${alto} 0 0 0 ${a - m + 0.5} ${altura}"/>`;
      nomes += `<span data-nome="${a}-${m}" style="left:${pct((a - m / 2 + 0.5) / n)};top:${pct(1 - alto / altura)}">${m}</span>`;
    }
  const casas = Array.from({ length: n }, (_, a) => `<div class="tr-casa" data-casa="${a}"><i class="vidro"></i><b></b></div>`).join("");
  const valores = Array.from({ length: n }, (_, a) => `<span>${a}</span>`).join("");
  return `<div class="tr" style="--n:${n}">
  <div class="tr-arcos" style="aspect-ratio:${n}/${altura.toFixed(3)}"><svg viewBox="0 0 ${n} ${altura}">${arcos}</svg>${nomes}</div>
  <p class="tr-legenda">${lang === "pt" ? "menor número de moedas" : "fewest coins"}</p>
  <div class="tr-casas">${casas}</div>
  <div class="tr-valores">${valores}</div>
  <p class="tr-legenda">${lang === "pt" ? "valor a trocar" : "amount to make"}</p>
  <p class="tr-soma" data-soma></p>
</div>`;
}

function ler(campos: Record<string, string>): { entrada: Entrada } | { erro: Texto } {
  const partes = (campos.moedas ?? "").split(/[\s,;]+/).filter(Boolean);
  const valor = (campos.valor ?? "").trim();
  if (partes.length === 0) return { erro: { pt: "Escreva pelo menos uma moeda.", en: "Write at least one coin." } };
  const ruim = partes.find((p) => !/^\d+$/.test(p) || Number(p) < 1 || Number(p) > 99);
  if (ruim !== undefined) return { erro: { pt: `"${ruim}" não serve como moeda. Use números inteiros de 1 a 99.`, en: `"${ruim}" does not work as a coin. Use whole numbers from 1 to 99.` } };
  const moedas = [...new Set(partes.map(Number))];
  if (moedas.length > MOEDAS) return { erro: { pt: `São ${moedas.length} moedas diferentes. Use até ${MOEDAS}.`, en: `That is ${moedas.length} different coins. Use up to ${MOEDAS}.` } };
  if (!/^\d+$/.test(valor) || Number(valor) < 1 || Number(valor) > MAXIMO) return { erro: { pt: `O valor precisa ser um número inteiro de 1 a ${MAXIMO}, para a tabela caber.`, en: `The amount must be a whole number from 1 to ${MAXIMO}, so the table fits.` } };
  const versao = campos.versao && campos.versao in codigos ? (campos.versao as Versao) : "tabela";
  return { entrada: { moedas, valor: Number(valor), versao } };
}

export const troco: Peca<Estado, Entrada> = {
  id: "troco",
  cenarios: [
    { id: "trocar", nome: { pt: "Trocar 10", en: "Make 10" }, entrada: { moedas: [1, 5, 6], valor: 10, versao: "tabela" } },
    { id: "maior", nome: { pt: "Pegar sempre a maior", en: "Always take the biggest" }, entrada: { moedas: [1, 5, 6], valor: 10, versao: "gulosa" } },
    { id: "sorte", nome: { pt: "Quando a maior acerta", en: "When the biggest works" }, entrada: { moedas: [1, 2, 5], valor: 13, versao: "gulosa" } },
    { id: "impossivel", nome: { pt: "Troco impossível", en: "Impossible change" }, entrada: { moedas: [4, 6], valor: 11, versao: "tabela" } },
    { id: "sem-base", nome: { pt: "Esquecer o zero", en: "Forget the zero" }, entrada: { moedas: [1, 5, 6], valor: 7, versao: "sem-base" } },
  ],
  passos,
  codigos,
  versao: (e) => e.versao,
  desenho,
  campos: (e) => ({ moedas: e.moedas.join(", "), valor: String(e.valor), versao: e.versao }),
  ler,
};
