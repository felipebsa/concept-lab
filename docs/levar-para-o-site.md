# Levar a plataforma para o felipebsa-site

Só com o sim do Felipe. A plataforma mora em pastas com o nome dela, então a mudança é copiar:

1. `src/{components,scripts,styles,content}/aprendizado/`, `src/i18n/aprendizado.ts`, `src/layouts/Aprendizado.astro`, `src/lib/aprendizado/`.
2. `src/pages/aprendizado/` e `src/pages/en/aprendizado/`.
3. A parte de coleções de `src/content.config.ts`, junto das que o site já tem.
4. As dependências do `package.json` que o site ainda não tem, e `mdx()` no `astro.config.mjs`. O `build` precisa terminar com `pagefind --site dist`, que gera o índice da busca.
5. `tests/`, e o passo `npm test` no CI.

Não copiar: o redirecionamento de `/` (no site, `/` é a home) e os tokens e fontes, que já são de lá.

Depois, ligar o quadro "Estudo" da home (hoje sem clique) a `/aprendizado`.
