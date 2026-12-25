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

Vídeo: em `video` (aula) ou `videos` (conceito), com `titulo`, `canal`, `url`, `inicio` em segundos (opcional) e `proprio: true` para os do Felipe. Sem o campo, nada aparece. O player do YouTube só carrega ao tocar.

O formato exato está em `src/lib/aprendizado/schema.ts`. Copie o conceito `injecao-de-dependencia` como ponto de partida.

## Cuidados

- O `id` é igual ao nome da pasta e não muda depois de publicado.
- Em `{ pt: ..., en: ... }` numa linha só, ponha aspas nos textos: uma vírgula solta quebra o YAML.
- Se um `.mdx` tiver `import`, deixe uma linha em branco depois dele.
- Nos textos, use `##` para as seções. A página ajusta o nível do título.
- `prerequisitos` e `relacionados` viram as listas do fim da página, nos dois sentidos: basta escrever num dos conceitos. `conceitos`, numa pergunta, num trade-off ou num algoritmo, faz ele aparecer em "Pratique" naquele conceito. O próximo passo sai sozinho da ordem das aulas.
- Prerequisito ou relacionado que ainda não existe dá aviso. Com `APRENDIZADO_ESTRITO=1` vira erro.

## Exemplos que rodam

`npm test` executa os exemplos Python e JavaScript das aulas. Em cada `.mdx`, os blocos ` ```python roda ` são somados na ordem e executados, e o que eles imprimem precisa ser igual aos blocos ` ```text saida `, também somados. Um bloco ` ```text ` logo depois de um ` ```python ` aparece colado nele, com o título "Saída". Use só a biblioteca padrão, sem rede. Um bloco ` ```python ` comum não é executado: deixe assim o trecho de repositório e o código errado de propósito. O JavaScript segue a mesma regra com ` ```js roda `: mas cada bloco roda sozinho, no Node como módulo (modo estrito, sem DOM e sem rede), e as saídas são somadas. Cada `.mdx` usa uma linguagem só.

Em SQL é igual: os blocos ` ```sql roda ` de um `.mdx` dividem um banco vazio (PGlite, o mesmo PostgreSQL da tela) e rodam na ordem. O `text saida` traz as tabelas e os erros como o teste escreve (`tests/apoio-sql.ts`): `NULL` por extenso e `(2 linhas)` no fim (`(2 rows)` no `en.mdx`). Um comando que dá erro cancela o bloco inteiro, então deixe o erro num bloco só dele.

## Peças para os textos

| Peça | Para quê |
| --- | --- |
| `<Palpite pergunta="...">resposta</Palpite>` | A pessoa escreve antes de ver. A saída do exemplo costuma ficar dentro |
| `<ExpliqueVoce conceito="id" lang="pt" pergunta="..." />` | Fecha todo conceito: explicar e copiar o pedido para a IA |
| `<Ordem lang="pt" caso="..." />` | Montar a ordem dos acontecimentos. Os casos ficam em `Ordem.astro` |
| `<Setas lang="pt" arranjos="todos" />` | Só da aula de dependência: quais arquivos cada mudança alcança |

## Busca

`npm run build` gera o índice (Pagefind) depois das páginas, um por idioma. Em `npm run dev` a busca avisa que não carregou: para testar, use `npm run build` e `npm run preview`.

Entram no índice as páginas de conceito (sem quiz, fontes e avisos) e o resumo de cada aula. Se alguém procuraria o conceito por uma sigla ou outro nome (`DIP`, `N+1`), ponha em `apelidos` no `dados.yaml`, em cada idioma: `apelidos: { pt: ["DI", "dependency injection"], en: ["DI"] }`.

## Banco de perguntas

Um arquivo por pergunta ou sequência em `src/content/aprendizado/perguntas/<id>.yaml`. O `id` é igual ao nome do arquivo e não muda depois de publicado (a lista e as respostas da pessoa usam ele).

```yaml
id: contratos-simultaneos
tema: backend          # uma trilha de FILA.md ou comportamental
nivel: 2               # 1, 2 ou 3
tipo: trade-off        # conceito, codigo, sql, system-design, trade-off, comportamental
carreiras: [backend]   # backend, frontend, fullstack, ia, dados, devops
conceitos: []          # ids de conceitos ligados, do principal ao que só aparece
codigo: []             # igual ao dos conceitos
titulo: { pt: "...", en: "..." }     # opcional; sem ele, vale a primeira pergunta
abertura: { pt: "...", en: "..." }   # opcional, Markdown: a situação antes da primeira pergunta
sistema: Nidaris                     # opcional, vira filtro
passos:                # cada passo aprofunda o anterior; pergunta simples tem um só
  - id: por-que-travar  # não muda depois de publicado: guarda a resposta da pessoa
    pergunta: { pt: "...", en: "..." }
    trecho: { linguagem: python, codigo: "...", legenda: { pt: "...", en: "..." } }   # opcional, antes de responder
    prova: { comando: { pt: "...", en: "..." }, saida: "...", legenda: { pt: "...", en: "..." } }   # opcional, depois; saída real
    simulacao: duas-transacoes   # opcional, aparece com a resposta
    boa_resposta:      # 2 ou mais pontos que a pessoa confere na resposta dela
      - { pt: "...", en: "..." }
      - { pt: "...", en: "..." }
    comentada:
      pt: |
        Markdown: parágrafos, listas, **negrito**, links, tabelas,
        `código` e blocos ``` com realce.
      en: |
        ...
    erro_comum: { pt: "...", en: "..." }
fontes: [{ titulo: "...", url: "https://...", acessado: 2026-12-24 }]
revisao: { escrito_por: ia, revisado_por_ia: false, revisado_por_felipe: false }
```

Não diga que uma empresa fez a pergunta sem fonte que mostre isso.

## Entrevistas e carreiras

Um arquivo por etapa, dica e empresa em `content/aprendizado/entrevistas/`, e um por carreira em `content/aprendizado/carreiras/`. O formato está em `src/lib/aprendizado/schema-carreira.ts`. Ficha de empresa só com página da própria empresa, aberta e datada. Porcentagem só com a fonte na mesma tela.

## Código que roda na tela

Num `.mdx` de conceito:

```mdx
<Bancada lang="pt" linguagem="sql" preparo={`create table t (n int); insert into t values (1), (2);`} codigo={`select sum(n) from t;`} />
```

`preparo` roda antes, num banco vazio, a cada execução. `linguagem` é `sql` (PostgreSQL de verdade, PGlite) ou `python` (Pyodide, só a biblioteca padrão, sem `input()` nem threads; use `await` direto no lugar de `asyncio.run()`, que falha em navegadores sem troca de pilha do WebAssembly). Rode o exemplo antes de publicar.

## Trade-offs

Uma escolha real por pasta, em `src/content/aprendizado/trade-offs/<id>/`: `dados.yaml`, `pt.mdx` e `en.mdx`. Copie `astro-ou-react`.

- `resposta` é a regra de bolso, até 280 caracteres. Ela diz quando, nunca "X é melhor".
- Cada opção tem `ganha`, `paga` e `escolha` (completa a frase "Escolha quando..."). Opção sem preço está mal descrita.
- Três situações ou mais. Em cada uma, um veredito para toda opção: `melhor`, `serve` ou `evite`. Pode haver mais de uma `melhor`. `muda` traz a mudança que vira a decisão.
- A opção mais simples precisa ganhar em pelo menos uma situação.
- `fala` é a defesa em voz alta, de um minuto. `pedido` dá as restrições à IA e cobra o preço de cada opção; o que a pessoa troca fica entre colchetes.
- O texto traz medida ou execução própria quando fala de peso, velocidade, erro ou concorrência. Opinião é marcada como leitura nossa.
- `<DuasTransacoes lang="pt" />` mostra duas requisições no mesmo instante, com quatro proteções.

## Revisão

`/aprendizado/revisar` usa as perguntas do `quiz` dos conceitos; não há nada extra a escrever. Cada pergunta é reconhecida pelo enunciado em português: mudar a ordem não perde o histórico, mudar o texto faz ela contar como nova.


## Projetos guiados

Um projeto é a pasta `src/content/aprendizado/projetos/<id>/` com `dados.yaml`, `pt.mdx` e `en.mdx`. Cada `##` do texto é uma etapa e entra no índice ao lado. O código aparece inteiro, depois de uma linha com o nome do arquivo, e precisa ter sido executado no dia de `verificado_em`: quem segue só o texto tem de chegar ao mesmo resultado. O CI não roda esses blocos, então a revisão reconstrói o projeto à mão.

## Terminal simulado

Um arquivo por sequência em `src/content/aprendizado/terminais/<id>.yaml` e, no `.mdx`, `<Terminal lang="pt" id="<id>" />`. A `saida` vem de uma execução real: rode os comandos numa pasta temporária, cole o que saiu e anote em `gravado` a data, o ambiente e qualquer troca feita (como o caminho da pasta). Em cada passo, `pede` diz o objetivo sem dar o comando, e `aceita` lista outros comandos com a mesma saída.

## Sistemas reais

Um sistema por pasta, em `src/content/aprendizado/sistemas/<id>/`: `dados.yaml`, `pt.mdx` e `en.mdx`. Copie `procrastinate`.

- Leia o código em um `commit` fixo. `caminho` e `linhas` viram links para ele. O que não está no código é marcado como conclusão ou opinião nossa.
- `simulacao` é o desenho que anda. `lugares` são as caixas e `pecas` é o que se move. Cada quadro cita só os lugares que mudaram. `"t1!agora"` põe a peça em destaque; os outros estados são `espera`, `feito` e `erro`. Se a mesma peça aparece em dois lugares, a cópia leva número: `"t1#2"`.
- Mostre pelo menos um jeito em que dá errado, com `falhou: true` quando o final é ruim. `pergunta` vai no quadro anterior ao que ela esconde.
- `decisoes`: toda decisão tem `paga`. Se não achou o preço, ainda não terminou de ler.
- Afirmação sobre concorrência, velocidade ou erro vem de um programa em `experimentos/`, com a saída real na página.
- Sistemas do Felipe: nunca cite falha aberta nem dado de cliente.
- As sequências do banco de perguntas com `sistema` igual ao `nome` aparecem sozinhas no fim da página.

## Terminal simulado

Um arquivo por sequência em `src/content/aprendizado/terminais/<id>.yaml` e, no `.mdx`, `<Terminal lang="pt" id="<id>" />`. A `saida` vem de uma execução real: rode os comandos numa pasta temporária, cole o que saiu e anote em `gravado` a data, o ambiente e qualquer troca feita (como o caminho da pasta). Em cada passo, `pede` diz o objetivo sem dar o comando, e `aceita` lista outros comandos com a mesma saída.


Notícias: `npm run noticias` cria rascunhos em `noticias/` a partir dos feeds do PostgreSQL, do Astro e do React. Só aparece no site a que tiver `revisado_por`, resumo próprio nos dois idiomas e pelo menos um conceito.

Simulado: um arquivo em `simulados/<id>.yaml` (o conteúdo é JSON, que é YAML válido). Cada item é `{ pergunta: id-do-banco }` ou `{ id, enunciado, pontos }`. Pergunta citada que não existe para o build.

Gráfico de mercado: um arquivo em `mercado/<id>.yaml`. `fonte`, `url`, `licenca`, `acessado`, `amostra` e `nao_diz` são obrigatórios; sem eles o build para. `medida` separa uso de vagas.

## Tela que muda por camadas

`<Camadas lang="pt" html={...} base={...} passos={[{ nome, motivo, css }]} />` mostra uma tela de exemplo e liga uma mudança por vez. O CSS de cada passo se soma aos anteriores e vale só dentro da tela (use classes e `&`). Confira se o nome da classe não existe no CSS do site (`.fim` e `.aviso` já existem). Cores pelos tokens, para os dois temas. Sem JavaScript aparece o resultado final com a lista dos motivos. `html` é texto fixo da aula: não ponha nada digitado por alguém.

## Stacks e linguagens

- `linguagens/<id>.yaml`: a visão geral de uma linguagem, antes das trilhas. `areas` são as raízes da página; `forca` diz a profundidade: 3 é das primeiras escolhas, 2 muita gente usa, 1 dá para fazer. É leitura nossa, e a página diz isso. Toda linguagem tem `limites`: onde ela não é a melhor e quem é.
- `linguagens/exemplos/<id>.<extensão>`: a mesma tarefa em cada linguagem, com a mesma saída. `tests/linguagens.test.ts` compila e roda todas. Escreva com as palavras de `src/lib/aprendizado/exemplo-linguagem.ts`, que viram inglês sozinhas.
- `tecnologias.yaml`: a ficha curta de cada ferramenta. `aqui` liga a páginas deste site.
- `caminhos-stack.yaml`: a ordem de cada carreira. `ou` são trocas possíveis no mesmo passo.
- `aulas_nela`: trilhas cujos exemplos são escritos na linguagem. A página da trilha passa a apontar para a visão geral.
- Logo novo: `public/stacks/<id>.svg` (ou `.webp`), com a cor e a forma da marca, sem mudança. Anote a origem em `public/stacks/LICENSE.txt`.

O build para e diz o arquivo quando uma ligação aponta para algo que não existe.

`npm run build && npm run conferir` faz a conferência geral: ids e referências, paridade entre PT e EN, links internos no site gerado, conceitos fora de 400 a 1.200 palavras e sem a parte "Como cobram isso". Sai com erro enquanto houver falha ou pendência. Também avisa, por trilha, quando a resposta certa do quiz é a mais comprida em mais de 45% das perguntas.

## Cena 3D

`<Cena3D lang="pt" nome="tela-preta" alt="..." legenda="..." />`. A cena é `src/scripts/aprendizado/cenas/<nome>.ts`, que exporta por padrão uma função `Montar` (veja `cenas/tipos.ts`): devolve os controles, `quadro(dt, valores)` e `medir`. O `three` só é baixado quando a cena liga: sozinha no computador, e com um toque no celular, com economia de dados ou com movimento reduzido (aí ela também começa parada). A imagem parada `public/cenas/<nome>.jpg` sai de `node scripts/fotografar-cenas.ts http://localhost:4321/aprendizado/conceitos/<id>` com o `npm run preview` ligado.

## Revisar código de IA

Um arquivo por caso em `src/content/aprendizado/revisoes-codigo/<id>.yaml` (formato em `lib/aprendizado/schema-revisao-codigo.ts`). O código é um só para os dois idiomas. O título e o pedido não podem entregar o defeito. `defeitos: []` é um caso limpo.

Nada entra sem prova: `tests/revisoes-codigo.test.ts` roda o código com `prova.codigo` e compara com `saida`, roda a `correcao` com a mesma prova e compara com `saida_corrigida`. Use só a biblioteca padrão.
