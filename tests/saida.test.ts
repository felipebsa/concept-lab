import { test } from "node:test";
import assert from "node:assert/strict";
import { juntarSaida, limparErro } from "../src/scripts/aprendizado/bancada/texto.ts";

const bytes = (t: string) => new TextEncoder().encode(t);

test("junta as linhas e não devolve nada se nada foi impresso", () => {
  const s = juntarSaida();
  assert.deepEqual(s.fim(), []);
  s.escrever(bytes("a\n"));
  s.escrever(bytes("b"));
  assert.deepEqual(s.fim(), [{ tipo: "texto", texto: "a\nb" }]);
});

test("corta a saída grande", () => {
  const s = juntarSaida(10);
  for (let i = 0; i < 1000; i++) s.escrever(bytes("12345\n"));
  const [r] = s.fim();
  assert.ok(r!.tipo === "texto" && r.texto.length <= 12 && r.texto.endsWith("…"));
});

test("o traceback começa no código da pessoa", () => {
  const cru = 'Traceback (most recent call last):\n  File "/lib/python314.zip/_pyodide/_base.py", line 1, in eval_code\n  File "codigo.py", line 2, in <module>\nZeroDivisionError: division by zero\n';
  assert.equal(limparErro(cru), 'Traceback (most recent call last):\n  File "codigo.py", line 2, in <module>\nZeroDivisionError: division by zero');
  const encadeado = `ValueError: a\n\nThe above exception was the direct cause of the following exception:\n\n${cru}`;
  assert.ok(!limparErro(encadeado).includes("_pyodide") && limparErro(encadeado).startsWith("ValueError: a"));
  assert.equal(limparErro("SystemExit: 0"), "SystemExit: 0");
});

test("letra acentuada cortada entre dois pedaços sai inteira", () => {
  const s = juntarSaida();
  const [a, b] = bytes("ç");
  s.escrever(new Uint8Array([a!]));
  s.escrever(new Uint8Array([b!]));
  assert.deepEqual(s.fim(), [{ tipo: "texto", texto: "ç" }]);
});
