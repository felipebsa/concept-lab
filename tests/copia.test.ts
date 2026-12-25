import { test } from "node:test";
import assert from "node:assert/strict";
import { escrever, gravarAqui, juntarTudo, ler, lerDaqui, limpar, vazia, type Tudo } from "../src/scripts/aprendizado/copia.ts";
import { criarProgresso } from "../src/scripts/aprendizado/progresso.ts";

class Navegador {
  dados = new Map<string, string>();
  limite = Infinity;
  getItem = (k: string) => this.dados.get(k) ?? null;
  removeItem = (k: string) => void this.dados.delete(k);
  setItem(k: string, v: string) {
    const outros = [...this.dados].reduce((n, [c, x]) => n + (c === k ? 0 : x.length), 0);
    if (outros + v.length > this.limite) throw new Error("QuotaExceededError");
    this.dados.set(k, v);
  }
}

function estudar(agora = 1000) {
  const n = new Navegador();
  const p = criarProgresso(() => n, () => agora);
  p.marcarEstudado("indice", true);
  p.responder("indice", true);
  p.revisar("indice:q1", true);
  p.alternarNaLista("sql-indice");
  p.salvarResposta("sql-indice:0", "Olharia o plano \"antes\".\nDepois o índice.");
  p.salvarSimulado("big", { inicio: 5, fim: 9, passo: 2, relogio: true, ia: "sem", respostas: ["a", ""], notas: { clareza: 2 } });
  p.visitar("sql/indices-e-explain");
  return n;
}
const abrir = (texto: string): Tudo => {
  const lida = ler(texto);
  assert.ok("tudo" in lida, JSON.stringify(lida));
  return lida.tudo;
};

test("a cópia feita em um navegador abre igual em outro", () => {
  const um = estudar();
  const dois = new Navegador();
  gravarAqui(dois, juntarTudo(lerDaqui(dois), abrir(escrever(lerDaqui(um), new Date(0)))).tudo);
  assert.equal(dois.dados.size, 6);
  for (const [chave, valor] of um.dados) assert.deepEqual(JSON.parse(dois.dados.get(chave)!), JSON.parse(valor), chave);
});

test("trazer a mesma cópia duas vezes não muda nada", () => {
  const daqui = lerDaqui(estudar());
  assert.deepEqual(juntarTudo(daqui, daqui), { tudo: daqui, diferentes: 0 });
});

test("trazer uma cópia antiga não apaga o que veio depois", () => {
  const antiga = lerDaqui(estudar(1000));
  const n = estudar(1000);
  const p = criarProgresso(() => n, () => 9000);
  p.responder("indice", false);
  p.marcarEstudado("indice", false);
  p.alternarNaLista("nova");
  p.salvarResposta("sql-indice:0", "Minha resposta nova.");
  p.visitar("sql/transacoes");
  p.salvarSimulado("big", { inicio: 50, passo: 0, relogio: false, ia: "sem", respostas: [], notas: {} });
  const depois = lerDaqui(n);
  const { tudo, diferentes } = juntarTudo(depois, antiga);
  assert.deepEqual(tudo.conceitos, depois.conceitos);
  assert.deepEqual(tudo.lista, ["sql-indice", "nova"]);
  assert.equal(tudo.respostas["sql-indice:0"], "Minha resposta nova.");
  assert.equal(diferentes, 1);
  assert.equal(tudo.visita!.aula, "sql/transacoes");
  assert.equal(tudo.simulados.big!.inicio, 50);
});

test("recusa o que não é cópia e a cópia de uma versão mais nova", () => {
  for (const texto of ["", "oi", "[]", "null", "{}", '{"formato":"outro","versao":1}', '{"formato":"radicis-progresso"}', escrever(limpar({}), new Date(0)).slice(0, -5)]) {
    assert.deepEqual(ler(texto), { erro: "arquivo" }, texto);
  }
  assert.deepEqual(ler('{"formato":"radicis-progresso","versao":2}'), { erro: "versao" });
});

test("de um arquivo mexido, entra só o que o site entende", () => {
  const tudo = abrir(`{"formato":"radicis-progresso","versao":1,
    "conceitos":{"__proto__":{"estudado":true,"acertos":1,"erros":0,"atualizado":1},"a b":{"acertos":1,"erros":1,"atualizado":1},"bom":{"estudado":1,"acertos":2,"erros":0,"ultimaCerta":"sim","atualizado":3,"extra":"x"},"ruim":{"acertos":-1,"erros":0,"atualizado":1}},
    "revisao":{"bom:q":{"caixa":1,"vence":2,"quando":1},"bom:r":{"caixa":"1","vence":2,"quando":1}},
    "lista":["x",3,"x","<b>"],"respostas":{"__proto__":"y","p:0":7,"p:1":"ok"},
    "simulados":{"s":{"inicio":1,"passo":0,"respostas":["a",4],"notas":{"n":9,"m":1}},"t":{"inicio":"1"}},
    "visita":{"aula":"x/y","quando":"ontem"}}`);
  assert.deepEqual(tudo, {
    conceitos: { bom: { estudado: false, acertos: 2, erros: 0, ultimaCerta: null, atualizado: 3 } },
    revisao: { "bom:q": { caixa: 1, vence: 2, quando: 1 } },
    lista: ["x"],
    respostas: { "p:1": "ok" },
    simulados: { s: { inicio: 1, passo: 0, relogio: false, ia: "", respostas: ["a", ""], notas: { m: 1 } } },
  });
});

test("sem espaço para gravar, tudo volta ao que era", () => {
  const n = estudar();
  const antes = new Map(n.dados);
  n.limite = [...antes.values()].join("").length + 50;
  const tudo = lerDaqui(n);
  assert.throws(() => gravarAqui(n, { ...tudo, conceitos: { ...tudo.conceitos, outro: tudo.conceitos.indice! }, respostas: { longa: "x".repeat(500) } }));
  assert.deepEqual(new Map([...n.dados].sort()), new Map([...antes].sort()));
});

test("sabe quando não há o que copiar", () => {
  assert.ok(vazia(lerDaqui(new Navegador())));
  assert.ok(!vazia(lerDaqui(estudar())));
});
