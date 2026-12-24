import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { combinar, estadoDa, type Caminho } from "../src/lib/aprendizado/caminhos/tipos.ts";
import type { TextosPagina } from "../src/lib/aprendizado/caminhos/comum.ts";
import * as login from "../src/lib/aprendizado/caminhos/login.ts";
import * as servicos from "../src/lib/aprendizado/caminhos/servicos.ts";
import * as migracao from "../src/lib/aprendizado/caminhos/migracao.ts";
import { login as textosLogin } from "../src/lib/aprendizado/caminhos/textos-login.ts";
import { lista } from "../src/lib/aprendizado/caminhos/textos-servicos.ts";
import { migracao as textosMigracao } from "../src/lib/aprendizado/caminhos/textos-migracao.ts";

const real = (nome: string) => JSON.parse(readFileSync(`tests/dados/nidaris-${nome}.json`, "utf8")).casos as any[];

test("os 48 logins dão a mesma resposta e as mesmas consultas que o Nidaris rodando", () => {
  const casos = real("login");
  assert.equal(login.combinacoes().length, casos.length);
  login.combinacoes().forEach((p, i) => {
    const r = login.resolver(p);
    assert.deepEqual([Number(login.finais[r.final]), r.detalhe, r.sql.map((x) => x.consulta)], [casos[i].status.at(-1), casos[i].detalhe.at(-1), casos[i].sql], JSON.stringify(p));
  });
});

test("as 216 listas trazem os mesmos serviços, na mesma ordem, que o Nidaris rodando", () => {
  const casos = real("servicos");
  assert.equal(servicos.combinacoes().length, casos.length);
  servicos.combinacoes().forEach((p, i) => {
    const r = servicos.resolver(p);
    const nome = JSON.stringify(p);
    assert.equal(Number(servicos.finais[r.final]), casos[i].status, nome);
    assert.deepEqual(r.sql.map((x) => x.consulta), casos[i].sql, nome);
    if (r.ok) assert.deepEqual(servicos.paginaDe(p), casos[i].pagina, nome);
    else assert.equal(r.detalhe, casos[i].detalhe, nome);
  });
});

test("as 32 receitas de migração terminam como no PostgreSQL", () => {
  const casos = real("migracao");
  assert.equal(migracao.combinacoes().length, casos.length);
  migracao.combinacoes().forEach((p, i) => {
    const r = migracao.resolver(p);
    const c = casos[i];
    const nome = JSON.stringify(p);
    assert.deepEqual(r.ok ? null : [migracao.finais[r.final], r.detalhe], c.erro, nome);
    // A versão e o fim da transação são do Alembic, não da receita.
    assert.deepEqual(r.sql.map((x) => x.consulta).filter((x) => !["versao", "commit", "rollback"].includes(x)), c.sql, nome);
    if (!r.ok) return;
    const foto = migracao.fotoDe("versao", p);
    assert.deepEqual(foto.linhas.map((l) => [l.id, l.dono, l.situacao, l.aponta]), c.linhas, nome);
    assert.equal(foto.contas.length * 4, c.colunas, nome);
    assert.equal(foto.coluna === "aceita-vazio" ? "YES" : "NO", c.aceitaVazio, nome);
  });
});

const paginas: [string, Caminho<any, any, any, any>, Record<"pt" | "en", TextosPagina>][] = [
  ["login", login.loginCaminho, textosLogin],
  ["servicos", servicos.servicosCaminho, lista],
  ["migracao", migracao.migracaoCaminho, textosMigracao],
];
for (const [nome, c, textos] of paginas) {
  const todas = combinar<Record<string, string>>(c.opcoes);
  test(`${nome}: todo final pode ser achado e tudo tem texto nos dois idiomas`, () => {
    assert.deepEqual([...new Set(todas.map((p) => c.resolver(p).final))].sort(), Object.keys(c.finais).sort());
    for (const t of Object.values(textos)) {
      for (const f of Object.keys(c.finais)) assert.ok(t.finais[f]!.pista && t.finais[f]!.explica, f);
      for (const p of c.portas) assert.ok(t.portas[p]!.explica, p);
      for (const [campo, valores] of Object.entries(c.opcoes)) {
        assert.ok(t.frase.includes(`{${campo}}`) && t.rotulos[campo], campo);
        for (const v of valores) assert.ok(t.opcoes[campo]![v], `${campo} ${v}`);
      }
    }
  });
  test(`${nome}: o primeiro pedido passa por todas as portas, e depois da que barrou nada roda`, () => {
    assert.ok(c.portas.every((p) => ["passou", "pulou"].includes(estadoDa(c.portas, p, c.resolver(todas[0]!)))));
    for (const p of todas) {
      const r = c.resolver(p);
      assert.equal(c.portas.filter((x) => estadoDa(c.portas, x, r) === "parou").length, r.ok ? 0 : 1);
      for (const x of r.sql) {
        assert.ok(c.portas.indexOf(x.porta) <= c.portas.indexOf(r.para));
        assert.ok(!/undefined|NaN|null/.test(c.sqlDe(x.consulta, p)));
      }
    }
  });
}
