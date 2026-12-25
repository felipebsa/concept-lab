/** Fotografa as cenas 3D das páginas dadas e grava public/cenas/<nome>.jpg. Precisa do Playwright instalado na máquina. */
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright");
const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 900, height: 900 }, reducedMotion: "reduce" });
for (const url of process.argv.slice(2)) {
  await pagina.goto(url);
  for (const figura of await pagina.locator("[data-cena]").all()) {
    const nome = await figura.getAttribute("data-cena");
    await figura.scrollIntoViewIfNeeded();
    // Com movimento reduzido a cena espera um toque e fica parada no estado inicial, que é o da imagem.
    await figura.locator(".cena3d-ligar").click();
    await figura.locator("canvas").waitFor();
    await pagina.waitForTimeout(1200);
    await figura.locator(".cena3d-palco").screenshot({ path: `public/cenas/${nome}.jpg`, type: "jpeg", quality: 82 });
    console.log(nome);
  }
}
await navegador.close();
