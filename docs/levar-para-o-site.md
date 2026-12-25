# Onde a plataforma mora

O endereço decidido é próprio, `radicis.felipebsa.com.br`, e por isso as páginas ficam na raiz: `/conceito/x` em português e `/en/conceito/x` em inglês. Publicar, só com o sim do Felipe.

## Se um dia ela for para dentro do felipebsa-site

Lá a raiz é a home, então a plataforma precisa voltar a ter um prefixo:

1. Copiar `src/{components,scripts,styles,content}/aprendizado/`, `src/i18n/aprendizado*.ts` e os outros textos de `src/i18n/`, `src/layouts/Aprendizado.astro` e `src/lib/aprendizado/`.
2. Pôr as páginas de `src/pages/` (menos o 404) numa pasta com o prefixo, e as de `src/pages/en/` na mesma pasta dentro de `en/`. Mudar `raiz` em `src/lib/aprendizado/rotas.ts`, os `glob` das páginas em `menu.ts` e `PaginaInicio.astro`, e os links escritos nos `.mdx`.
3. A parte de coleções de `src/content.config.ts`, junto das que o site já tem.
4. As dependências do `package.json` que o site ainda não tem, e `mdx()` no `astro.config.mjs`. O `build` precisa terminar com `pagefind --site dist`, que gera o índice da busca.
5. `tests/`, e o passo `npm test` no CI.

Não copiar os tokens e as fontes, que já são de lá.
