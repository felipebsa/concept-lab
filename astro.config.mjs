// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Sem domínio no código: quem publica informa o endereço na variável URL (o Netlify já faz isso).
  site: process.env.URL,
  // Este repositório só tem a plataforma, então a raiz leva para ela.
  redirects: { "/": "/aprendizado" },
  integrations: [mdx()],
  // As cores do código vêm dos tokens (styles/aprendizado/estudo.css), nos dois temas.
  markdown: { shikiConfig: { theme: "css-variables" } },
  vite: { plugins: [tailwindcss()] },
});
