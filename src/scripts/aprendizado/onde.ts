/** Marca, no menu da aula, o conceito que está sendo lido. */
const links = [...document.querySelectorAll<HTMLAnchorElement>("[data-onde]")];
const artigos = [...new Set(links.map((l) => l.dataset.onde!))].map((id) => document.getElementById(id)!);

const marcar = (id?: string) => links.forEach((l) => {
  if (l.dataset.onde === id) l.setAttribute("aria-current", "location");
  else l.removeAttribute("aria-current");
});
// A faixa de leitura é uma linha a 30% da altura da tela: só um conceito cruza ela por vez.
const naLinha = new Set<Element>();
const vigia = new IntersectionObserver((mudancas) => {
  for (const m of mudancas) naLinha[m.isIntersecting ? "add" : "delete"](m.target);
  marcar(artigos.find((a) => naLinha.has(a))?.id);
}, { rootMargin: "-30% 0px -70% 0px" });
artigos.forEach((a) => vigia.observe(a));
