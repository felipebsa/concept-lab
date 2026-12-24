/** Textos do caminho do login. Trechos entre crases viram código. */
import type { Lang } from "../../../i18n/aprendizado";
import { comuns, type TextosPagina } from "./comum.ts";
import { tempos } from "./login.ts";

/** Os textos da cena do token. */
export interface TextosToken { titulo: string; partes: [string, string, string]; campos: Record<"alg" | "typ" | "sub" | "use" | "pwd" | "exp", string>; assinatura: string; estados: Record<"fechado" | "logo" | "vencido" | "trocada" | "alterado", string> }

export const login: Record<Lang, TextosPagina & { token: TextosToken }> = {
  pt: {
    ...comuns.pt,
    titulo: "O caminho de um login",
    resumo: "Entre em um sistema de verdade e veja o que ele confere, o que ele não conta de propósito e o que vai dentro do token.",
    frase: "Entrar com {email} e {senha}, na {tentativa}, e abrir meus dados {depois}.",
    rotulos: { email: "E-mail", senha: "Senha", tentativa: "Tentativa", depois: "O que acontece depois do login" },
    opcoes: {
      email: { certo: "o e-mail certo", maiusculas: "o e-mail em MAIÚSCULAS", "sem-conta": "um e-mail sem conta" },
      senha: { certa: "a senha certa", errada: "a senha errada" },
      tentativa: { primeira: "primeira tentativa", onze: "11ª tentativa em 15 minutos" },
      depois: { logo: "logo em seguida", vencido: "depois de o login vencer", trocada: "depois de trocar a senha", alterado: "com o token alterado à mão" },
    },
    caminho: "As portas do login",
    metas: "Consegue ser barrado de seis jeitos?",
    metasTexto: "Só um pedido entra. Os outros param em lugares diferentes, quase todos com o mesmo 401. Descubra o motivo de cada um.",
    todas: "Você achou as sete. Repare quantas usam o mesmo texto: quem está de fora não consegue separar uma da outra.",
    finais: {
      entrou: { titulo: "Entrou, e viu os próprios dados.", explica: "Foram dois pedidos: um trocou a senha por um token, o outro usou o token. A senha não viaja mais.", pista: "Tudo certo, sem esperar." },
      "sem-conta": { titulo: "Credenciais inválidas.", explica: "Não existe conta com este e-mail. A resposta não conta isso: é igual à de uma senha errada, no texto e no tempo.", pista: "E se ninguém tiver este e-mail?" },
      "senha-errada": { titulo: "Credenciais inválidas.", explica: "A conta existe, mas a senha não confere. A mensagem não diz qual dos dois está errado.", pista: "O e-mail está certo. E o resto?" },
      limite: { titulo: "Tentativas demais.", explica: "A 11ª tentativa nem chega ao banco, mesmo com a senha certa. O cabeçalho `Retry-After` diz quantos segundos faltam.", pista: "Insista." },
      vencido: { titulo: "Este login já venceu.", explica: "O token é legítimo, mas passou da hora escrita nele. Para descobrir isso, o sistema não precisou do banco.", pista: "Todo token tem hora para acabar." },
      alterado: { titulo: "Alguém mexeu neste token.", explica: "O conteúdo diz “conta 8”, mas a assinatura foi feita para “conta 7”. Sem a chave do servidor, não dá para assinar de novo.", pista: "Tente virar outra pessoa." },
      trocada: { titulo: "Este login é de antes da troca de senha.", explica: "A assinatura e a hora estão certas. O que não bate é a marca da senha: trocar a senha encerra os logins antigos.", pista: "O token é válido, mas a conta mudou." },
    },
    portas: {
      tela: { nome: "Tela", faz: "O formulário envia o e-mail e a senha no corpo do pedido. O segundo pedido, mais abaixo, já leva só o token.", sem: "Se a senha fosse no endereço, ela ficaria no histórico do navegador e nos registros do servidor.", ideia: "Dois pedidos, uma troca", explica: "Fazer login é trocar um segredo que dura anos por outro que dura pouco. Se o token vazar, o estrago tem hora para acabar." },
      limite: { nome: "Limite", faz: "A tentativa é contada antes de conferir a senha: até 10 em 15 minutos para o mesmo e-mail vindo do mesmo lugar. Passou disso, a resposta é 429.", sem: "Um programa poderia testar milhares de senhas por hora até acertar uma.", ideia: "Limitar por mais de uma chave", explica: "Contar só por conta deixaria um estranho trancar o dono do lado de fora. Contar só por endereço deixaria passar quem ataca de muitos lugares. O Nidaris conta das duas formas e também pelo par." },
      conta: { nome: "Conta", faz: "O e-mail perde os espaços das pontas e vira minúsculo, e então o banco procura a conta. Achando ou não, o pedido segue para a próxima porta.", sem: "“Ana@Exemplo.com” e “ana@exemplo.com” seriam pessoas diferentes, e o teclado do celular adora começar com maiúscula.", ideia: "Normalizar na entrada", explica: "Escolha uma forma só para guardar e use a mesma forma para procurar. Se cada lugar tratar maiúsculas de um jeito, um dia surgem duas contas para a mesma pessoa." },
      senha: { nome: "Senha", faz: "O banco não guarda a senha, só um hash feito com bcrypt. O sistema confere a senha digitada com ele. Se a conta não existe, confere com um hash de mentira, só para gastar o mesmo tempo.", sem: "Uma cópia vazada do banco entregaria todas as senhas. E, sem o hash de mentira, o relógio contaria quais e-mails têm conta.", ideia: "Hash lento, de propósito", explica: "O bcrypt demora cerca de dois décimos de segundo. Para quem entra uma vez, não faz diferença. Para quem precisa testar bilhões de senhas, vira anos. Em um sistema novo, a OWASP recomenda o Argon2id, que também gasta memória e atrapalha quem ataca com placas de vídeo." },
      token: { nome: "Token", faz: "O servidor escreve quem é a pessoa, para que o token serve e até quando vale. Depois assina tudo com uma chave que só ele tem.", sem: "O navegador teria de mandar a senha em todo pedido, e o sistema pagaria o bcrypt lento toda vez.", ideia: "Assinado não é escondido", explica: "Qualquer um que tenha o token consegue ler o que está dentro. A assinatura só garante que ninguém mudou. Por isso não se põe segredo ali." },
      assinatura: { nome: "Assinatura", faz: "No segundo pedido, o servidor refaz a conta da assinatura e olha o relógio. Se o conteúdo mudou ou a hora passou, a resposta é 401.", sem: "Bastaria trocar o número 7 por 8 no token para entrar na conta de outra pessoa.", ideia: "Conferir sem consultar", explica: "Esta porta não usa o banco: tudo de que ela precisa está no token e na chave. É a grande vantagem do JWT, e também o limite dele, como mostra a próxima porta." },
      marca: { nome: "Marca", faz: "O sistema busca a conta e compara a marca da senha com a que está no token. A marca é um pedaço de um hash do hash da senha: muda quando a senha muda e não revela nada dela.", sem: "Quem roubou o seu token continuaria dentro até ele vencer, mesmo depois de você trocar a senha.", ideia: "Revogar tem um preço", explica: "Um token que se confere sozinho não sabe o que mudou depois que ele nasceu. Para saber, é preciso perguntar ao banco. O Nidaris paga uma consulta por pedido em troca de poder encerrar logins." },
      resposta: { nome: "Resposta", faz: "O sistema devolve os dados da conta, só com os campos desta lista.", sem: "O hash da senha está na mesma linha da tabela e sairia junto na resposta.", ideia: "Lista do que pode sair", explica: "Dizer o que sai é mais seguro do que dizer o que não sai. Uma coluna nova fica de fora até alguém decidir o contrário." },
    },
    semScript: "Para montar pedidos é preciso JavaScript. As oito portas estão abertas abaixo.",
    token: {
      titulo: "O token por dentro",
      partes: ["Cabeçalho", "Conteúdo", "Assinatura"],
      campos: { alg: "como foi assinado", typ: "tipo do token", sub: "de quem é", use: "para que serve", pwd: "marca da senha", exp: "até quando vale" },
      assinatura: "Feita com o cabeçalho, o conteúdo e a chave do servidor.",
      estados: {
        fechado: "Nenhum token foi criado ainda.",
        logo: "As três partes batem. Dá para ler tudo, mas só o servidor consegue assinar.",
        vencido: "Tudo legítimo, só que a hora já passou.",
        trocada: "Assinatura certa e dentro da hora. A marca é da senha antiga.",
        alterado: "O conteúdo mudou e a assinatura continuou a mesma. Agora elas não combinam.",
      },
    },
    experimento: {
      titulo: "O relógio também fala",
      texto: "Alguém tenta entrar com uma senha qualquer em dois e-mails: um tem conta, o outro não. A mensagem é a mesma nos dois. Olhando só o tempo da resposta, dá para saber qual é qual?",
      escolha: "Hash de mentira",
      pergunta: "Dá para descobrir qual e-mail tem conta?",
      respostas: ["Não dá", "Dá"],
      casos: [
        { id: "com", nome: "Ligado", certa: 0, veredito: "Os dois levam quase o mesmo tempo, porque o servidor confere uma senha de qualquer jeito. A diferença de 1 milésimo some no meio da internet.", barras: [{ nome: "E-mail sem conta", valor: tempos.com.semConta, rotulo: "232 ms" }, { nome: "E-mail com conta", valor: tempos.com.comConta, rotulo: "233 ms" }] },
        { id: "sem", nome: "Desligado", certa: 1, veredito: "Sem conta, não havia hash para conferir, e a resposta voltou 23 vezes mais rápido. Com uma lista de e-mails e um cronômetro, qualquer um descobre quem é cliente.", barras: [{ nome: "E-mail sem conta", valor: tempos.sem.semConta, rotulo: "10 ms" }, { nome: "E-mail com conta", valor: tempos.sem.comConta, rotulo: "234 ms" }] },
      ],
      nota: "Mediana de 25 tentativas em cada caso, com o Nidaris rodando nesta máquina de teste em 24/12/2026. O Nidaris usa o hash de mentira. O caso desligado existe só na cópia do teste.",
      porque: [
        ["Por que esconder quem tem conta?", "Uma lista de clientes já vale algo: serve para golpes por e-mail e para testar senhas vazadas de outros sites. O custo de esconder é a mensagem vaga, que atrapalha um pouco quem só errou o e-mail."],
        ["Por que não usar sessão em vez de token?", "Com sessão, o servidor guarda quem está dentro e apaga quando quiser: revogar é fácil, mas todo pedido consulta esse registro. O token dispensa o registro, e aí revogar fica difícil. O Nidaris usa token e mesmo assim consulta a conta, para ter as duas coisas."],
        ["Bcrypt lento não derruba o servidor?", "Pode pesar, se muita gente tentar entrar ao mesmo tempo. O limite de tentativas vem antes do bcrypt também por isso: quem insiste é barrado antes da parte cara."],
      ],
    },
  },
  en: {
    ...comuns.en,
    titulo: "The path of a login",
    resumo: "Sign in to a real system and see what it checks, what it leaves unsaid on purpose, and what goes inside the token.",
    frase: "Sign in with {email} and {senha}, on the {tentativa}, and open my data {depois}.",
    rotulos: { email: "Email", senha: "Password", tentativa: "Attempt", depois: "What happens after signing in" },
    opcoes: {
      email: { certo: "the right email", maiusculas: "the email in CAPITALS", "sem-conta": "an email with no account" },
      senha: { certa: "the right password", errada: "the wrong password" },
      tentativa: { primeira: "first attempt", onze: "11th attempt in 15 minutes" },
      depois: { logo: "right away", vencido: "after the login expires", trocada: "after changing the password", alterado: "with the token edited by hand" },
    },
    caminho: "The doors of the login",
    metas: "Can you get stopped in six ways?",
    metasTexto: "Only one request gets in. The others stop in different places, almost all with the same 401. Find the reason behind each one.",
    todas: "You found all seven. Notice how many share the same text: from the outside, you cannot tell them apart.",
    finais: {
      entrou: { titulo: "In, and looking at their own data.", explica: "It took two requests: one traded the password for a token, the other used the token. The password no longer travels.", pista: "Everything right, no waiting." },
      "sem-conta": { titulo: "Invalid credentials.", explica: "No account has this email. The response does not say so: it matches a wrong password, both in text and in time.", pista: "What if nobody has this email?" },
      "senha-errada": { titulo: "Invalid credentials.", explica: "The account exists, but the password does not match. The message does not say which of the two is wrong.", pista: "The email is right. And the rest?" },
      limite: { titulo: "Too many attempts.", explica: "The 11th attempt never reaches the database, even with the right password. The `Retry-After` header says how many seconds are left.", pista: "Keep trying." },
      vencido: { titulo: "This login has expired.", explica: "The token is genuine, but the time written in it has passed. The system did not need the database to find out.", pista: "Every token has an end time." },
      alterado: { titulo: "Someone edited this token.", explica: "The content says “account 8”, but the signature was made for “account 7”. Without the server's key, it cannot be signed again.", pista: "Try to become someone else." },
      trocada: { titulo: "This login predates the password change.", explica: "The signature and the time are fine. What does not match is the password mark: changing the password ends old logins.", pista: "The token is valid, but the account changed." },
    },
    portas: {
      tela: { nome: "Screen", faz: "The form sends the email and password in the request body. The second request, further down, carries only the token.", sem: "With the password in the address, it would stay in the browser history and in the server logs.", ideia: "Two requests, one trade", explica: "Signing in trades a secret that lasts years for one that lasts a short while. If the token leaks, the damage has an end time." },
      limite: { nome: "Limit", faz: "The attempt is counted before the password is checked: up to 10 in 15 minutes for the same email from the same place. Past that, the answer is 429.", sem: "A program could try thousands of passwords an hour until one works.", ideia: "Limit by more than one key", explica: "Counting only per account would let a stranger lock the owner out. Counting only per address would miss an attack from many places. Nidaris counts both ways, and by the pair too." },
      conta: { nome: "Account", faz: "The email loses the spaces at its ends and becomes lowercase, and then the database looks for the account. Found or not, the request goes on to the next door.", sem: "“Ana@Example.com” and “ana@example.com” would be different people, and phone keyboards love to start with a capital.", ideia: "Normalize on the way in", explica: "Pick a single form to store and search with that same form. If each place treats capitals its own way, one day the same person has two accounts." },
      senha: { nome: "Password", faz: "The database does not store the password, only a hash made with bcrypt. The system checks the typed password against it. If the account does not exist, it checks against a fake hash, just to spend the same time.", sem: "A leaked copy of the database would hand over every password. And, without the fake hash, the clock would tell which emails have an account.", ideia: "A slow hash, on purpose", explica: "Bcrypt takes about two tenths of a second. For someone signing in once, it makes no difference. For someone who needs to try billions of passwords, it becomes years. For a new system, OWASP recommends Argon2id, which also uses up memory and gets in the way of attacks with graphics cards." },
      token: { nome: "Token", faz: "The server writes who the person is, what the token is for and how long it lasts. Then it signs everything with a key only it has.", sem: "The browser would have to send the password with every request, and the system would pay for the slow bcrypt every time.", ideia: "Signed is not hidden", explica: "Anyone holding the token can read what is inside. The signature only guarantees that nobody changed it. So no secret belongs in there." },
      assinatura: { nome: "Signature", faz: "On the second request, the server recomputes the signature and looks at the clock. If the content changed or the time passed, the answer is 401.", sem: "Changing the number 7 to 8 in the token would be enough to enter another person's account.", ideia: "Check without asking", explica: "This door does not use the database: all it needs is in the token and the key. That is the great advantage of JWT, and also its limit, as the next door shows." },
      marca: { nome: "Mark", faz: "The system fetches the account and compares the password mark with the one in the token. The mark is a piece of a hash of the password's hash: it changes when the password changes and reveals nothing about it.", sem: "Whoever stole your token would stay in until it expired, even after you changed the password.", ideia: "Revoking has a price", explica: "A token that proves itself does not know what changed after it was born. To know, someone has to ask the database. Nidaris pays one query per request in exchange for being able to end logins." },
      resposta: { nome: "Response", faz: "The system returns the account data, with only the fields on this list.", sem: "The password hash lives in the same table row and would leave with the response.", ideia: "A list of what may leave", explica: "Saying what goes out is safer than saying what does not. A new column stays inside until someone decides otherwise." },
    },
    semScript: "Building requests needs JavaScript. All eight doors are open below.",
    token: {
      titulo: "Inside the token",
      partes: ["Header", "Payload", "Signature"],
      campos: { alg: "how it was signed", typ: "kind of token", sub: "whose it is", use: "what it is for", pwd: "password mark", exp: "valid until" },
      assinatura: "Made from the header, the payload and the server's key.",
      estados: {
        fechado: "No token has been created yet.",
        logo: "The three parts match. Everything can be read, but only the server can sign.",
        vencido: "All genuine, only the time has passed.",
        trocada: "Right signature, still in time. The mark belongs to the old password.",
        alterado: "The payload changed and the signature stayed the same. Now they do not match.",
      },
    },
    experimento: {
      titulo: "The clock talks too",
      texto: "Someone tries to sign in with any password on two emails: one has an account, the other does not. The message is the same for both. Looking only at the response time, can you tell which is which?",
      escolha: "Fake hash",
      pergunta: "Can you find out which email has an account?",
      respostas: ["No", "Yes"],
      casos: [
        { id: "com", nome: "On", certa: 0, veredito: "Both take almost the same time, because the server checks a password either way. The 1 millisecond difference gets lost in the internet.", barras: [{ nome: "Email with no account", valor: tempos.com.semConta, rotulo: "232 ms" }, { nome: "Email with an account", valor: tempos.com.comConta, rotulo: "233 ms" }] },
        { id: "sem", nome: "Off", certa: 1, veredito: "With no account there was no hash to check, and the response came back 23 times faster. With a list of emails and a stopwatch, anyone can find out who is a customer.", barras: [{ nome: "Email with no account", valor: tempos.sem.semConta, rotulo: "10 ms" }, { nome: "Email with an account", valor: tempos.sem.comConta, rotulo: "234 ms" }] },
      ],
      nota: "Median of 25 attempts in each case, with Nidaris running on this test machine on 2026-12-24. Nidaris uses the fake hash. The off case exists only in the test copy.",
      porque: [
        ["Why hide who has an account?", "A customer list is already worth something: it feeds email scams and tests of passwords leaked from other sites. The cost of hiding is the vague message, which slightly annoys people who only mistyped their email."],
        ["Why not a session instead of a token?", "With a session, the server keeps a record of who is in and deletes it at will: revoking is easy, but every request reads that record. A token needs no record, and then revoking gets hard. Nidaris uses a token and still reads the account, to have both."],
        ["Does slow bcrypt not bring the server down?", "It can weigh, if many people try to sign in at once. That is one more reason the attempt limit comes before bcrypt: whoever insists is stopped before the expensive part."],
      ],
    },
  },
};
