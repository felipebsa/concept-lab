# Comunidade: o plano

Nada disto existe no site, nem como tela, nem como tabela. Este documento deixa pronto o que dá para decidir antes, para que uma conversa futura consiga estimar e começar a primeira fase.

As partes de lei são leitura de não advogado, com a fonte ao lado, conferida em 24 e 25 de dezembro de 2026. **Antes de abrir escrita ao público, um advogado precisa confirmar.**

## A ideia em uma frase

Cada conceito tem um lugar para perguntar, e as boas respostas ficam ali, ao lado da aula.

A conversa nasce presa a um conteúdo do site, não numa página inicial de postagens. Isso define o resto: quem chega lendo sobre índices encontra as dúvidas sobre índices, a moderação sabe do que o texto deveria tratar, e um site com pouca gente não parece vazio.

Fora do plano, em todas as fases: mensagem privada, anúncio, impulsionamento, contagem pública de seguidores e feed ordenado por engajamento. Mensagem privada é onde o assédio fica escondido da moderação. Anúncio e impulsionamento trazem deveres próprios (Decreto 12.975/2026, art. 16-M).

## O que o Felipe precisa decidir

| Decisão | Recomendação | Por quê |
| --- | --- | --- |
| Idade para escrever | 18 anos na fase 1 | Até os 16, a conta precisa ser ligada à de um responsável, o que é um sistema inteiro a mais. Entre 16 e 18 continuam valendo os deveres de proteção. Ler continua aberto a todos. |
| Quem entra primeiro | Convite, até 50 pessoas | Uma pessoa só consegue moderar isso, e os erros aparecem pequenos. |
| Quem modera | O Felipe e mais uma pessoa | Ninguém julga denúncia contra si mesmo. |
| Nome público | Apelido escolhido, sem nome real obrigatório | O nome que vem do Google costuma ser o completo. |
| Quem responde pelo site perante a lei | Definir com o advogado (pessoa física ou empresa) | Muda a guarda de registros e quem recebe notificação. |

Se a recomendação de idade for trocada para 16 ou menos, a estimativa abaixo não vale.

## Quando começar

Só quando as três coisas forem verdade:

1. As contas de [`api/`](../api/README.md) estão ligadas e estáveis há pelo menos um mês.
2. Há gente usando: pelo menos 100 contas com progresso nos últimos 30 dias. O número é uma escolha, para não abrir uma sala vazia.
3. Existem duas pessoas dispostas a olhar denúncias todos os dias.

## Modelo de dados

Mesmo banco e mesma api das contas. Toda tabela tem `id` (uuid) e `criado_em`. O vínculo com o conteúdo do site é o `id` do conceito, que nunca muda depois de publicado.

### `perfil`

Separado de `conta` para que nada público dependa do nome que veio do provedor.

| Campo | Tipo | Regra |
| --- | --- | --- |
| `conta_id` | uuid, chave | Um por conta. Apaga junto. |
| `apelido` | texto, 3 a 30 | Único sem diferenciar maiúsculas. Letras, números e hífen. Troca a cada 30 dias. |
| `sobre` | texto, até 280 | Opcional. |
| `papel` | `membro`, `moderador` | Só muda direto no banco. |
| `aceitou_regras` | texto | Versão das regras aceita. Regra nova pede novo aceite antes de escrever. |
| `maior_confirmado_em` | data e hora | Guarda só que confirmou, não a data de nascimento. |
| `suspenso_ate` | data e hora, nulo | Suspenso lê e baixa os dados, mas não escreve. |

### `comunidade`

| Campo | Tipo | Regra |
| --- | --- | --- |
| `slug` | texto | Na fase 1, uma por trilha, criada pela migração. |
| `nome_pt`, `nome_en` | texto | |
| `estado` | `aberta`, `so_leitura` | Permite congelar uma trilha sem tirar o que já foi dito. |

Não existe tabela de participação: quem tem perfil pode escrever em todas. Ela só entra se surgirem comunidades criadas por pessoas (fase 4).

### `publicacao`

| Campo | Tipo | Regra |
| --- | --- | --- |
| `comunidade_id` | uuid | |
| `perfil_id` | uuid, nulo | Fica nulo quando a pessoa apaga a conta. |
| `conceito` | texto, 120 | Validado contra a lista de ids que o build do site gera. |
| `idioma` | `pt`, `en` | O da página onde foi escrita. |
| `titulo` | texto, 10 a 120 | |
| `corpo` | texto, até 5.000 | Texto e código. Guardado como foi escrito e transformado em HTML só na saída. |
| `resposta_aceita_id` | uuid, nulo | Escolhida por quem perguntou. |
| `estado` | `visivel`, `retida`, `removida`, `apagada` | Retida espera moderação. Removida foi a moderação. Apagada foi quem escreveu. |
| `editado_em` | data e hora, nulo | Mostrado ao lado do texto. |

Índice em `(conceito, estado, criado_em desc)`, que é a consulta de toda página de conceito.

### `comentario`

`publicacao_id`, `perfil_id` (nulo), `corpo` (até 3.000), `estado`, `editado_em`. Um nível só: comentário não responde a comentário. Índice em `(publicacao_id, criado_em)`.

### `denuncia`

| Campo | Tipo | Regra |
| --- | --- | --- |
| `alvo_publicacao_id`, `alvo_comentario_id`, `alvo_perfil_id` | uuid | Exatamente um preenchido, garantido por `check`. |
| `texto_no_momento` | texto | Cópia do que foi denunciado, para a edição não apagar a prova. |
| `motivo` | ver a tabela de regras | |
| `detalhe` | texto, até 2.000 | |
| `conta_id` | uuid, nulo | Quem denunciou, se tem conta. |
| `contato` | e-mail, nulo | Para quem não tem conta: a denúncia precisa aceitar não usuários. |
| `estado` | `aberta`, `procedente`, `improcedente` | |

O nome de quem denunciou nunca aparece para o denunciado.

### `decisao`

O registro de moderação, que só recebe linhas novas: `denuncia_id` (nulo se a moderação agiu sozinha), alvo, `moderador_id`, `acao` (`manter`, `reter`, `remover`, `suspender`, `restaurar`), `regra`, `motivo` (o texto enviado às pessoas) e `contesta_id` (a decisão que está sendo revista).

## Regras de moderação

O texto público, para a página de regras:

> Pergunte e responda sobre o assunto do conceito. Critique o código, não a pessoa. Não publique dados de ninguém, nem os seus. Diga quando a resposta veio de uma IA e se você testou.

O que acontece com cada motivo:

| Motivo | O que é | Primeira ação | Prazo para olhar |
| --- | --- | --- | --- |
| `grave` | Exploração sexual de criança ou adolescente, incentivo a suicídio, terrorismo, ameaça, tráfico de pessoas, discriminação, violência contra mulher | Esconder na hora, suspender, guardar prova, avisar a autoridade quando couber | Retido automaticamente ao ser denunciado |
| `intimo` | Imagem ou texto íntimo sem consentimento | Esconder na hora | 2 horas |
| `dados` | Telefone, endereço, documento, senha ou chave | Esconder e avisar quem escreveu | 24 horas |
| `ofensa` | Ataque a pessoa | Remover e avisar. Na segunda vez, suspensão de 7 dias | 24 horas |
| `golpe` | Spam, venda, link enganoso | Remover. Conta feita só para isso é suspensa | 24 horas |
| `copia` | Conteúdo de outra pessoa sem direito | Reter e ouvir quem publicou | 3 dias |
| `fora` | Fora do assunto | Mover ou fechar, sem punição | 7 dias |

As 2 horas de `intimo` contam da notificação e vêm do Decreto 12.976/2026, art. 7º, § 1º. Os outros prazos são escolha deste plano: o Decreto 12.975/2026 deixa os dele para regulamentação (art. 16-D).

O caminho de uma denúncia, sempre igual:

1. Confirmar o recebimento e dar um número (art. 16-E, I).
2. Decidir, escrevendo qual regra foi quebrada.
3. Se removeu, avisar as duas partes, com o motivo e como contestar. Se manteve, explicar a quem denunciou (art. 16-E, II).
4. Aceitar contestação por 15 dias. Quem revê não é quem decidiu.

Acusação de crime contra a honra (calúnia, difamação, injúria) segue outra regra: a responsabilidade do site depende de ordem judicial (art. 16-J, I). O site ainda pode remover pelas próprias regras de `ofensa`, mas não precisa decidir quem tem razão numa briga.

Na dúvida razoável, manter e explicar é permitido (art. 16-G, § 1º).

### Prevenção, antes da moderação

- A primeira publicação e os dois primeiros comentários de cada perfil ficam retidos até alguém ver.
- Sem imagem e sem arquivo na fase 1. Link aparece como texto, não clicável, até o perfil ter cinco contribuições visíveis.
- Limite de 5 publicações e 30 comentários por dia, por conta.
- Texto que parece chave, senha ou CPF gera aviso antes de publicar.
- Nenhuma decisão automática definitiva: a máquina só retém, quem remove é gente.

## Dados pessoais (LGPD)

| Dado | Para quê | Base legal provável | Por quanto tempo |
| --- | --- | --- | --- |
| Perfil, publicações, comentários | Fazer a comunidade funcionar | Execução de contrato (art. 7º, V) | Até a pessoa apagar |
| Confirmação de maioridade | Cumprir a regra de idade | Obrigação legal (art. 7º, II) | Enquanto houver conta |
| Denúncias e decisões | Moderar e se defender | Obrigação legal e exercício de direitos (art. 7º, II e VI) | 2 anos depois da decisão (escolha) |
| E-mail de quem denuncia sem conta | Responder | Legítimo interesse (art. 7º, IX) | 90 dias depois da resposta final (escolha) |
| Registros de acesso: IP, porta, data e hora | Marco Civil, art. 15, que vale para pessoa jurídica com fins econômicos | Obrigação legal | 6 meses, em lugar separado e com acesso restrito |

**Apagar a conta** apaga o perfil, o progresso e o texto de tudo o que a pessoa escreveu. Se havia respostas de outras pessoas, fica "publicação apagada" no lugar, sem nome. O que está preso a uma denúncia guarda só a cópia da denúncia, pelo prazo da tabela, e a pessoa é avisada disso antes de confirmar. **Baixar os dados** passa a incluir perfil, publicações, comentários e decisões sobre ela.

**Agente de pequeno porte:** a Resolução CD/ANPD 2/2022 dispensa o encarregado, mas exige um canal de contato (art. 11). O benefício cai em tratamento de alto risco (arts. 3º e 4º), e dados de crianças e adolescentes são um dos critérios. É mais uma razão para começar com adultos.

**Incidente:** ter escrito, antes de abrir, quem avisa quem se o banco vazar.

## Idade mínima

O que a lei diz, na parte que muda este plano:

- O ECA Digital (Lei 15.211/2025, em vigor desde 17 de março de 2026) vale para serviço feito para crianças e adolescentes **ou de acesso provável por eles** (art. 1º). Um site gratuito de programação, usado por gente de escola técnica, dificilmente fica fora.
- Contas de até 16 anos precisam estar ligadas à de um responsável (art. 24). O guia da ANPD entende que o dever acaba no aniversário de 16 anos.
- Marcar uma caixa dizendo a idade não é método confiável, segundo o mesmo guia. Ele também diz que, no baixo risco, a aferição não é exigida. Classificar o risco da comunidade é a pergunta principal para o advogado.

Para a fase 1: convite só para adultos que a moderação conhece, confirmação ao criar o perfil, e aviso claro de que escrever é para maiores de 18. Com indício de que a conta é de alguém mais novo, a escrita é suspensa e há como contestar (art. 24, § 4º). O convite é o que sustenta a regra aqui. **Para abrir ao público (fase 3), a confirmação sozinha não basta**, e o método de aferição precisa ser escolhido antes.

Ler, estudar e praticar nunca pedem idade nem conta.

## Ordem de construção

### Fase 1: dúvidas por conceito, por convite

O menor pedaço que ensina se a ideia funciona.

**Banco:** uma migração com as seis tabelas acima e mais `convite` (`resumo` do código, `criado_por`, `usado_por`, `vence_em`).

**Api, 16 rotas:**

- Perfil: criar com convite, ver, editar.
- Publicação: listar por conceito (20 por página), ver com os comentários, criar, editar, apagar, aceitar resposta.
- Comentário: criar, editar, apagar.
- Denúncia: criar (com ou sem conta), contestar.
- Moderação: listar a fila, decidir.

**Mudanças no que já existe:** `DELETE /conta` e `GET /conta/dados` passam a cobrir as tabelas novas. O build do site gera a lista de ids de conceito para a api validar. Entra um envio de e-mail, só para responder a denúncia de quem não tem conta: é um serviço novo, com custo e chave do Felipe.

**Telas, 6, em português e inglês, desligadas pela mesma `PUBLIC_API_URL`:**

1. Bloco "Dúvidas" no fim da página de conceito. Vazio, ele convida a perguntar. Sem api, não existe.
2. Página da publicação com os comentários.
3. Escrever e editar, com prévia.
4. Criar perfil, com regras e idade.
5. Denunciar e contestar.
6. Fila de moderação.

E duas páginas de texto: regras da comunidade e privacidade.

**Cuidados técnicos:**

- O texto das pessoas nunca vira HTML direto. Um conjunto pequeno de Markdown (parágrafo, lista, código, negrito), gerado e limpo na api, com teste para `<script>`, `javascript:` e atributos `on*`.
- As páginas do site continuam estáticas. As dúvidas são buscadas depois, e se a api cair a aula não muda.
- Nada escrito por pessoas entra na busca do site nem nos buscadores nesta fase (`noindex`).

**Pronto quando:**

- Os testes cobrem: quem não tem perfil não escreve; suspenso não escreve; ninguém edita texto de outro; moderador não julga o próprio caso; denúncia guarda o texto original; apagar a conta não deixa texto nem nome.
- Uma denúncia de teste percorre receber, decidir, avisar, contestar e rever.
- As duas páginas de texto passaram pelo advogado.
- A comunidade desliga sem tirar o login do ar.

**Tamanho, para comparar:** as contas de `api/` são 4 tabelas, 8 rotas, 1 janela no site e cerca de 60 testes. A fase 1 é perto do dobro de tabelas e rotas, seis vezes mais tela, e uma parte que as contas não têm: o texto de outras pessoas. O que mais pode atrasar não é código, e sim a revisão legal e achar a segunda pessoa da moderação.

### Fase 2: o que o uso pedir

Depois de um mês com a fase 1. Candidatos: aviso de resposta nova dentro do site, voto de "me ajudou", busca nas dúvidas. Entra só o que as pessoas sentirem falta.

### Fase 3: abrir ao público

Depende de: método de aferição de idade escolhido, advogado de acordo, moderação dando conta dos prazos por dois meses seguidos. Entram os relatórios anuais de transparência, se forem exigidos deste porte, e a página pública de contato.

### Fase 4: comunidades criadas por pessoas

Só se a fase 3 mostrar que a trilha é um agrupamento pequeno demais. Pede participação, papel de moderador por comunidade e regras próprias.

## Perguntas para o advogado

1. O site é "rede social" pela definição do ECA Digital (art. 2º)? E de "acesso provável" por adolescentes? Isso já vale para o login sem comunidade?
2. Convite mais confirmação de maioridade basta na fase 1? E na fase 3, qual método é proporcional?
3. O Felipe opera como pessoa física ou jurídica? O que muda na guarda de registros (Marco Civil, art. 15) e na sede e representante exigidos pelo Decreto 12.975/2026?
4. Os critérios para pequenos provedores (art. 16-P) já foram definidos? Dispensam o quê?
5. Os prazos de guarda escolhidos aqui estão bons?

## Fontes

- [ECA Digital, Lei 15.211/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm)
- [Guia da ANPD sobre aferição de idade, dezembro de 2026](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-mecanismos-de-afericao-de-idade.pdf/@@display-file/file): lido em parte, páginas finais não conferidas
- [Marco Civil da Internet, Lei 12.965/2014](https://planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm)
- [Decreto 12.975/2026](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d12975.htm)
- [Decreto 12.976/2026](https://www2.camara.leg.br/legin/fed/decret/2026/decreto-12976-20-maio-2026-799137-publicacaooriginal-179397-pe.html)
- [ANPD sobre o Marco Civil](https://www.gov.br/anpd/pt-br/assuntos/marco-civil-da-internet)
- [Resolução CD/ANPD 2/2022, agentes de pequeno porte](https://www.normasbrasil.com.br/norma/resolucao-2-2022_426801.html)
- [LGPD, Lei 13.709/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
