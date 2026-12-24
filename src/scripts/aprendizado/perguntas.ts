/** Filtros do banco. Ficam no endereço, então voltar e compartilhar o link funcionam. */
import { progresso } from "./progresso";
import { ligarBotoesDeLista } from "./lista";

const banco = document.querySelector<HTMLElement>("[data-banco]")!;
const form = banco.querySelector<HTMLFormElement>(".banco-filtros");
if (form) {
  const itens = [...banco.querySelectorAll<HTMLElement>(".banco-lista > li")];
  const contagem = banco.querySelector<HTMLElement>(".banco-contagem")!;
  const vazio = banco.querySelector<HTMLElement>(".banco-vazio")!;
  const marca = form.querySelector<HTMLInputElement>("input[name=lista]")!;
  const selects = [...form.querySelectorAll("select")];

  const aplicar = () => {
    const lista = progresso.lista();
    let visiveis = 0;
    for (const li of itens) {
      const passa =
        selects.every((s) => !s.value || (s.name === "sistema" ? li.dataset.sistema === s.value : li.dataset[s.name]!.split(" ").includes(s.value))) &&
        (!marca.checked || lista.includes(li.dataset.id!));
      li.hidden = !passa;
      if (passa) visiveis++;
    }
    form.querySelector("[data-total-lista]")!.textContent = String(itens.filter((li) => lista.includes(li.dataset.id!)).length);
    contagem.textContent = visiveis === 1 ? banco.dataset.um! : banco.dataset.varias!.replace("{n}", String(visiveis));
    vazio.hidden = visiveis > 0;
    const listaVazia = marca.checked && !itens.some((li) => lista.includes(li.dataset.id!));
    vazio.querySelector("p")!.textContent = listaVazia ? banco.dataset.vazioLista! : banco.dataset.vazioFiltro!;
  };

  const guardar = () => {
    const url = new URL(location.href);
    for (const s of selects) s.value ? url.searchParams.set(s.name, s.value) : url.searchParams.delete(s.name);
    marca.checked ? url.searchParams.set("lista", "1") : url.searchParams.delete("lista");
    history.replaceState(history.state, "", url);
  };

  const parametros = new URL(location.href).searchParams;
  for (const s of selects) {
    s.value = parametros.get(s.name) ?? "";
    if (s.selectedIndex < 0) s.value = ""; // valor que não existe mais
  }
  marca.checked = parametros.get("lista") === "1";

  form.addEventListener("change", () => {
    guardar();
    aplicar();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  banco.querySelector("[data-limpar]")!.addEventListener("click", () => {
    form.reset();
    guardar();
    aplicar();
    selects[0]?.focus();
  });
  form.hidden = false;
  // Tirar da lista com o filtro ligado não esconde o item na hora: daria a impressão de que ele sumiu do banco.
  ligarBotoesDeLista(() => {
    form.querySelector("[data-total-lista]")!.textContent = String(itens.filter((li) => progresso.lista().includes(li.dataset.id!)).length);
  });
  aplicar();
}
