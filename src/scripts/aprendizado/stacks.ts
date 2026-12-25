/** Painel de stacks: acende o caminho de uma carreira e abre a ficha quando o endereço traz #ferramenta. */
const painel = document.querySelector<HTMLElement>("[data-stacks]")!;
const mapa = JSON.parse(painel.dataset.stacks!) as Record<string, [itens: string[], ou: string[]][]>;
const escolha = painel.querySelector<HTMLElement>(".stacks-escolha")!;
const botoes = [...escolha.querySelectorAll<HTMLButtonElement>("[data-carreira]")];
const pecas = [...painel.querySelectorAll<HTMLElement>("[data-peca]")];
const caminhos = [...painel.querySelectorAll<HTMLElement>("[data-caminho]")];

function acender(carreira: string) {
  const passos = mapa[carreira];
  painel.toggleAttribute("data-aceso", Boolean(passos));
  for (const b of botoes) b.setAttribute("aria-pressed", String(b.dataset.carreira === (passos ? carreira : "")));
  for (const c of caminhos) c.hidden = c.dataset.caminho !== carreira;
  for (const p of pecas) {
    const passo = passos?.findIndex(([itens]) => itens.includes(p.dataset.peca!)) ?? -1;
    const troca = passos?.some(([, ou]) => ou.includes(p.dataset.peca!)) ?? false;
    p.dataset.papel = passo >= 0 ? "passo" : troca ? "troca" : "";
    if (passo >= 0) p.dataset.passo = String(passo + 1);
    else delete p.dataset.passo;
  }
}

// Com JavaScript, os caminhos saem do fim da página e aparecem junto da escolha.
escolha.after(painel.querySelector(".stacks-caminhos")!);
escolha.hidden = false;
escolha.addEventListener("click", (e) => {
  const botao = (e.target as Element).closest<HTMLButtonElement>("[data-carreira]");
  if (!botao) return;
  const carreira = botao.dataset.carreira!;
  acender(carreira);
  const url = new URL(location.href);
  if (carreira) url.searchParams.set("caminho", carreira);
  else url.searchParams.delete("caminho");
  url.hash = "";
  history.replaceState(null, "", url);
});
acender(new URLSearchParams(location.search).get("caminho") ?? "");

function abrirFicha() {
  const id = location.hash.slice(1);
  if (id) document.getElementById(`ficha-${id}`)?.showPopover?.();
}
addEventListener("hashchange", abrirFicha);
abrirFicha();
