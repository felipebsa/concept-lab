import assert from "node:assert/strict";
import { test } from "node:test";
import { ler, escrever, lerDaqui } from "../src/scripts/aprendizado/copia.ts";
import { contarExerciciosFeitos, ligarDeuConta, ligarMarcas, praticar } from "../src/scripts/aprendizado/pratica.ts";
import { ondeParou } from "../src/scripts/aprendizado/continuar.ts";
import { criarProgresso } from "../src/scripts/aprendizado/progresso.ts";

function novo() {
  const dados = new Map<string, string>();
  const armazem = { getItem: (k: string) => dados.get(k) ?? null, setItem: (k: string, v: string) => void dados.set(k, v) };
  return { armazem, p: criarProgresso(() => armazem) };
}
function caixa() {
  let ouvir = () => {};
  const c = { checked: false, addEventListener: (_: string, f: () => void) => (ouvir = f) };
  return { c: c as unknown as HTMLInputElement, marcar(v: boolean) { c.checked = v; ouvir(); } };
}

test("praticar conta como acerto, sem mexer no que já estava salvo", () => {
  const { p } = novo();
  p.marcarEstudado("indice", true);
  p.responder("indice", false);
  praticar("indice", true, p);
  praticar("lock", false, p);
  assert.deepEqual([p.ler("indice").estudado, p.ler("indice").acertos, p.ler("indice").erros], [true, 1, 1]);
  assert.equal(p.ler("lock").erros, 1);
});

test("exercício resolvido antes entra uma vez só", () => {
  const { p } = novo();
  p.salvarResposta("exercicio-feito:closures:pt", "1");
  p.salvarResposta("exercicio-feito:closures:en", "1");
  contarExerciciosFeitos(p);
  contarExerciciosFeitos(p);
  assert.equal(p.ler("closures").acertos, 1);
});

test("contar o exercício antigo não muda a data, a última resposta nem o Continuar", () => {
  const { p } = novo();
  p.marcarEstudado("mvcc", true);
  p.responder("closures", false);
  const antes = p.ler("closures");
  p.salvarResposta("exercicio-feito:closures:pt", "1");
  p.salvarResposta("exercicio-feito:promises:pt", "1");
  contarExerciciosFeitos(p);
  assert.deepEqual(p.ler("closures"), { ...antes, acertos: 1 });
  const aula = (id: string, conceito: string) => ({ id, trilha: id.split("/")[0]!, titulo: id, url: id, conceitos: [{ id: conceito, minutos: 5 }] });
  const mapa = [aula("js/promises", "promises"), aula("js/fim", "outro"), aula("bd/mvcc", "mvcc"), aula("bd/lock", "lock")];
  assert.equal(ondeParou(mapa, p.todos())!.aula.id, "bd/lock");
});

function botao(conta: string) {
  let ouvir = () => {};
  const atributos: Record<string, string> = {};
  const b = { dataset: { conta }, setAttribute: (k: string, v: string) => (atributos[k] = v), addEventListener: (_: string, f: () => void) => (ouvir = f) };
  return { b, atributos, tocar: () => ouvir() };
}

test("só o primeiro toque em Dei conta ou Preciso estudar conta", () => {
  const { p } = novo();
  const [sim, nao] = [botao("1"), botao("0")];
  const grupo = { dataset: { liga: "mvcc lock" }, hidden: true, querySelectorAll: () => [sim.b, nao.b] };
  let escolha: boolean | undefined;
  ligarDeuConta(grupo as unknown as HTMLElement, () => escolha, (v) => (escolha = v), p);
  nao.tocar();
  sim.tocar();
  nao.tocar();
  assert.deepEqual([p.ler("mvcc").acertos, p.ler("mvcc").erros, p.ler("lock").erros], [0, 1, 1]);
  assert.deepEqual([nao.atributos["aria-pressed"], sim.atributos["aria-disabled"], grupo.hidden], ["true", "true", false]);
});

test("as caixas e o deuConta vão na cópia do progresso", () => {
  const { p, armazem } = novo();
  const [a, b] = [caixa(), caixa()];
  const esquecer = ligarMarcas([a.c, b.c], "p1:um", p);
  b.marcar(true);
  p.salvarSimulado("s", { inicio: 1, passo: 0, relogio: false, ia: "", respostas: [], notas: {}, perguntas: ["be-401-403"], deuConta: { "0": false } });
  const lida = ler(escrever(lerDaqui(armazem), new Date()));
  assert.ok("tudo" in lida);
  assert.equal(lida.tudo.respostas["marcas:p1:um"], "01");
  assert.deepEqual([lida.tudo.simulados.s!.perguntas, lida.tudo.simulados.s!.deuConta], [["be-401-403"], { "0": false }]);
  esquecer();
  assert.equal(p.resposta("marcas:p1:um"), "");
});
