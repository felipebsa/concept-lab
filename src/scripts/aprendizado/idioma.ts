/** O botão PT/EN é um link comum. Aqui só se acrescenta a seção em que a pessoa está. */
document.querySelectorAll<HTMLAnchorElement>("[data-troca-idioma]").forEach((link) => {
  link.addEventListener("click", () => {
    link.hash = location.hash;
  });
});
