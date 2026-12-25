/** Tabela mais larga que a tela rola de lado: entra na ordem do teclado para as setas funcionarem. */
const olhar = new ResizeObserver((mudou) => {
  for (const { target } of mudou) {
    if (target.scrollWidth > target.clientWidth) target.setAttribute("tabindex", "0");
    else target.removeAttribute("tabindex");
  }
});
/** Quem monta texto depois de a página abrir chama de novo, com o pedaço novo. */
export const ligarTabelas = (raiz: ParentNode) => raiz.querySelectorAll<HTMLTableElement>(".prosa table, .rico table").forEach((t) => olhar.observe(t));
ligarTabelas(document);
