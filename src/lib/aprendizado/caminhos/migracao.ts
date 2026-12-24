/**
 * O caminho de uma migração no Nidaris: a que criou o quadro de tarefas (a7d3e9b1f5c2).
 * A receita de verdade é a primeira opção de cada escolha. O teste compara as 32 receitas com o que o PostgreSQL
 * fez rodando a migração do repositório com aquela linha trocada (tests/dados/nidaris-migracao.json).
 */
import { combinar, type Caminho, type Resultado } from "./tipos.ts";

export const portas = ["comando", "tabela", "quadro", "coluna", "preencher", "exigir", "indice", "versao"] as const;
export type Porta = (typeof portas)[number];
export const opcoes = {
  banco: ["cheio", "vazio"],
  coluna: ["vazia", "obrigatoria"],
  quadro: ["todas", "uma"],
  preencher: ["sim", "nao"],
  exigir: ["sim", "nao"],
} as const;
export type Pedido = { [K in keyof typeof opcoes]: (typeof opcoes)[K][number] };
export const combinacoes = () => combinar<Pedido>(opcoes);

export type Consulta = "tabela" | "quadro" | "coluna" | "preencher" | "exigir" | "indice" | "versao" | "commit" | "rollback";
export type Final = "pronta" | "cedo-demais" | "sobrou-vazio" | "sem-garantia" | "sorte";
export const finais: Record<Final, string> = { pronta: "OK", "cedo-demais": "23502", "sobrou-vazio": "23502", "sem-garantia": "OK", sorte: "OK" };
const ERRO = 'column "column_id" of relation "services" contains null values';

/** Os cinco serviços que já existiam, de duas contas. */
export const servicos = [
  { id: 1, dono: 7, situacao: "PENDING" },
  { id: 2, dono: 7, situacao: "COMPLETED" },
  { id: 3, dono: 8, situacao: "PENDING" },
  { id: 4, dono: 7, situacao: "IN_PROGRESS" },
  { id: 5, dono: 8, situacao: "CANCELLED" },
] as const;
export type Situacao = (typeof servicos)[number]["situacao"];
export const situacoes: Situacao[] = ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"];

export interface Foto {
  tabela: boolean;
  /** Contas que já têm as quatro colunas do quadro. */
  contas: number[];
  coluna: "nao-existe" | "aceita-vazio" | "obrigatoria";
  linhas: { id: number; dono: number; situacao: Situacao; aponta: Situacao | null }[];
}

/** Como o banco está logo depois de uma porta, supondo que ela passou. */
export function fotoDe(porta: Porta, p: Pedido): Foto {
  const passou = (x: Porta) => portas.indexOf(porta) >= portas.indexOf(x);
  const contas = p.banco === "cheio" && passou("quadro") ? (p.quadro === "todas" ? [7, 8] : [7]) : [];
  const preenche = passou("preencher") && p.preencher === "sim";
  return {
    tabela: passou("tabela"),
    contas,
    coluna: !passou("coluna") ? "nao-existe" : p.coluna === "obrigatoria" || (passou("exigir") && p.exigir === "sim") ? "obrigatoria" : "aceita-vazio",
    linhas: p.banco === "vazio" ? [] : servicos.map((s) => ({ ...s, aponta: preenche && contas.includes(s.dono) ? s.situacao : null })),
  };
}

export function resolver(p: Pedido): Resultado<Porta, Consulta, Final> {
  const sql: Resultado<Porta, Consulta>["sql"] = [];
  const rodar = (porta: Porta, consulta: Consulta) => sql.push({ porta, consulta });
  const puladas: Porta[] = [...(p.preencher === "nao" ? ["preencher" as const] : []), ...(p.exigir === "nao" ? ["exigir" as const] : [])];
  const parar = (final: Final, para: Porta) => {
    rodar(para, "rollback");
    return { final, ok: false, para, detalhe: ERRO, sql, puladas };
  };
  const vazias = fotoDe("preencher", p).linhas.some((l) => l.aponta === null);

  rodar("tabela", "tabela");
  rodar("quadro", "quadro");
  rodar("coluna", "coluna");
  if (p.coluna === "obrigatoria" && p.banco === "cheio") return parar("cedo-demais", "coluna");
  if (p.preencher === "sim") rodar("preencher", "preencher");
  if (p.exigir === "sim") {
    rodar("exigir", "exigir");
    if (vazias) return parar("sobrou-vazio", "exigir");
  }
  rodar("indice", "indice");
  rodar("versao", "versao");
  rodar("versao", "commit");
  const receitaCerta = p.coluna === "vazia" && p.quadro === "todas" && p.preencher === "sim";
  const garante = fotoDe("versao", p).coluna === "obrigatoria";
  const final: Final = !garante ? "sem-garantia" : receitaCerta ? "pronta" : "sorte";
  return { final, ok: true, para: "versao", detalhe: null, sql, puladas };
}

const sqlDe = (consulta: Consulta, p: Pedido) =>
  ({
    tabela: "CREATE TABLE board_columns (id, landlord_id, name, status, position)",
    quadro: `INSERT INTO board_columns (…) SELECT … FROM landlords CROSS JOIN (VALUES ('Pendente', …), ('Em andamento', …), ('Concluído', …), ('Cancelado', …))${p.quadro === "uma" ? " WHERE landlords.id = 7" : ""}`,
    coluna: `ALTER TABLE services ADD COLUMN column_id INTEGER${p.coluna === "obrigatoria" ? " NOT NULL" : ""}`,
    preencher: "UPDATE services s SET column_id = c.id FROM board_columns c WHERE c.landlord_id = s.landlord_id AND c.status = s.status",
    exigir: "ALTER TABLE services ALTER COLUMN column_id SET NOT NULL",
    indice: "CREATE INDEX ix_services_column_id ON services (column_id)",
    versao: "UPDATE alembic_version SET version_num='a7d3e9b1f5c2' WHERE alembic_version.version_num = 'f2b6d8a4c1e7'",
    commit: "COMMIT",
    rollback: "ROLLBACK",
  })[consulta];

export const migracaoCaminho: Caminho<Pedido, Porta, Consulta, Final> = {
  portas,
  opcoes,
  finais,
  resolver,
  sqlDe,
  pedidoDe: () => "python -m alembic upgrade head",
  respostaDe: (_, r) => (r.detalhe === null ? "Running upgrade f2b6d8a4c1e7 -> a7d3e9b1f5c2, create board columns, priorities and layout preferences" : `ERROR:  ${r.detalhe}`),
};
