/** Liga o caminho da migração. A cena são as duas tabelas, redesenhadas depois de cada passo. */
import type { Lang } from "../../i18n/aprendizado";
import { fotoDe, migracaoCaminho, type Foto, type Pedido, type Porta } from "../../lib/aprendizado/caminhos/migracao.ts";
import { migracao } from "../../lib/aprendizado/caminhos/textos-migracao.ts";
import { ligarCaminho } from "./caminho.ts";
import { ligarExperimento } from "./experimento.ts";

const raiz = document.querySelector<HTMLElement>("[data-caminho]");
if (raiz) {
  const t = migracao[raiz.dataset.lang as Lang];
  const c = t.cena;
  const cena = raiz.querySelector<HTMLElement>("[data-banco]")!;
  const um = <T extends HTMLElement>(s: string) => cena.querySelector<T>(s)!;
  const linhas = [...um("[data-linhas]").children] as HTMLTableRowElement[];

  function desenhar(foto: Foto, p: Pedido, estado: string) {
    um("[data-banco-estado]").textContent = estado;
    cena.dataset.coluna = foto.coluna;
    um("[data-regra]").textContent = c.regra[foto.coluna];
    um("[data-sem-tabela]").hidden = foto.tabela;
    um("[data-sem-linhas]").hidden = p.banco === "cheio";
    um("[data-quadro]").dataset.quadro = foto.tabela ? "aberto" : "fechado";
    cena.querySelectorAll<HTMLElement>("[data-conta]").forEach((d) => {
      d.hidden = p.banco === "vazio";
      d.classList.toggle("tem", foto.contas.includes(Number(d.dataset.conta)));
    });
    linhas.forEach((tr, i) => {
      const linha = foto.linhas[i];
      tr.hidden = !linha;
      const td = tr.cells[3]!;
      td.dataset.valor = foto.coluna === "nao-existe" || !linha ? "" : linha.aponta ? "cheio" : "nulo";
      td.textContent = foto.coluna === "nao-existe" || !linha ? "" : linha.aponta ? c.situacoes[linha.aponta] : "NULL";
    });
  }

  ligarCaminho(raiz, migracaoCaminho, t, {
    passo: 520,
    comecar: (p) => {
      cena.dataset.fim = "";
      desenhar(fotoDe("comando", p), p, c.andando);
    },
    passar: (porta, p, r) => {
      if (porta !== r.para) return desenhar(fotoDe(porta as Porta, p), p, c.andando);
      cena.dataset.fim = r.ok ? "feita" : "desfeita";
      desenhar(fotoDe(r.ok ? "versao" : "comando", p), p, r.ok ? c.feita : c.desfeita);
    },
  });
  ligarExperimento(raiz.querySelector<HTMLElement>("[data-experimento]")!, t.experimento);
}
