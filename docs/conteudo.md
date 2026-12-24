# Como o conteúdo é organizado

O conceito é a unidade. A aula é uma sequência de conceitos, e um conceito nunca é escrito duas vezes.

```
src/content/aprendizado/
  trilhas/<trilha>.yaml          ordem, nome, resumo, aulas, bloco en
  aulas/<trilha>/<aula>.yaml     titulo, resumo, conceitos, video?, bloco en
  conceitos/<id>/dados.yaml      pergunta, resposta, quiz, fontes...
  conceitos/<id>/pt.mdx          texto em português
  conceitos/<id>/en.mdx          texto em inglês
```

O formato exato está em `src/lib/aprendizado/schema.ts`. Copie o conceito `injecao-de-dependencia` como ponto de partida.

## Cuidados

- O `id` é igual ao nome da pasta e não muda depois de publicado.
- Em `{ pt: ..., en: ... }` numa linha só, ponha aspas nos textos: uma vírgula solta quebra o YAML.
- Se um `.mdx` tiver `import`, deixe uma linha em branco depois dele.
- Nos textos, use `##` para as seções. A página ajusta o nível do título.
- Prerequisito ou relacionado que ainda não existe dá aviso. Com `APRENDIZADO_ESTRITO=1` vira erro.

## Busca

`npm run build` gera o índice (Pagefind) depois das páginas, um por idioma. Em `npm run dev` a busca avisa que não carregou: para testar, use `npm run build` e `npm run preview`.

Entram no índice as páginas de conceito (sem quiz, fontes e avisos) e o resumo de cada aula. Se alguém procuraria o conceito por uma sigla ou outro nome (`DIP`, `N+1`), ponha em `apelidos` no `dados.yaml`, em cada idioma: `apelidos: { pt: ["DI", "dependency injection"], en: ["DI"] }`.
