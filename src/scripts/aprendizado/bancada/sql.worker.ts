/** PostgreSQL de verdade (PGlite) dentro de um worker: a página não trava e dá para parar. */
import { PGlite } from "@electric-sql/pglite";
import { saidasSql, type ResultadoSql } from "./tabela";
import type { Pedido, Resposta } from "./tipos";

const banco = new PGlite();
const responder = (r: Resposta) => self.postMessage(r);
banco.waitReady.then(() => responder({ tipo: "pronto" }));

self.onmessage = async ({ data }: MessageEvent<Pedido & { semLinhas: string }>) => {
  try {
    // Cada execução começa de um banco vazio, então rodar duas vezes dá o mesmo resultado.
    await banco.exec("rollback");
    await banco.exec("drop schema public cascade; create schema public; reset all;");
    if (data.preparo) await banco.exec(data.preparo);
    const resultados = (await banco.exec(data.codigo, { rowMode: "array" })) as unknown as ResultadoSql[];
    responder({ tipo: "resultado", saidas: saidasSql(resultados, (n) => data.semLinhas.replace("{n}", String(n))) });
  } catch (e) {
    responder({ tipo: "resultado", saidas: [], erro: e instanceof Error ? e.message : String(e) });
  }
};
