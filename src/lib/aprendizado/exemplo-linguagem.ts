/** A mesma tarefa em cada linguagem. O arquivo é escrito em português; o inglês troca só estas palavras. */
import type { Lang } from "../../i18n/aprendizado";

const PALAVRAS: Record<string, string> = {
  alugueis: "rents", aluguel: "rent", Aluguel: "Rent", devedores: "unpaid",
  nome: "name", Nome: "Name", valor: "amount", Valor: "Amount", pago: "paid", Pago: "Paid",
  deve: "owes", soma: "sum", quantos: "count", linha: "line",
};
const achar = new RegExp(`\\b(${Object.keys(PALAVRAS).join("|")})\\b`, "g");

export const exemploEm = (lang: Lang, codigo: string) => (lang === "pt" ? codigo : codigo.replace(achar, (p) => PALAVRAS[p]!));
export const saidaEm = (lang: Lang) => exemploEm(lang, "Bia deve 1200\nCaio deve 950\nTotal: 2150\n");
