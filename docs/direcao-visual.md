# Direção visual

**Ideia central:** abra o sistema. Um pedido real atravessa as portas de um sistema de aluguel, e cada porta esconde um conceito. As portas são o vidro canelado do quadro "Estudo" da home do site: lá ele está fechado, aqui ele abre.

Três propostas foram feitas e criticadas por outra conversa. Ficou a A na abertura; na tela de aula, a coluna da B e a escrita da C. Imagens, arquivos e crítica estão guardados na pasta do projeto, em `direcao-visual/`.

## O que cada coisa quer dizer

| Elemento | Significado | Nunca use para |
| --- | --- | --- |
| Vidro escuro, fechado | Você ainda não viu o que há atrás | Fundo decorativo |
| Vidro oliva, aceso | O pedido passou por aqui | Destacar um item qualquer |
| Superfície lisa | Está aberto, pode ler | |
| Âmbar | A ação principal, uma por tela | Título, enfeite, estado |
| Pêssego | O pedido parou, ou a resposta não é essa | Texto no tema claro: use como fundo, com `--on-peach` |
| Canto redondo | Dá para apertar | Painel, código ou figura, que têm canto reto |
| Oliva em texto | A resposta curta e os links | Parágrafo comum |

Vidro sobre algo que não abre é erro. Se o conteúdo já está à vista, não ponha vidro.

## Letras

- **Sofia Sans Extra Condensed 800**, maiúscula: só o título da abertura e o nome das portas. É a letra da home do site e do nome Radicis.
- **O nome Radicis** é um desenho pronto, `components/aprendizado/Marca.astro`: não escreva com outra letra nem corte as raízes. No topo vai sozinho; a assinatura "por Felipe BSA" fica no rodapé.
- **Space Grotesk 600**: títulos e perguntas. Quanto maior, mais apertada, até -0,05em. Em 500, a resposta curta.
- **Inter**: texto corrido, 17 a 18px, até 68 caracteres por linha.
- **JetBrains Mono**: código e dados. Não use para dar cara técnica a um rótulo.
- Fraunces fica de fora aqui.

Os tamanhos estão em `src/styles/aprendizado/estudo.css`. Não crie outro sem precisar.

## Abertura e páginas de entrada (site)

- Título na largura da tela e, logo abaixo, uma frase que um leigo entende.
- A frase humana vem antes do número, e o código vem por último: "Este imóvel é de outra pessoa", depois 404, depois a consulta.
- Uma entrada animada curta, com o estado final claro. Rolagem normal, sem Lenis.
- Listas são linhas com texto grande, não fileiras de cartões iguais.
- Na lista de trilhas, cada ripa de vidro é uma aula: o comprimento mostra o tamanho da trilha e a ripa acende quando a aula inteira foi estudada.

## Aula, conceito e revisão (painel)

- Ordem no conceito: pergunta, resposta curta, o problema e o começo do código. Na página do conceito isso cabe na primeira tela em 1440px; na aula, o título e o resumo dela vêm antes.
- Sem animação de entrada, sem título gigante, sem vidro no topo.
- Aula com mais de um conceito mostra onde a pessoa está: no computador, no menu ao lado; em tela estreita, numa barra que gruda no topo. O número fica oliva quando o conceito foi estudado.
- `portas: [login, banco]` no `dados.yaml` mostra a linha "No sistema aberto, aparece em". Só para conceito que está mesmo naquela etapa. Design, Git, C++ e a maioria das trilhas ficam sem ela.
- Peça um palpite com `<Palpite pergunta="...">resposta</Palpite>` depois do exemplo, nunca antes de a pessoa conhecer os nomes que a pergunta usa. De um a dois por conceito.

## Figuras e algoritmos animados

- A figura mostra uma coisa mudando de estado. Teste: se der para trocar o desenho por outro e a frase continuar valendo, refaça.
- Dado em repouso: `--surface-sunken`. Dado que está sendo olhado agora: `--primary` com `--on-primary`. Descartado: só contorno, `--border`. Resposta errada ou parada: `--peach`. Achado: `--primary` mais um texto ou símbolo, porque cor sozinha não basta.
- Âmbar em algoritmo só no botão de avançar.
- Antes de um passo importante, a pergunta "o que acontece agora?" com o próximo estado atrás do vidro (classe `.vidro`).
- Caixas retas, sem sombra e sem borda quando a cor do fundo já separa. Setas e fios com 2px, em `currentColor`.
- A linha do código que está rodando ganha o fundo `--primary-soft`.
- Cada trilha tem um objeto próprio com função. Não reaproveite as portas fora do sistema aberto.

## Movimento

- Resposta ao toque: 160ms. Algo que abre ou muda de lugar: 500 a 700ms, com `var(--porta)`.
- Nada se mexe sozinho sem parar em tela de estudo.
- No celular o vidro fica parado. Fora da tela, nenhum desenho roda.
- Com `prefers-reduced-motion`, o estado final aparece direto.

## Antes de pedir revisão

- [ ] 375, 390, 768 e 1440px, sem rolagem para o lado
- [ ] Tema escuro e tema claro
- [ ] Só com teclado; conteúdo fechado não é lido pelo leitor de tela
- [ ] Sem JavaScript, o texto aparece
- [ ] Uma pessoa de fora diz, pela primeira tela, o que é e o que fazer

## Mapa da trilha

No fim de cada trilha, um vidro por conceito. Aceso continua sendo só o que a pessoa estudou. O escolhido ganha contorno, os ligados a ele ficam nítidos e os outros recuam. Fio cheio é o que vem antes; fio pontilhado é o que ele abre. As ligações saem de `prerequisitos` nos dados do conceito, e um teste recusa conceito solto ou ligação que dá volta.
