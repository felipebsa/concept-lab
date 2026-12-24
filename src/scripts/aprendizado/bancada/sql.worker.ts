/** PostgreSQL de verdade (PGlite) dentro de um worker: a página não trava e dá para parar. */
import { PGlite } from "@electric-sql/pglite";
import { erroSql, saidasSql, type ErroSql, type ResultadoSql } from "./tabela";
import type { Pedido, Resposta } from "./tipos";

const responder = (r: Resposta) => self.postMessage(r);

// Os valores ficam como o PostgreSQL escreve (datas, json, numeric), menos o booleano, que ele abrevia para t e f.
const cru = (v: string) => v;
const parsers = new Proxy({} as Record<number, (v: string) => string>, {
  get: (_, tipo) => (tipo === "16" ? (v: string) => (v === "t" ? "true" : "false") : cru),
});

// Tudo o que uma execução pode deixar para trás: tabelas temporárias, ajustes, schemas e papéis.
const LIMPAR = `do $$
declare r record;
begin
  for r in select nspname from pg_namespace where nspname !~ '^pg_' and nspname <> 'information_schema' loop
    execute format('drop schema %I cascade', r.nspname);
  end loop;
  for r in select rolname from pg_roles where rolname !~ '^pg_' and rolname <> 'postgres' loop
    execute format('drop owned by %I cascade', r.rolname);
    execute format('drop role %I', r.rolname);
  end loop;
  create schema public;
end $$`;

const banco = new PGlite();
const pronto = banco.waitReady.then(
  () => (responder({ tipo: "pronto" }), true),
  () => (responder({ tipo: "falhou" }), false),
);

self.onmessage = async ({ data }: MessageEvent<Pedido & { semLinhas: string }>) => {
  if (!(await pronto)) return;
  try {
    // Cada execução começa de um banco vazio, então rodar duas vezes dá o mesmo resultado.
    await banco.exec("rollback");
    await banco.exec("discard all");
    await banco.exec(LIMPAR);
    if (data.preparo) await banco.exec(data.preparo);
    const resultados = (await banco.exec(data.codigo, { rowMode: "array", parsers })) as unknown as ResultadoSql[];
    responder({ tipo: "resultado", saidas: saidasSql(resultados, (n) => data.semLinhas.replace("{n}", String(n))) });
  } catch (e) {
    responder({ tipo: "resultado", saidas: [], erro: e instanceof Error ? erroSql(e as ErroSql, data.codigo) : String(e) });
  }
};
