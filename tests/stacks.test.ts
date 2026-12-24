import { test } from "node:test";
import assert from "node:assert/strict";
import { validarStacks, type MapaStacks } from "../src/lib/aprendizado/validar-stacks.ts";
import { FUNDO, raizes } from "../src/lib/aprendizado/raizes.ts";
import { exemploEm, saidaEm } from "../src/lib/aprendizado/exemplo-linguagem.ts";

const certo = (): MapaStacks => ({
  linguagens: [{ id: "python", areas: [{ com: ["docker"], carreira: "ia" }], limites: [{ melhor: ["python"] }], usam: [{ sistema: "nidaris" }] }],
  tecnologias: [{ id: "docker", linguagens: ["python"], aqui: ["trilhas/sql"] }],
  caminhos: [{ id: "ia", passos: [{ itens: ["python"], ou: ["docker"] }] }],
  carreiras: ["ia"],
  sistemas: ["nidaris"],
  paginas: ["trilhas/sql"],
  imagens: ["python.svg", "docker.webp"],
  exemplos: ["python"],
});

test("painel coerente passa", () => assert.deepEqual(validarStacks(certo()), []));

test("ligação quebrada diz onde está", () => {
  const casos: [(m: MapaStacks) => void, RegExp][] = [
    [(m) => m.linguagens[0]!.areas[0]!.com.push("x"), /linguagens\/python: "x"/],
    [(m) => m.linguagens[0]!.limites[0]!.melhor.push("docker"), /linguagens\/python: "docker"/],
    [(m) => m.tecnologias[0]!.aqui.push("trilhas/x"), /tecnologias\/docker: "trilhas\/x"/],
    [(m) => m.caminhos[0]!.passos[0]!.ou.push("x"), /caminhos-stack\/ia: "x"/],
    [(m) => m.carreiras.push("qa"), /sem caminho: "qa"/],
    [(m) => (m.imagens = ["python.svg"]), /docker: falta a imagem/],
    [(m) => (m.exemplos = []), /python: falta o código/],
  ];
  for (const [quebrar, esperado] of casos) {
    const m = certo();
    quebrar(m);
    const erros = validarStacks(m);
    assert.equal(erros.length, 1);
    assert.match(erros[0]!, esperado);
  }
});

test("a raiz mais forte desce mais, e há um desenho por área", () => {
  const desenhos = raizes([3, 1, 2]);
  const maior = (d: string) => Math.max(...[...d.split("Z")[0]!.matchAll(/ (-?[\d.]+)/g)].map((m) => Number(m[1])));
  assert.equal(desenhos.length, 3);
  assert.ok(maior(desenhos[0]!) > maior(desenhos[2]!) && maior(desenhos[2]!) > maior(desenhos[1]!));
  assert.ok(Math.abs(maior(desenhos[0]!) - FUNDO[3]) < 3);
});

test("o inglês troca só palavras inteiras", () => {
  assert.equal(exemploEm("en", "alugueis pagos a.pago"), "rents pagos a.paid");
  assert.equal(saidaEm("en"), "Bia owes 1200\nCaio owes 950\nTotal: 2150\n");
});
