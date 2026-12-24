/** Tabela mais larga que a tela rola de lado: entra na ordem do teclado para as setas funcionarem. */
const tabelas = document.querySelectorAll<HTMLTableElement>(".prosa table, .rico table");
if (tabelas.length) {
  const olhar = new ResizeObserver((mudou) => {
    for (const { target } of mudou) {
      if (target.scrollWidth > target.clientWidth) target.setAttribute("tabindex", "0");
      else target.removeAttribute("tabindex");
    }
  });
  tabelas.forEach((t) => olhar.observe(t));
}
