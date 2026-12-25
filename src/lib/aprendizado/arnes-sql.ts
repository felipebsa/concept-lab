/**
 * Confere um exercício de SQL. Cada caso é [roteiro, esperado].
 * No roteiro, `{consulta}` é o lugar do código da pessoa: o que vem antes muda os dados, o que vem depois confere.
 * O esperado são as linhas do último resultado, em JSON, com os valores como o PostgreSQL escreve.
 * A palavra `erro` quer dizer que uma restrição do banco tem de recusar o trecho depois de `{consulta}`.
 * O mesmo código roda no navegador (sql.worker.ts) e no `npm test`.
 */
import type { Caso, Conferencia } from "./arnes";

export const LUGAR = "{consulta}";

interface Banco {
  exec(sql: string, opcoes?: object): Promise<unknown>;
}

// Os valores ficam como o PostgreSQL escreve (datas, json, numeric), menos o booleano, que ele abrevia para t e f.
export const parsers = new Proxy({} as Record<number, (v: string) => string>, {
  get: (_, tipo) => (tipo === "16" ? (v: string) => (v === "t" ? "true" : "false") : (v: string) => v),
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

/** Cada execução começa de um banco vazio, então rodar duas vezes dá o mesmo resultado. */
export async function zerar(banco: Banco) {
  await banco.exec("rollback");
  await banco.exec("discard all");
  await banco.exec(LIMPAR);
}

export async function executar(banco: Banco, sql: string) {
  return (await banco.exec(sql, { rowMode: "array", parsers })) as { fields: { name: string }[]; rows: unknown[][]; affectedRows?: number }[];
}

/** Classe 23 do PostgreSQL: violação de restrição. Tabela que não existe também dá erro, mas não é a recusa pedida. */
const restricao = (e: unknown) => String((e as { code?: string } | null)?.code ?? "").startsWith("23");
const mensagem = (e: unknown) => `ERROR: ${e instanceof Error ? e.message : String(e)}`.slice(0, 300);

export async function conferirSql(banco: Banco, preparo: string, codigo: string, casos: Caso[]) {
  const testes: Conferencia[] = [];
  for (const [roteiro, espera] of casos) {
    const [antes, depois = ""] = roteiro.split(LUGAR) as [string, string?];
    let conferindo = false;
    try {
      await zerar(banco);
      if (preparo) await banco.exec(preparo);
      if (antes.trim()) await banco.exec(antes);
      let resultados = await executar(banco, codigo);
      conferindo = true;
      if (depois.replace(/[;\s]/g, "")) resultados = await executar(banco, depois.replace(/^\s*;/, ""));
      const linhas = resultados.filter((r) => r.fields.length > 0).at(-1)?.rows;
      const veio = linhas ? JSON.stringify(linhas) : ""; // a tela diz que não veio resultado
      testes.push({ ok: espera !== "erro" && !!linhas && veio === JSON.stringify(JSON.parse(espera)), veio: veio.slice(0, 300) });
    } catch (e) {
      testes.push(conferindo && espera === "erro" && restricao(e) ? { ok: true } : { ok: false, erro: mensagem(e) });
    }
  }
  return testes;
}
