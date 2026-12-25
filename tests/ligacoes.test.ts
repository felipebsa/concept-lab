import { test } from "node:test";
import assert from "node:assert/strict";
import { ligacoes, type MapaDeConceitos } from "../src/lib/aprendizado/ligacoes.ts";

const c = (id: string, prerequisitos: string[] = [], relacionados: string[] = []) => ({ id, prerequisitos, relacionados });
const mapa: MapaDeConceitos = {
  aulas: [
    { id: "t/um", conceitos: ["a", "b"] },
    { id: "t/dois", conceitos: ["a", "c"] },
    { id: "u/tres", conceitos: ["b", "d"] },
  ],
  conceitos: [c("a", [], ["d"]), c("b", ["a"]), c("c", ["a", "sumiu"], ["a", "b"]), c("d", ["a", "c"])],
};

test("o próximo passo segue a aula, depois a próxima aula, depois a próxima trilha", () => {
  assert.deepEqual(ligacoes(mapa, "a").proximo, { conceito: "b", aula: "t/um", mudaDeAula: false, mudaDeTrilha: false });
  // "a" já foi visto na primeira aula, então a segunda começa em "c".
  assert.deepEqual(ligacoes(mapa, "b").proximo, { conceito: "c", aula: "t/dois", mudaDeAula: true, mudaDeTrilha: false });
  assert.deepEqual(ligacoes(mapa, "c").proximo, { conceito: "d", aula: "u/tres", mudaDeAula: true, mudaDeTrilha: true });
  assert.equal(ligacoes(mapa, "d").proximo, undefined);
});

test("as ligações valem nos dois sentidos, e o que não existe fica de fora", () => {
  assert.deepEqual(ligacoes(mapa, "c").antes, ["a"]);
  assert.deepEqual(ligacoes(mapa, "a").depois, ["c", "d"]); // "b" já é o próximo passo
  assert.deepEqual(ligacoes(mapa, "b").perto, []); // "c" já é o próximo passo
  assert.deepEqual(ligacoes(mapa, "d").antes, ["a", "c"]);
  assert.deepEqual(ligacoes(mapa, "d").perto, []); // "a" já está em antes
});

test("cada grupo tem no máximo quatro", () => {
  const muitos: MapaDeConceitos = { aulas: [], conceitos: [c("x"), ...[..."abcdef"].map((l) => c(l, ["x"]))] };
  assert.deepEqual(ligacoes(muitos, "x"), { proximo: undefined, antes: [], depois: ["a", "b", "c", "d"], perto: [] });
});
