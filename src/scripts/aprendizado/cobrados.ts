/** Filtro por onde o conceito é cobrado, guardado em ?onde=. */
const pagina = document.querySelector<HTMLElement>("[data-cobrados]")!;
const form = pagina.querySelector("form");
if (form) {
  const itens = [...pagina.querySelectorAll<HTMLElement>(".banco-lista > li")];
  const radios = [...form.querySelectorAll<HTMLInputElement>("input")];
  const aplicar = () => {
    const onde = radios.find((r) => r.checked)!.value;
    let n = 0;
    for (const li of itens) {
      li.hidden = !!onde && !li.dataset.onde!.split(" ").includes(onde);
      if (!li.hidden) n++;
    }
    pagina.querySelector(".banco-contagem")!.textContent = n === 1 ? pagina.dataset.um! : pagina.dataset.varios!.replace("{n}", String(n));
    pagina.querySelector<HTMLElement>(".banco-vazio")!.hidden = n > 0;
  };
  const pedido = new URL(location.href).searchParams.get("onde");
  (radios.find((r) => r.value === pedido) ?? radios[0]!).checked = true;
  form.addEventListener("change", () => {
    const url = new URL(location.href);
    const onde = radios.find((r) => r.checked)!.value;
    onde ? url.searchParams.set("onde", onde) : url.searchParams.delete("onde");
    history.replaceState(history.state, "", url);
    aplicar();
  });
  form.hidden = false;
  aplicar();
}

export {};
