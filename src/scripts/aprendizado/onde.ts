/** Marca, no menu da aula, o conceito que está sendo lido. */
const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-onde]")];
const artigos = [...new Set(links.map((l) => l.dataset.onde!))].map((id) => document.getElementById(id)!);
const partes = artigos.map((a) => a.closest(".na-aula")!); // com o "Conceito 2 de 3" que vem antes do artigo

const marcar = (id?: string) => links.forEach((l) => {
  if (l.dataset.onde === id) l.setAttribute("aria-current", "location");
  else l.removeAttribute("aria-current");
});
// A faixa de leitura é uma linha a 30% da altura da tela: só um conceito cruza ela por vez.
const naLinha = new Set<Element>();
const vigia = new IntersectionObserver((mudancas) => {
  for (const m of mudancas) naLinha[m.isIntersecting ? "add" : "delete"](m.target);
  const linha = innerHeight * 0.3;
  const nela = partes.findIndex((p) => naLinha.has(p));
  // No vão entre dois conceitos, fica o anterior. Antes do primeiro e depois do último, nenhum.
  const seguinte = partes.findIndex((p) => p.getBoundingClientRect().top > linha);
  marcar(artigos[nela >= 0 ? nela : seguinte - 1]?.id);
}, { rootMargin: "-30% 0px -70% 0px" });
partes.forEach((p) => vigia.observe(p));
