// @ts-check
import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Sem domínio no código: quem publica informa o endereço na variável URL (o Netlify já faz isso).
  site: process.env.URL,
  // Este repositório só tem a plataforma, então a raiz leva para ela.
  redirects: { "/": "/aprendizado" },
  vite: { plugins: [tailwindcss()] },
});
