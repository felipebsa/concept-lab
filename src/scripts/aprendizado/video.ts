/** Troca o botão pelo player só quando a pessoa toca. */
document.querySelectorAll<HTMLElement>(".video[data-player]").forEach((figura) => {
  const botao = figura.querySelector("button")!;
  botao.hidden = false;
  botao.addEventListener("click", () => {
    const player = document.createElement("iframe");
    player.src = figura.dataset.player!;
    player.title = figura.querySelector("figcaption a")!.textContent!;
    player.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
    player.allowFullscreen = true;
    // O YouTube recusa o player sem saber de que site ele vem.
    player.referrerPolicy = "strict-origin-when-cross-origin";
    botao.replaceWith(player);
    player.focus();
  });
});
