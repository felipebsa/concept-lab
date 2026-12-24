/**
 * O caminho do login no Nidaris: entrar e, com o token recebido, abrir os próprios dados.
 * As regras repetem backend/app/routes/landlord.py, core/login_limit.py e core/security.py. O teste compara as
 * 48 combinações com o que o Nidaris respondeu rodando de verdade (tests/dados/nidaris-login.json).
 */
import { combinar, type Caminho, type Resultado } from "./tipos.ts";

export const portas = ["tela", "limite", "conta", "senha", "token", "assinatura", "marca", "resposta"] as const;
export type Porta = (typeof portas)[number];
export const opcoes = {
  email: ["certo", "maiusculas", "sem-conta"],
  senha: ["certa", "errada"],
  tentativa: ["primeira", "onze"],
  depois: ["logo", "vencido", "trocada", "alterado"],
} as const;
export type Pedido = { [K in keyof typeof opcoes]: (typeof opcoes)[K][number] };
export const combinacoes = () => combinar<Pedido>(opcoes);

export type Consulta = "buscarConta" | "lerConta";
export type Final = "entrou" | "sem-conta" | "senha-errada" | "limite" | "vencido" | "alterado" | "trocada";
export const finais: Record<Final, string> = { entrou: "200", "sem-conta": "401", "senha-errada": "401", limite: "429", vencido: "401", alterado: "401", trocada: "401" };

const buscar = { porta: "conta", consulta: "buscarConta" } as const;
const ler = { porta: "marca", consulta: "lerConta" } as const;

export function resolver(p: Pedido): Resultado<Porta, Consulta, Final> {
  const parar = (final: Final, para: Porta, detalhe: string, sql: Resultado<Porta, Consulta>["sql"]) => ({ final, ok: false, para, detalhe, sql, puladas: [] });
  if (p.tentativa === "onze") return parar("limite", "limite", "Too many login attempts", []);
  if (p.email === "sem-conta") return parar("sem-conta", "senha", "Invalid credentials", [buscar]);
  if (p.senha === "errada") return parar("senha-errada", "senha", "Invalid credentials", [buscar]);
  if (p.depois === "vencido" || p.depois === "alterado") return parar(p.depois, "assinatura", "Token inválido", [buscar]);
  if (p.depois === "trocada") return parar("trocada", "marca", "Token inválido", [buscar, ler]);
  return { final: "entrou", ok: true, para: "resposta", detalhe: null, sql: [buscar, ler], puladas: [] };
}

export const emails: Record<Pedido["email"], string> = { certo: "ana@exemplo.com", maiusculas: " ANA@Exemplo.com ", "sem-conta": "ninguem@exemplo.com" };

export const loginCaminho: Caminho<Pedido, Porta, Consulta, Final> = {
  portas,
  opcoes,
  finais,
  resolver,
  sqlDe: (consulta, p) => (consulta === "buscarConta" ? `SELECT … FROM landlords WHERE email = '${emails[p.email].trim().toLowerCase()}' LIMIT 1` : "SELECT … FROM landlords WHERE id = 7"),
  pedidoDe: (p) => `POST /auth/login\nContent-Type: application/x-www-form-urlencoded\n\n${new URLSearchParams({ username: emails[p.email], password: p.senha === "certa" ? "a-senha-dela" : "outra-senha" })}\n\nGET /auth/me\nAuthorization: Bearer eyJhbGciOi…`,
  respostaDe: (_, r) => JSON.stringify(r.detalhe === null ? { id: 7, name: "Ana", email: "ana@exemplo.com", preferences: null, created_at: "2026-12-24T04:26:33" } : { detail: r.detalhe }),
};

/** O que vai dentro do token deste exemplo. `pwd` é a marca da senha, não a senha. */
export const cabecalho = { alg: "HS256", typ: "JWT" };
export const conteudoToken = { sub: "7", use: "access", pwd: "5460735d65dc3aa8", exp: 1798128000 };

/** Milissegundos medidos no Nidaris em 24/12/2026, mediana de 25 logins com senha errada em cada caso. */
export const tempos = { com: { semConta: 232, comConta: 233 }, sem: { semConta: 10, comConta: 234 } };
