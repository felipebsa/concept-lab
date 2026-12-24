/** Botão de tema claro/escuro. O tema inicial é aplicado antes no <head> (layouts/Aprendizado.astro). */
const raiz = document.documentElement;
const botao = document.getElementById("tema-botao");

function mostrarIcone() {
  if (!botao) return;
  const escuro = raiz.getAttribute("data-theme") === "dark";
  botao.querySelector(".icone-sol")?.classList.toggle("hidden", !escuro);
  botao.querySelector(".icone-lua")?.classList.toggle("hidden", escuro);
  // Os dois textos vêm prontos no botão (data-rotulo-*), no idioma da página.
  botao.setAttribute("aria-label", (escuro ? botao.dataset.rotuloClaro : botao.dataset.rotuloEscuro) ?? "");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", escuro ? "#232a14" : "#f2eee3");}

if (botao) {
  mostrarIcone();
  botao.addEventListener("click", () => {
    const novo = raiz.getAttribute("data-theme") === "dark" ? "light" : "dark";
    raiz.setAttribute("data-theme", novo);
    try {
      localStorage.setItem("tema", novo);
    } catch {
      // navegador bloqueou o localStorage: o tema só não fica guardado
    }
    mostrarIcone();
  });
}
