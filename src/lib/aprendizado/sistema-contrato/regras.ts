/**
 * O caminho de "criar contrato" no Nidaris, porta por porta, como função pura.
 * As regras repetem backend/app/routes/contract.py. O teste compara as 432 combinações de pedido com o
 * que o Nidaris respondeu rodando de verdade (tests/dados/nidaris-contrato.json).
 */
export const portas = ["tela", "fila", "login", "dados", "vez", "imovel", "inquilino", "periodo", "banco", "resposta"] as const;
export type Porta = (typeof portas)[number];

/** Cada escolha do pedido. A primeira opção de cada uma forma o pedido que dá certo. */
export const opcoes = {
  login: ["valido", "sem", "vencido"],
  imovel: ["livre", "alugado", "outra", "lixeira"],
  inquilino: ["meu", "alheio"],
  valor: ["certo", "texto", "negativo"],
  datas: ["certas", "trocadas", "passadas"],
  situacao: ["active", "pending"],
} as const;
export type Pedido = { [K in keyof typeof opcoes]: (typeof opcoes)[K][number] };
export const campos = Object.keys(opcoes) as (keyof Pedido)[];
export const pedidoInicial = Object.fromEntries(campos.map((c) => [c, opcoes[c][0]])) as Pedido;

/** Todas as combinações, sempre na mesma ordem. */
export function combinacoes(): Pedido[] {
  return campos.reduce<Partial<Pedido>[]>((lista, campo) => lista.flatMap((p) => opcoes[campo].map((v) => ({ ...p, [campo]: v }))), [{}]) as Pedido[];
}

export type Consulta = "login" | "travaConta" | "imovel" | "inquilino" | "travaImovel" | "sobreposicao" | "inserir" | "ativo" | "situacao" | "commit" | "reler" | "rollback";

/** As oito respostas possíveis neste caminho. */
export const finais = ["gravado", "sem-identidade", "dado-invalido", "imovel-nao-existe", "inquilino-nao-existe", "ja-terminou", "periodo-ocupado", "banco-recusou"] as const;
export type Final = (typeof finais)[number];

export interface Resultado {
  final: Final;
  /** Porta em que o pedido termina. "resposta" quando passou por todas. */
  para: Porta;
  status: number;
  /** O texto que a API devolve. `null` quando devolve o contrato. */
  detalhe: string | null;
  sql: { porta: Porta; consulta: Consulta }[];
  /** Rascunho não passa pela conferência de período. */
  puladas: Porta[];
}

export function resolver(p: Pedido): Resultado {
  const sql: Resultado["sql"] = [];
  const puladas: Porta[] = p.situacao === "active" ? [] : ["periodo"];
  const ouvir = (porta: Porta, ...consultas: Consulta[]) => consultas.forEach((consulta) => sql.push({ porta, consulta }));
  const parar = (final: Final, para: Porta, status: number, detalhe: string): Resultado => {
    if (sql.length > 0) ouvir(para, "rollback");
    return { final, para, status, detalhe, sql, puladas };
  };

  if (p.login !== "valido") return parar("sem-identidade", "login", 401, p.login === "sem" ? "Not authenticated" : "Token inválido");
  ouvir("login", "login");
  if (p.valor === "texto") return parar("dado-invalido", "dados", 422, "value: Input should be a valid decimal");
  ouvir("vez", "travaConta");
  ouvir("imovel", "imovel");
  if (p.imovel === "outra" || p.imovel === "lixeira") return parar("imovel-nao-existe", "imovel", 404, "not exist this property id");
  ouvir("inquilino", "inquilino");
  if (p.inquilino === "alheio") return parar("inquilino-nao-existe", "inquilino", 404, "not exist this client id");

  if (p.situacao === "active") {
    if (p.datas === "passadas") return parar("ja-terminou", "periodo", 400, "An active contract cannot have an end_date in the past");
    ouvir("periodo", "travaImovel", "sobreposicao");
    if (p.imovel === "alugado" && p.datas === "certas") return parar("periodo-ocupado", "periodo", 409, "Property already has an active contract in this period");
  }

  ouvir("banco", "inserir");
  if (p.datas === "trocadas" || p.valor === "negativo")
    return parar("banco-recusou", "banco", 400, "Invalid data: end_date must be greater than start_date and value must be greater than zero.");
  if (p.situacao === "active") ouvir("banco", "ativo", "situacao");
  ouvir("banco", "commit");
  ouvir("resposta", "reler");
  return { final: "gravado", para: "resposta", status: 201, detalhe: null, sql, puladas };
}

/** O que a porta fez com este pedido. */
export type Estado = "passou" | "parou" | "pulou" | "fechada";
export function estadoDa(porta: Porta, r: Resultado): Estado {
  const [aqui, fim] = [portas.indexOf(porta), portas.indexOf(r.para)];
  if (aqui > fim) return "fechada";
  if (aqui === fim) return r.final === "gravado" ? "passou" : "parou";
  return r.puladas.includes(porta) ? "pulou" : "passou";
}

const ids = {
  imovel: { livre: 12, alugado: 15, outra: 42, lixeira: 18 },
  inquilino: { meu: 3, alheio: 9 },
  valor: { certo: 1500, texto: "mil", negativo: -10 },
  datas: { certas: ["2027-02-01", "2028-01-31"], trocadas: ["2028-01-31", "2027-02-01"], passadas: ["2025-01-01", "2025-12-31"] },
} as const;

export const corpo = (p: Pedido) => ({
  property_id: ids.imovel[p.imovel],
  client_id: ids.inquilino[p.inquilino],
  value: ids.valor[p.valor],
  start_date: ids.datas[p.datas][0],
  end_date: ids.datas[p.datas][1],
  status: p.situacao,
  extra_data: {},
});

/** As consultas como o PostgreSQL recebe, com as listas de colunas encurtadas e os valores no lugar. */
export function sqlDe(consulta: Consulta, p: Pedido): string {
  const c = corpo(p);
  const uso = "landlord_id = 7 AND shelf IS NULL";
  return {
    login: "SELECT … FROM landlords WHERE id = 7",
    travaConta: "SELECT id FROM landlords WHERE id = 7 FOR UPDATE",
    imovel: `SELECT … FROM properties WHERE id = ${c.property_id} AND ${uso}`,
    inquilino: `SELECT … FROM clients WHERE id = ${c.client_id} AND ${uso}`,
    travaImovel: `SELECT id FROM properties WHERE id = ${c.property_id} AND ${uso} FOR UPDATE`,
    sobreposicao: `SELECT id FROM contracts WHERE ${uso} AND property_id = ${c.property_id} AND status = 'ACTIVE' AND start_date < '${c.end_date}' AND end_date > '${c.start_date}' LIMIT 1`,
    inserir: `INSERT INTO contracts (…) VALUES (…, ${c.value}, '${c.start_date}', '${c.end_date}', …)`,
    ativo: `SELECT id FROM contracts WHERE ${uso} AND property_id = ${c.property_id} AND status = 'ACTIVE' LIMIT 1`,
    situacao: `UPDATE properties SET status = 'RENTED' WHERE id = ${c.property_id}`,
    commit: "COMMIT",
    reler: "SELECT … FROM contracts WHERE id = 31",
    rollback: "ROLLBACK",
  }[consulta];
}

/** O pedido HTTP que a tela envia, como texto. */
export const httpDe = (p: Pedido) =>
  `POST /contract/register\n${p.login === "sem" ? "" : "Authorization: Bearer eyJhbGciOi…\n"}Content-Type: application/json\n\n${JSON.stringify(corpo(p), null, 2)}`;
