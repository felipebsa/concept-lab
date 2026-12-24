# Como criar um algoritmo animado

Copie a busca binária. Cada algoritmo calcula todos os passos de uma vez, e a tela só mostra um deles. Por isso voltar, pular e mudar a velocidade já funcionam sem código novo.

| Arquivo | O que é | Muda por algoritmo? |
| --- | --- | --- |
| `src/lib/aprendizado/algoritmos/motor.ts` | Tipos (`Passo`, `Peca`) e o tocador | Não |
| `src/lib/aprendizado/algoritmos/textos.ts` | Textos fixos da tela | Não |
| `src/components/aprendizado/algoritmos/Palco.astro` | Casos, controles, pergunta, código e valores | Não |
| `src/scripts/aprendizado/algoritmos/palco.ts` | Liga tudo na tela | Não |
| `src/lib/aprendizado/algoritmos/<id>.ts` | Passos, cenários, código, desenho e leitura da entrada | Sim |
| `src/scripts/aprendizado/algoritmos/<id>.ts` | Deixa o desenho igual a um passo | Sim |
| `src/components/aprendizado/algoritmos/<Nome>.astro` | Campos do formulário | Sim |
| `src/content/aprendizado/algoritmos/<id>/` | `dados.yaml`, `pt.mdx`, `en.mdx` | Sim |
| `tests/algoritmos-<id>.test.ts` | Testes | Sim |

Depois, registre o componente em `PaginaAlgoritmo.astro`, o desenho parado em `Capa.astro` e o CSS em `algoritmos.css`.

## Regras

- **Os passos conferem com o Python.** `linhas` lista as linhas do código que o passo executou, na ordem. O teste usa `tests/apoio-python.ts`, que roda o código da tela no Python e compara linha por linha. Não publique um algoritmo sem esse teste.
- **`pergunta` fica no passo que ela esconde.** Faça só antes do que vale prever, com respostas que dá para deduzir do desenho.
- **O texto do passo diz o porquê**, não repete a linha do código.
- **Mostre pelo menos um jeito de quebrar.** Um cenário com o erro mais comum ensina mais que outro caso que dá certo. Termine com `fim: "falhou"` e explique.
- **Seja honesto na comparação.** Se o jeito simples ganharia com aquela entrada, diga.
- **O desenho recebe só números e textos fixos.** O que a pessoa digita nunca entra direto no HTML.
- As cores e o vidro seguem `docs/direcao-visual.md`. Durante a pergunta, `esperando` vem `true`: ponha o vidro no lugar onde o próximo estado vai aparecer.
- Limite a entrada ao que cabe em 375px.
