/** Textos do caminho da lista de serviços. Trechos entre crases viram código. */
import type { Lang } from "../../../i18n/aprendizado";
import { comuns, type TextosPagina } from "./comum.ts";

/** Os textos da cena: o que cada porta tirou da lista. */
export interface TextosLista { titulo: string; restam: string; antes: string; portas: Record<"dono" | "recorte" | "conta" | "ordem" | "pagina", string>; semRecorte: string; vazia: string; barrada: string }

/** Bytes da resposta medidos com 24, 240 e 2.400 serviços: Nippon-System inteiro, Nidaris uma página de 24. */
export const bytes = { 24: { inteira: 5704, pagina: 6377 }, 240: { inteira: 57145, pagina: 6379 }, 2400: { inteira: 573706, pagina: 6381 } };
const kb = (n: number, virgula: string) => `${(n / 1000).toFixed(1).replace(".", virgula)} kB`;
const barras = (n: keyof typeof bytes, inteira: string, pagina: string, virgula: string) => [
  { nome: inteira, valor: bytes[n].inteira, rotulo: kb(bytes[n].inteira, virgula) },
  { nome: pagina, valor: bytes[n].pagina, rotulo: kb(bytes[n].pagina, virgula) },
];

export const lista: Record<Lang, TextosPagina & { cena: TextosLista }> = {
  pt: {
    ...comuns.pt,
    titulo: "O caminho de uma lista",
    resumo: "Peça uma lista de serviços e veja 60 linhas do banco virarem só as que você pode ver, na ordem certa, uma página por vez.",
    frase: "Listar {situacao} de {imovel}, {arquivados}, {limite} por vez, página {pagina}.",
    rotulos: { situacao: "Situação", imovel: "Imóvel", arquivados: "Arquivados", limite: "Itens por página", pagina: "Página" },
    opcoes: {
      situacao: { todas: "todos os serviços", pending: "os serviços pendentes", completed: "os serviços concluídos", atrasados: "os serviços “atrasados”" },
      imovel: { todos: "todos os imóveis", meu: "um imóvel meu", outro: "um imóvel de outro dono" },
      arquivados: { sem: "sem os arquivados", com: "com os arquivados" },
      limite: { "24": "24", "10": "10", "1000": "1.000" },
      pagina: { "1": "1", "2": "2", "5": "5" },
    },
    caminho: "As portas da lista",
    metas: "Seis finais para uma pergunta simples",
    metasTexto: "Uma lista vazia pode querer dizer coisas diferentes. Encontre os seis finais e repare no `total` de cada um.",
    todas: "Você achou os seis. Vazio com total zero e vazio com total maior que zero contam histórias diferentes.",
    finais: {
      cheia: { titulo: "Uma página cheia, e ainda tem mais.", explica: "A tela sabe que existem outras porque `page_max` é maior que `page_atual`.", pista: "O começo da lista." },
      ultima: { titulo: "Esta é a última página.", explica: "O número da página é igual ao total de páginas. A tela pode esconder o botão de avançar.", pista: "Onde a lista acaba?" },
      alem: { titulo: "Passou do fim.", explica: "Pedir uma página que não existe não é erro: a resposta é uma lista vazia, com o `total` de verdade. Acontece quando alguém apaga itens enquanto outra pessoa está na última página.", pista: "Peça uma página longe demais." },
      nenhum: { titulo: "Nada para mostrar.", explica: "A lista vazia é uma resposta normal. O imóvel de outro dono cai aqui também: o sistema não avisa que ele existe.", pista: "E se nada combinar com o filtro?" },
      "situacao-invalida": { titulo: "Esta situação não existe.", explica: "“Atrasado” não está na lista de situações do sistema. A resposta mostra as quatro que valem.", pista: "Use uma palavra que o sistema não conhece." },
      "limite-alto": { titulo: "Mil de uma vez, não.", explica: "O máximo é 100 por página. Sem teto, um único pedido poderia trazer a tabela inteira.", pista: "Peça demais." },
    },
    portas: {
      tela: { nome: "Tela", faz: "A escolha vira um endereço. Os filtros vão depois do `?`, cada um com nome e valor.", sem: "Se os filtros morassem só na memória da tela, atualizar a página perderia tudo e não daria para mandar o link a ninguém.", ideia: "Filtro é parte do endereço", explica: "Um pedido `GET` só lê. Pode ser repetido, guardado em cache e compartilhado, porque o endereço diz tudo o que foi pedido." },
      login: { nome: "Login", faz: "O token diz quem está pedindo. É daqui que sai o número do dono, que a consulta vai usar.", sem: "O número do dono teria de vir no pedido, e bastaria trocá-lo para ler a lista de outra pessoa.", ideia: "Identidade não vem do pedido", explica: "Repare que não existe `landlord_id` no endereço. O que decide permissão deve sair do login, nunca de um campo que a pessoa pode editar." },
      filtros: { nome: "Filtros", faz: "A página precisa ser pelo menos 1, o limite vai de 1 a 100 e a situação tem de ser uma das quatro. O resto é 422.", sem: "Um limite de um milhão chegaria ao banco. Uma situação errada voltaria vazia, e ninguém entenderia por quê.", ideia: "Todo limite precisa de teto", explica: "Dar um valor padrão ajuda quem não pensou no assunto. Pôr um máximo protege de quem pensou demais. Toda lista de API precisa dos dois." },
      dono: { nome: "Dono", faz: "A primeira condição da consulta é sempre a mesma: linhas deste dono, fora da lixeira. Os arquivados só entram se alguém pedir.", sem: "Todos os donos do sistema veriam a mesma lista, com os serviços de todo mundo.", ideia: "Vários clientes, um banco", explica: "Quando clientes diferentes dividem a mesma tabela, esquecer esta condição uma única vez vaza dados. Por isso ela mora em uma função com nome, `in_use`, e não copiada em cada rota." },
      recorte: { nome: "Recorte", faz: "Cada filtro escolhido acrescenta um `where`. O que não foi escolhido não vira condição.", sem: "Seria preciso uma consulta escrita à mão para cada combinação de filtros.", ideia: "Montar a consulta em partes", explica: "O objeto da consulta só vira SQL no fim. Até lá, cada `if` acrescenta um pedaço, e os valores vão separados do texto, o que também impede injeção de SQL." },
      conta: { nome: "Conta", faz: "Antes de trazer as linhas, o sistema pergunta quantas são. A ordenação é retirada, porque não muda uma contagem.", sem: "A tela não saberia quantas páginas existem, nem se vale mostrar o botão “próxima”.", ideia: "O preço do total", explica: "Contar obriga o banco a passar por todas as linhas que combinam. Com alguns milhares, ninguém nota. Com milhões, muitos sistemas desistem do total exato e mostram só “ver mais”." },
      ordem: { nome: "Ordem", faz: "As linhas saem por data de criação. Quando duas têm a mesma data, o `id` desempata.", sem: "O banco pode devolver empates em qualquer ordem. O mesmo serviço apareceria em duas páginas, e outro não apareceria em nenhuma.", ideia: "Ordem que não muda", explica: "Paginar só funciona se a ordem for igual em todo pedido. A regra prática é terminar todo `ORDER BY` de lista com uma coluna que nunca se repete." },
      pagina: { nome: "Página", faz: "`LIMIT` diz quantas linhas trazer e `OFFSET` quantas pular. A página 2 de 10 em 10 pula 10 e traz 10.", sem: "A resposta cresceria junto com a tabela, para sempre.", ideia: "Pular custa", explica: "O banco percorre as linhas que pula. A página 2 é barata, a 5.000 não. Listas enormes usam um cursor, que guarda a última linha vista e continua dali, mas perdem o botão “ir para a página 7”." },
      resposta: { nome: "Resposta", faz: "Os itens saem junto com a página atual, a quantidade de páginas e o total. Toda lista do sistema usa este mesmo formato.", sem: "Cada tela precisaria adivinhar como aquela lista diz que acabou.", ideia: "Um envelope para toda lista", explica: "Como `Page` serve para qualquer tipo, a tela escreve o componente de paginação uma vez e usa em todo lugar." },
    },
    semScript: "Para montar pedidos é preciso JavaScript. As nove portas estão abertas abaixo.",
    cena: {
      titulo: "A tabela de serviços",
      restam: "{n} de 60",
      antes: "Cada quadrado é uma linha da tabela, de dois donos diferentes.",
      portas: { dono: "Saíram as linhas de outro dono, da lixeira e do arquivo.", recorte: "Ficaram só as que combinam com os filtros.", conta: "O banco contou. Este é o `total` da resposta.", ordem: "Agora na ordem de criação, com o `id` nos empates.", pagina: "Só as acesas viajam na resposta." },
      semRecorte: "Nenhum filtro escolhido, nada mais sai.",
      vazia: "Nenhuma linha nesta página.",
      barrada: "O pedido parou antes de chegar à tabela.",
    },
    experimento: {
      titulo: "E se mandar tudo de uma vez?",
      texto: "O Nippon-System, feito para uma oficina de estética automotiva, escolheu o contrário: a API manda todos os serviços e a tela filtra e busca no navegador. O Nidaris manda 24 por vez. Compare o tamanho das respostas.",
      escolha: "Serviços na tabela",
      pergunta: "A lista inteira pesa quanto, perto de uma página?",
      respostas: ["Quase igual", "Muito mais"],
      casos: [
        { id: "24", nome: "24", certa: 0, veredito: "Empate. Com poucos serviços, paginar só acrescenta trabalho, e a busca na tela é instantânea porque tudo já está lá.", barras: barras(24, "Nippon-System, lista inteira", "Nidaris, uma página", ",") },
        { id: "240", nome: "240", certa: 1, veredito: "Nove vezes maior, e ainda assim são só 57 kB, menos que muita foto. Para uma oficina, a escolha simples continua boa: um pedido, e todos os filtros respondem na hora.", barras: barras(240, "Nippon-System, lista inteira", "Nidaris, uma página", ",") },
        { id: "2400", nome: "2.400", certa: 1, veredito: "Noventa vezes maior, a cada vez que a tela abre. A página continua do mesmo tamanho. É por aqui que a escolha simples começa a cobrar o preço.", barras: barras(2400, "Nippon-System, lista inteira", "Nidaris, uma página", ",") },
      ],
      nota: "Tamanho do JSON sem compressão, medido em 24/12/2026 com os dois sistemas rodando nesta máquina e serviços de exemplo. Os campos de cada sistema são diferentes, por isso as páginas de 24 não têm o mesmo tamanho.",
      porque: [
        ["Então qual é o certo?", "Depende de quanto a lista vai crescer e de quem a usa. Uma oficina cresce devagar. Um sistema para muitos donos de imóveis precisa responder bem para o maior deles. A pergunta útil é: como isto fica com dez vezes mais dados?"],
        ["O que se perde ao paginar?", "A busca instantânea. Com 24 itens na tela, procurar um nome exige outro pedido, e o servidor precisa saber buscar. É trabalho de verdade, e só compensa quando a lista inteira já pesa."],
        ["Dá para mudar de ideia depois?", "Dá, mas a resposta muda de formato e a tela muda junto. Um meio-termo barato é começar simples e já pôr um máximo generoso. Quando o máximo for atingido, você descobre antes de o cliente reclamar."],
      ],
    },
  },
  en: {
    ...comuns.en,
    titulo: "The path of a list",
    resumo: "Ask for a list of services and watch 60 database rows become only the ones you may see, in the right order, one page at a time.",
    frase: "List {situacao} from {imovel}, {arquivados}, {limite} at a time, page {pagina}.",
    rotulos: { situacao: "Status", imovel: "Property", arquivados: "Archived", limite: "Items per page", pagina: "Page" },
    opcoes: {
      situacao: { todas: "all services", pending: "pending services", completed: "completed services", atrasados: "“late” services" },
      imovel: { todos: "every property", meu: "one of my properties", outro: "another owner's property" },
      arquivados: { sem: "without archived ones", com: "with archived ones" },
      limite: { "24": "24", "10": "10", "1000": "1,000" },
      pagina: { "1": "1", "2": "2", "5": "5" },
    },
    caminho: "The doors of the list",
    metas: "Six endings for a simple question",
    metasTexto: "An empty list can mean different things. Find the six endings and watch the `total` in each one.",
    todas: "You found all six. Empty with a total of zero and empty with a total above zero tell different stories.",
    finais: {
      cheia: { titulo: "A full page, and there is more.", explica: "The screen knows others exist because `page_max` is greater than `page_atual`.", pista: "The start of the list." },
      ultima: { titulo: "This is the last page.", explica: "The page number equals the number of pages. The screen can hide the next button.", pista: "Where does the list end?" },
      alem: { titulo: "Past the end.", explica: "Asking for a page that does not exist is not an error: the answer is an empty list, with the real `total`. It happens when someone deletes items while another person is on the last page.", pista: "Ask for a page too far." },
      nenhum: { titulo: "Nothing to show.", explica: "An empty list is a normal answer. Another owner's property lands here too: the system does not let on that it exists.", pista: "What if nothing matches the filter?" },
      "situacao-invalida": { titulo: "This status does not exist.", explica: "“Late” is not on the system's list of statuses. The response shows the four that are.", pista: "Use a word the system does not know." },
      "limite-alto": { titulo: "Not a thousand at once.", explica: "The maximum is 100 per page. With no ceiling, a single request could bring the whole table.", pista: "Ask for too much." },
    },
    portas: {
      tela: { nome: "Screen", faz: "The choice becomes an address. Filters go after the `?`, each with a name and a value.", sem: "If the filters lived only in the screen's memory, a refresh would lose them all and nobody could share the link.", ideia: "Filters belong in the address", explica: "A `GET` request only reads. It can be repeated, cached and shared, because the address says everything that was asked." },
      login: { nome: "Login", faz: "The token says who is asking. The owner's number, which the query will use, comes from here.", sem: "The owner's number would have to come in the request, and changing it would be enough to read someone else's list.", ideia: "Identity does not come from the request", explica: "Notice there is no `landlord_id` in the address. Whatever decides permission should come from the login, never from a field the person can edit." },
      filtros: { nome: "Filters", faz: "The page must be at least 1, the limit goes from 1 to 100 and the status must be one of the four. Anything else is a 422.", sem: "A limit of a million would reach the database. A wrong status would come back empty, and nobody would know why.", ideia: "Every limit needs a ceiling", explica: "A default value helps people who did not think about it. A maximum protects you from people who thought too much. Every API list needs both." },
      dono: { nome: "Owner", faz: "The first condition of the query is always the same: rows of this owner, outside the trash. Archived ones only come in when asked for.", sem: "Every owner in the system would see the same list, with everyone's services.", ideia: "Many customers, one database", explica: "When different customers share a table, forgetting this condition a single time leaks data. That is why it lives in a named function, `in_use`, and is not copied into each route." },
      recorte: { nome: "Slice", faz: "Each chosen filter adds a `where`. Whatever was not chosen adds no condition.", sem: "Every combination of filters would need its own handwritten query.", ideia: "Build the query in pieces", explica: "The query object only becomes SQL at the end. Until then, each `if` adds a piece, and values travel apart from the text, which also prevents SQL injection." },
      conta: { nome: "Count", faz: "Before bringing the rows, the system asks how many there are. The ordering is dropped, because it does not change a count.", sem: "The screen would not know how many pages exist, or whether the “next” button makes sense.", ideia: "The price of the total", explica: "Counting makes the database go through every matching row. With a few thousand, nobody notices. With millions, many systems give up on the exact total and show only “see more”." },
      ordem: { nome: "Order", faz: "Rows come out by creation date. When two share the same date, the `id` breaks the tie.", sem: "The database may return ties in any order. The same service would show up on two pages, and another on none.", ideia: "An order that does not move", explica: "Paging only works if the order is the same on every request. The rule of thumb is to end every list's `ORDER BY` with a column that never repeats." },
      pagina: { nome: "Page", faz: "`LIMIT` says how many rows to bring and `OFFSET` how many to skip. Page 2, ten at a time, skips 10 and brings 10.", sem: "The response would grow with the table, forever.", ideia: "Skipping costs", explica: "The database walks through the rows it skips. Page 2 is cheap, page 5,000 is not. Huge lists use a cursor, which remembers the last row seen and goes on from there, but they lose the “go to page 7” button." },
      resposta: { nome: "Response", faz: "The items leave together with the current page, the number of pages and the total. Every list in the system uses this same shape.", sem: "Each screen would have to guess how that list says it is over.", ideia: "One envelope for every list", explica: "Since `Page` works for any type, the screen writes its paging component once and uses it everywhere." },
    },
    semScript: "Building requests needs JavaScript. All nine doors are open below.",
    cena: {
      titulo: "The services table",
      restam: "{n} of 60",
      antes: "Each square is a table row, from two different owners.",
      portas: { dono: "Out went the rows of another owner, the trash and the archive.", recorte: "Only the ones matching the filters stayed.", conta: "The database counted. This is the `total` in the response.", ordem: "Now in creation order, with the `id` breaking ties.", pagina: "Only the lit ones travel in the response." },
      semRecorte: "No filter chosen, nothing else leaves.",
      vazia: "No rows on this page.",
      barrada: "The request stopped before reaching the table.",
    },
    experimento: {
      titulo: "What if you send it all at once?",
      texto: "Nippon-System, built for a car detailing shop, chose the opposite: the API sends every service and the screen filters and searches in the browser. Nidaris sends 24 at a time. Compare the size of the responses.",
      escolha: "Services in the table",
      pergunta: "How heavy is the whole list, next to one page?",
      respostas: ["About the same", "Much heavier"],
      casos: [
        { id: "24", nome: "24", certa: 0, veredito: "A tie. With few services, paging only adds work, and searching on the screen is instant because everything is already there.", barras: barras(24, "Nippon-System, whole list", "Nidaris, one page", ".") },
        { id: "240", nome: "240", certa: 1, veredito: "Nine times larger, and still only 57 kB, less than many photos. For one shop, the simple choice remains good: one request, and every filter answers right away.", barras: barras(240, "Nippon-System, whole list", "Nidaris, one page", ".") },
        { id: "2400", nome: "2,400", certa: 1, veredito: "Ninety times larger, every time the screen opens. The page is still the same size. This is around where the simple choice starts to charge its price.", barras: barras(2400, "Nippon-System, whole list", "Nidaris, one page", ".") },
      ],
      nota: "Size of the uncompressed JSON, measured on 2026-12-24 with both systems running on this machine and sample services. Each system has different fields, so the lists of 24 are not the same size.",
      porque: [
        ["So which one is right?", "It depends on how much the list will grow and who uses it. A single shop grows slowly. A system for many property owners must answer well for the biggest of them. The useful question is: what does this look like with ten times more data?"],
        ["What do you lose by paging?", "Instant search. With 24 items on the screen, looking for a name takes another request, and the server must know how to search. That is real work, and it only pays off once the whole list is heavy."],
        ["Can you change your mind later?", "Yes, but the response changes shape and the screen changes with it. A cheap middle ground is to start simple and set a generous maximum. When the maximum is reached, you find out before the customer complains."],
      ],
    },
  },
};
