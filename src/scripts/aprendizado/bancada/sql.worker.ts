/** PostgreSQL de verdade (PGlite) dentro de um worker: a página não trava e dá para parar. */
import { PGlite } from "@electric-sql/pglite";
import { conferirSql, executar, zerar } from "../../../lib/aprendizado/arnes-sql";
import { erroSql, saidasSql, type ErroSql, type ResultadoSql } from "./tabela";
import type { Pedido, Resposta } from "./tipos";

const responder = (r: Resposta) => self.postMessage(r);

const banco = new PGlite();
const pronto = banco.waitReady.then(
  () => (responder({ tipo: "pronto" }), true),
  () => (responder({ tipo: "falhou" }), false),
);

self.onmessage = async ({ data }: MessageEvent<Pedido & { semLinhas: string }>) => {
  if (!(await pronto)) return;
  try {
    await zerar(banco);
    if (data.preparo) await banco.exec(data.preparo);
    const resultados = (await executar(banco, data.codigo)) as ResultadoSql[];
    const saidas = saidasSql(resultados, (n) => data.semLinhas.replace("{n}", String(n)));
    const testes = data.testes && (await conferirSql(banco, data.preparo, data.codigo, data.testes));
    responder({ tipo: "resultado", saidas, testes });
  } catch (e) {
    responder({ tipo: "resultado", saidas: [], erro: e instanceof Error ? erroSql(e as ErroSql, data.codigo) : String(e) });
  }
};
