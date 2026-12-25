# Contas e progresso

Entrada com GitHub e Google e progresso guardado na conta. **Está desligada**: o site publicado não tem botão de entrar nem código de conta, e esta api não está hospedada em lugar nenhum.

São duas chaves independentes:

| O que falta | O que acontece |
| --- | --- |
| `PUBLIC_API_URL` no build do site | O site sai igual ao de hoje, arquivo por arquivo. |
| As chaves de um provedor na api | Aquele provedor não existe: o botão não aparece e `/entrar/<provedor>` responde 404. |

Se a api cair depois de ligada, o botão some e o site continua funcionando com o progresso no navegador.

## Rodar no computador

Precisa do [uv](https://docs.astral.sh/uv/) e de um PostgreSQL.

```bash
cd api
cp .env.example .env              # ajuste o BANCO_URL
uv sync
uv run alembic upgrade head       # cria as tabelas
uv run uvicorn --factory radicis_api.app:criar_app --reload
```

O site, em outro terminal, na pasta do projeto: `PUBLIC_API_URL=http://localhost:8000 npm run dev`.

Testes, que usam um provedor falso e um banco só deles (o nome precisa terminar em `_teste`, porque as tabelas são apagadas):

```bash
BANCO_DE_TESTE_URL=postgresql://usuario:senha@localhost:5432/radicis_teste uv run pytest
```

## Ligar de verdade

Só o Felipe faz, porque envolve chaves e hospedagem.

1. **Decidir a parte legal primeiro.** Ver "Antes de ligar", abaixo.
2. **Hospedar a api em `https://api.radicis.felipebsa.com.br`**, com PostgreSQL. O endereço precisa ser um subdomínio de `felipebsa.com.br`: em outro domínio, o navegador trata a sessão como cookie de terceiros e o login não funciona. Pela mesma razão, login não funciona nas prévias do Netlify.
3. **Criar os aplicativos nos provedores**, com estes endereços de retorno exatos:
   - GitHub (Settings, Developer settings, OAuth Apps): `https://api.radicis.felipebsa.com.br/retorno/github`
   - Google (Google Cloud, Google Auth Platform, Clients, tipo "Web application"): `https://api.radicis.felipebsa.com.br/retorno/google`
4. **Preencher as variáveis na hospedagem** (nunca no repositório): as de `.env.example`, com `SITE_URL=https://radicis.felipebsa.com.br` e `API_URL=https://api.radicis.felipebsa.com.br`. Se algo estiver errado, a api não sobe e diz o que falta.
5. **Comandos da hospedagem:** antes de cada versão, `uv run --no-dev alembic upgrade head`. Para subir, `uv run --no-dev uvicorn --factory radicis_api.app:criar_app --host 0.0.0.0 --port $PORT`. Teste de saúde: `/saude`.
6. **Publicar o site com `PUBLIC_API_URL=https://api.radicis.felipebsa.com.br`** no build.
7. **Entrar com os dois provedores de verdade.** Os testes usam um provedor falso, então este passo ainda não foi feito.

Para desligar, tire `PUBLIC_API_URL` e publique o site de novo.

### Antes de ligar

- Página de privacidade no site, dizendo o que é guardado, por quanto tempo e como falar com o responsável (a LGPD pede, e o Google também pede o endereço dela).
- Decidir o que fazer com menores de idade. O ECA Digital (Lei 15.211/2025, em vigor desde 17 de março de 2026) tem regras para serviços que crianças e adolescentes provavelmente usam, entre elas a conta vinculada a um responsável. Se isso vale para um site de estudo sem parte social, é pergunta para um advogado. Ver [`docs/comunidade.md`](../docs/comunidade.md).
- Limite de pedidos por endereço IP, na hospedagem ou no proxy. A api limita o tamanho do envio e o total por conta, mas não a frequência.
- Cópia de segurança do banco, testada.

## O que fica guardado

| Tabela | Conteúdo |
| --- | --- |
| `conta` | Provedor, número da pessoa no provedor e nome. Sem e-mail e sem foto. |
| `sessao` | Resumo (SHA-256) do token e validade de 30 dias. |
| `progresso` | O registro de cada conceito: estudado, acertos, erros, data. |
| `revisao` | A caixa e a data de cada pergunta na revisão espaçada. |

As respostas escritas, a lista própria e os simulados continuam só no navegador. As respostas são texto livre, que pode ter coisa pessoal, e a lista não guarda data por item, então não dá para saber se algo foi tirado ou nunca esteve lá.

Apagar a conta apaga tudo na hora, pelas chaves estrangeiras.

## Rotas

| Rota | O que faz |
| --- | --- |
| `GET /conta` | Quem está aqui e quais provedores estão ligados |
| `GET /entrar/{provedor}?voltar=/caminho` | Manda para o provedor |
| `GET /retorno/{provedor}` | Recebe do provedor, abre a sessão e volta ao site com `?entrada=ok`, `cancelada` ou `falhou` |
| `POST /sair` | Encerra a sessão |
| `POST /progresso?conta={id}` | Recebe o que mudou e devolve tudo junto |
| `GET /conta/dados` | Baixa uma cópia de tudo |
| `DELETE /conta?conta={id}` | Apaga a conta |
| `GET /saude` | Diz se a api está de pé |

## Decisões

- **O mais novo vence, e os contadores não diminuem.** A regra existe dos dois lados (`radicis_api/progresso.py` e `src/scripts/aprendizado/juntar.ts`), e os dois passam pelos mesmos casos, em `tests/casos-juntar.json`. O preço: se a pessoa acertar duas perguntas do mesmo conceito em dois aparelhos sem internet, fica o maior número, não a soma.
- **Uma conta por provedor.** Entrar com GitHub e depois com Google cria duas contas. Juntar pelo e-mail permitiria tomar a conta de outra pessoa.
- **Cookie só da api.** `__Host-`, `HttpOnly`, `Secure`, `SameSite=Lax` e sem `Domain`. Nem o JavaScript nem os outros subdomínios leem ou trocam a sessão.
- **Origem conferida em toda escrita.** `SameSite` não separa `radicis.felipebsa.com.br` de outro subdomínio de `felipebsa.com.br`, então a api compara o `Origin` com o endereço do site.
- **Quem escreve diz em qual conta.** Se outra pessoa entrou em outra aba do mesmo navegador, a aba antiga recebe 409, em vez de gravar ou apagar na conta errada.
- **O token do provedor é jogado fora** logo depois de ler quem é a pessoa.
- **Sair tira o progresso do navegador**, depois de salvar, para o próximo a usar o computador não encontrar. Se não der para salvar, a pessoa continua dentro.
- **Bibliotecas:** FastAPI, SQLAlchemy, Alembic e psycopg são a stack do Felipe. `pydantic-settings` lê e confere as variáveis. `httpx2`, continuação do httpx mantida pela Pydantic, fala com os provedores e é a que o cliente de testes do Starlette pede. O OAuth foi escrito à mão, em dois arquivos, porque são três pedidos HTTP.
