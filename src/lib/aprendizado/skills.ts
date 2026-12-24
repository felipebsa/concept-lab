/**
 * Biblioteca de skills. Cada uma foi lida no commit abaixo antes de entrar; o que cada nota diz sobre
 * execução vem da leitura, e nenhum script foi rodado. Skill nova só entra depois de lida.
 */
import type { Lang } from "../../i18n/aprendizado";

type Texto = Record<Lang, string>;
export interface Skill { nome: string; faz: Texto; licenca: Texto; executa: Texto; aviso: Texto; lido: Texto }

export const SKILLS_REPO = "https://github.com/anthropics/skills";
export const SKILLS_COMMIT = "719bc4d770751e89b8937629f83a2f87bcdef070";
export const SKILLS_LIDO_EM = "2026-12-24";

const APACHE: Texto = { pt: "Apache 2.0 (LICENSE.txt na pasta)", en: "Apache 2.0 (LICENSE.txt in the folder)" };
const SO_TEXTO: Texto = { pt: "Nada: a pasta não tem scripts.", en: "Nothing: the folder has no scripts." };

export const SKILLS: Skill[] = [
  { nome: "frontend-design",
    faz: { pt: "Orienta desenho de interface para não sair com cara de modelo pronto: assunto, plano de cor e letra, crítica antes de escrever código.", en: "Guides interface design away from the templated look: subject, color and type plan, critique before code." },
    licenca: APACHE, executa: SO_TEXTO,
    aviso: { pt: "É opinião forte de design. Se o seu projeto já tem direção visual, ela manda; a própria skill diz isso.", en: "It is a strong design opinion. If your project already has a visual direction, that wins; the skill says so itself." },
    lido: { pt: "SKILL.md inteiro.", en: "The whole SKILL.md." } },
  { nome: "theme-factory",
    faz: { pt: "Dez temas de cor e fonte para slides, documentos e páginas.", en: "Ten color and font themes for slides, documents and pages." },
    licenca: APACHE, executa: SO_TEXTO,
    aviso: { pt: "As cores dos temas não vêm com o contraste medido: confira antes de usar em texto.", en: "Theme colors come without measured contrast: check before using them for text." },
    lido: { pt: "SKILL.md e um dos temas.", en: "SKILL.md and one of the themes." } },
  { nome: "webapp-testing",
    faz: { pt: "Testa um app web local com Playwright, subindo o servidor antes.", en: "Tests a local web app with Playwright, starting the server first." },
    licenca: APACHE,
    executa: { pt: "Um script Python que roda no shell os comandos de servidor que receber, e depois o comando de teste.", en: "A Python script that runs the server commands it is given through the shell, then the test command." },
    aviso: { pt: "A skill pede para usar o script sem ler o código. Leia mesmo assim e confira cada comando passado a --server.", en: "The skill asks to use the script without reading its source. Read it anyway and check every command passed to --server." },
    lido: { pt: "SKILL.md, scripts/with_server.py e dois exemplos.", en: "SKILL.md, scripts/with_server.py and two examples." } },
  { nome: "web-artifacts-builder",
    faz: { pt: "Monta um projeto React com Tailwind e shadcn/ui e empacota tudo num único HTML.", en: "Sets up a React project with Tailwind and shadcn/ui and bundles it into one HTML file." },
    licenca: APACHE,
    executa: { pt: "Dois scripts de shell: instalam pnpm no computador se faltar, baixam dezenas de pacotes do npm, extraem um arquivo compactado e apagam dist e bundle.html.", en: "Two shell scripts: they install pnpm globally if missing, download dozens of npm packages, extract an archive and delete dist and bundle.html." },
    aviso: { pt: "Rode numa pasta nova. As versões dos pacotes não são todas fixas, então o resultado muda com o tempo.", en: "Run it in a new folder. Package versions are not all pinned, so the result changes over time." },
    lido: { pt: "SKILL.md e os dois scripts. Do arquivo compactado, só a lista de nomes.", en: "SKILL.md and both scripts. Of the archive, only the file names." } },
  { nome: "mcp-builder",
    faz: { pt: "Guia para escrever um servidor MCP, em TypeScript ou Python, e avaliar se o modelo consegue usá-lo.", en: "A guide to writing an MCP server, in TypeScript or Python, and checking that a model can use it." },
    licenca: APACHE,
    executa: { pt: "Scripts de avaliação que sobem ou acessam o servidor MCP e chamam a API da Anthropic com a sua chave.", en: "Evaluation scripts that start or reach the MCP server and call the Anthropic API with your key." },
    aviso: { pt: "A avaliação gasta crédito de API e manda respostas das ferramentas para o modelo. Use só dados de teste. A guia manda buscar páginas na internet durante o trabalho.", en: "Evaluation spends API credit and sends tool output to the model. Use test data only. The guide tells the model to fetch web pages while working." },
    lido: { pt: "SKILL.md, o começo de evaluation.py e a parte de conexão de connections.py.", en: "SKILL.md, the start of evaluation.py and the connection part of connections.py." } },
  { nome: "skill-creator",
    faz: { pt: "Ajuda a escrever uma skill, testar com e sem ela e ajustar a descrição que decide quando é acionada.", en: "Helps write a skill, test with and without it and tune the description that decides when it triggers." },
    licenca: APACHE,
    executa: { pt: "Scripts Python que chamam claude -p várias vezes, criam arquivos em .claude/commands e abrem um servidor local para revisar resultados.", en: "Python scripts that call claude -p many times, create files in .claude/commands and open a local server to review results." },
    aviso: { pt: "Antes de abrir o servidor, generate_review.py encerra qualquer processo que use a porta (3117 por padrão). Os testes gastam uso da sua conta.", en: "Before serving, generate_review.py kills whatever process holds the port (3117 by default). The tests spend your account's usage." },
    lido: { pt: "SKILL.md, as partes de execução de run_eval.py e generate_review.py; os outros scripts só por busca.", en: "SKILL.md and the execution parts of run_eval.py and generate_review.py; other scripts by search only." } },
  { nome: "doc-coauthoring",
    faz: { pt: "Conduz a escrita de um documento em três etapas: juntar contexto, escrever por seção e testar com um leitor sem contexto.", en: "Runs document writing in three stages: gather context, draft section by section and test with a reader who has none." },
    licenca: { pt: "A pasta não tem arquivo de licença. Não copie nem redistribua sem confirmar os termos.", en: "The folder has no license file. Do not copy or redistribute without confirming the terms." },
    executa: SO_TEXTO,
    aviso: { pt: "Sugere ligar conectores (mensagens, arquivos) para puxar contexto. Ligue só o necessário.", en: "It suggests turning on connectors (messages, files) to pull context. Turn on only what you need." },
    lido: { pt: "SKILL.md inteiro.", en: "The whole SKILL.md." } },
];
