/**
 * O caminho de "listar serviços" no Nidaris, porta por porta, como função pura.
 * As regras repetem backend/app/routes/service.py e core/pagination.py. O teste compara as 216 combinações
 * com o que o Nidaris respondeu rodando com estes mesmos 60 serviços (tests/dados/nidaris-servicos.json).
 */
import { combinar, type Caminho, type Resultado } from "./tipos.ts";

export const portas = ["tela", "login", "filtros", "dono", "recorte", "conta", "ordem", "pagina", "resposta"] as const;
export type Porta = (typeof portas)[number];
export const opcoes = {
  situacao: ["todas", "pending", "completed", "atrasados"],
  imovel: ["todos", "meu", "outro"],
  arquivados: ["sem", "com"],
  limite: ["24", "10", "1000"],
  pagina: ["1", "2", "5"],
} as const;
export type Pedido = { [K in keyof typeof opcoes]: (typeof opcoes)[K][number] };
export const combinacoes = () => combinar<Pedido>(opcoes);

export interface Servico { id: number; dono: 7 | 8; imovel: 12 | 15 | 42 | null; situacao: "pending" | "in_progress" | "completed" | "cancelled"; lugar: "uso" | "arquivo" | "lixeira"; criado: number }
const situacoes = ["pending", "completed", "in_progress", "pending", "completed", "cancelled", "pending"] as const;
/** Os 60 serviços do exemplo. `criado` é um horário: grupos de quatro nasceram no mesmo instante. */
export const servicos: Servico[] = Array.from({ length: 60 }, (_, i) => {
  const alheio = i % 6 === 5;
  return {
    id: i + 1,
    dono: alheio ? 8 : 7,
    imovel: alheio ? 42 : ([12, 15, null] as const)[i % 3]!,
    situacao: situacoes[i % 7]!,
    lugar: [8, 27, 46].includes(i) ? "lixeira" : [3, 14, 21, 32, 44].includes(i) ? "arquivo" : "uso",
    criado: Math.floor(((i * 7) % 60) / 4),
  };
});

export type Consulta = "login" | "contar" | "buscar";
export type Final = "cheia" | "ultima" | "alem" | "nenhum" | "situacao-invalida" | "limite-alto";
export const finais: Record<Final, string> = { cheia: "200", ultima: "200", alem: "200", nenhum: "200", "situacao-invalida": "422", "limite-alto": "422" };

const numeroImovel = { todos: null, meu: 12, outro: 42 } as const;
const doDono = (s: Servico, p: Pedido) => s.dono === 7 && (s.lugar === "uso" || (s.lugar === "arquivo" && p.arquivados === "com"));
const noRecorte = (s: Servico, p: Pedido) => (p.situacao === "todas" || s.situacao === p.situacao) && (p.imovel === "todos" || s.imovel === numeroImovel[p.imovel]);

/** Quem continua na lista depois de cada porta, na ordem em que o banco devolve. */
export function restam(porta: Porta, p: Pedido): Servico[] {
  const i = portas.indexOf(porta);
  let lista = servicos;
  if (i >= portas.indexOf("dono")) lista = lista.filter((s) => doDono(s, p));
  if (i >= portas.indexOf("recorte")) lista = lista.filter((s) => noRecorte(s, p));
  if (i >= portas.indexOf("ordem")) lista = [...lista].sort((a, b) => a.criado - b.criado || a.id - b.id);
  if (i >= portas.indexOf("pagina")) lista = lista.slice((+p.pagina - 1) * +p.limite, +p.pagina * +p.limite);
  return lista;
}

export interface Pagina { ids: number[]; page_atual: number; page_max: number; total: number }
export function paginaDe(p: Pedido): Pagina {
  const total = restam("recorte", p).length;
  return { ids: restam("pagina", p).map((s) => s.id), page_atual: +p.pagina, page_max: Math.max(1, Math.ceil(total / +p.limite)), total };
}

export function resolver(p: Pedido): Resultado<Porta, Consulta, Final> {
  const login = { porta: "login" as const, consulta: "login" as const };
  const recusar = (final: Final, detalhe: string) => ({ final, ok: false, para: "filtros" as const, detalhe, sql: [login], puladas: [] });
  // O FastAPI resolve a paginação antes dos filtros: com os dois errados, o limite aparece primeiro.
  if (p.limite === "1000") return recusar("limite-alto", "limit: Input should be less than or equal to 100");
  if (p.situacao === "atrasados") return recusar("situacao-invalida", "status: Input should be 'pending', 'in_progress', 'completed' or 'cancelled'");
  const { ids, page_atual, page_max, total } = paginaDe(p);
  const final: Final = total === 0 ? "nenhum" : ids.length === 0 ? "alem" : page_atual === page_max ? "ultima" : "cheia";
  return { final, ok: true, para: "resposta", detalhe: null, sql: [login, { porta: "conta", consulta: "contar" }, { porta: "pagina", consulta: "buscar" }], puladas: p.situacao === "todas" && p.imovel === "todos" ? ["recorte"] : [] };
}

export function enderecoDe(p: Pedido): string {
  const q = [p.situacao !== "todas" && `status=${p.situacao === "atrasados" ? "late" : p.situacao}`, p.imovel !== "todos" && `property_id=${numeroImovel[p.imovel]}`, p.arquivados === "com" && "include_archived=true", `limit=${p.limite}`, `page=${p.pagina}`];
  return `/service/get/all?${q.filter(Boolean).join("&")}`;
}

function sqlDe(consulta: Consulta, p: Pedido): string {
  const onde = ["landlord_id = 7", p.arquivados === "com" ? "(shelf IS NULL OR shelf = 'ARCHIVE')" : "shelf IS NULL", p.situacao !== "todas" && `status = '${p.situacao.toUpperCase()}'`, p.imovel !== "todos" && `property_id = ${numeroImovel[p.imovel]}`].filter(Boolean).join(" AND ");
  return {
    login: "SELECT … FROM landlords WHERE id = 7",
    contar: `SELECT count(*) FROM (SELECT … FROM services WHERE ${onde})`,
    buscar: `SELECT … FROM services WHERE ${onde} ORDER BY created_at, id LIMIT ${p.limite} OFFSET ${(+p.pagina - 1) * +p.limite}`,
  }[consulta];
}

export const servicosCaminho: Caminho<Pedido, Porta, Consulta, Final> = {
  portas,
  opcoes,
  finais,
  resolver,
  sqlDe,
  pedidoDe: (p) => `GET ${enderecoDe(p)}\nAuthorization: Bearer eyJhbGciOi…`,
  respostaDe: (p, r) => {
    if (r.detalhe !== null) return JSON.stringify({ detail: r.detalhe });
    const { ids, ...resto } = paginaDe(p);
    const itens = ids.slice(0, 3).map((id) => `{"id":${id},…}`).join(",") + (ids.length > 3 ? ",…" : "");
    return `{"items":[${itens}],${JSON.stringify(resto).slice(1)}`;
  },
};
