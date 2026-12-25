from datetime import timedelta
from urllib.parse import parse_qs, urlsplit

import pytest
from conftest import API, SITE
from sqlalchemy import text

SESSAO = "__Host-radicis-sessao"


def quem(cliente):
    return cliente.get("/conta").json()["conta"]


def test_entra_e_sai(entrar):
    cliente = entrar("github", voltar="/trilhas/sql")
    conta = quem(cliente)
    assert conta["nome"] == "Ana Souza" and conta["provedor"] == "github"
    token = cliente.cookies[SESSAO]
    assert cliente.post("/sair").status_code == 204
    assert quem(cliente) is None
    # O token antigo morre no servidor, não só no navegador.
    cliente.cookies.set(SESSAO, token)
    assert quem(cliente) is None


def test_cookie_de_sessao_e_fechado(navegador, falso):
    cliente = navegador()
    ida = cliente.get("/entrar/google")
    volta = cliente.get(falso.autorizar(ida.headers["location"]))
    sessao = next(c for c in volta.headers.get_list("set-cookie") if c.startswith(SESSAO)).lower()
    for parte in ("httponly", "secure", "samesite=lax", "path=/"):
        assert parte in sessao
    assert "domain" not in sessao  # nenhum outro subdomínio recebe


def test_pede_o_minimo_ao_provedor(navegador):
    cliente = navegador()
    github = parse_qs(urlsplit(cliente.get("/entrar/github").headers["location"]).query)
    google = parse_qs(urlsplit(cliente.get("/entrar/google").headers["location"]).query)
    assert "scope" not in github
    assert google["scope"] == ["openid profile"]
    assert github["redirect_uri"] == [f"{API}/retorno/github"]


def test_entrar_de_novo_e_a_mesma_conta_com_o_nome_novo(entrar, falso):
    primeira = quem(entrar("github"))
    falso.perfis["github"] = {"id": 101, "login": "outro-login", "name": None}
    segunda = quem(entrar("github"))
    assert segunda["id"] == primeira["id"] and segunda["nome"] == "outro-login"


def test_provedores_diferentes_nao_se_misturam(entrar, falso):
    falso.perfis["google"]["sub"] = "101"  # mesmo número do GitHub
    assert quem(entrar("github"))["id"] != quem(entrar("google"))["id"]


def test_retorno_de_login_que_outra_pessoa_comecou_e_recusado(navegador, falso):
    atacante, vitima = navegador(), navegador()
    retorno = falso.autorizar(atacante.get("/entrar/github").headers["location"])
    assert vitima.get(retorno).headers["location"] == f"{SITE}/?entrada=falhou"
    vitima.get("/entrar/github")  # nem com um login próprio em andamento
    assert vitima.get(retorno).headers["location"] == f"{SITE}/?entrada=falhou"
    assert quem(vitima) is None
    assert falso.pedidos == 0


def test_codigo_de_um_provedor_nao_serve_no_outro(navegador, falso):
    cliente = navegador()
    retorno = falso.autorizar(cliente.get("/entrar/github").headers["location"])
    cliente.get(retorno.replace("/retorno/github", "/retorno/google"))
    assert quem(cliente) is None and falso.pedidos == 0


def test_codigo_roubado_nao_serve_sem_o_verificador(navegador, falso):
    vitima, atacante = navegador(), navegador()
    codigo = parse_qs(urlsplit(falso.autorizar(vitima.get("/entrar/github").headers["location"])).query)["code"][0]
    estado = parse_qs(urlsplit(atacante.get("/entrar/github").headers["location"]).query)["state"][0]
    volta = atacante.get("/retorno/github", params={"code": codigo, "state": estado})
    assert volta.headers["location"].endswith("?entrada=falhou")
    assert falso.pedidos == 1 and quem(atacante) is None


def test_retorno_so_vale_uma_vez(navegador, falso):
    cliente = navegador()
    retorno = falso.autorizar(cliente.get("/entrar/github").headers["location"])
    assert cliente.get(retorno).headers["location"].endswith("=ok")
    assert cliente.get(retorno).headers["location"].endswith("=falhou")


@pytest.mark.parametrize(("erro", "resultado"), [("access_denied", "cancelada"), ("server_error", "falhou")])
def test_pessoa_desiste_ou_provedor_recusa(navegador, erro, resultado):
    cliente = navegador()
    ida = cliente.get("/entrar/github", params={"voltar": "/revisar"})
    estado = parse_qs(urlsplit(ida.headers["location"]).query)["state"][0]
    volta = cliente.get("/retorno/github", params={"error": erro, "state": estado})
    assert volta.headers["location"] == f"{SITE}/revisar?entrada={resultado}"


def test_provedor_fora_do_ar(navegador, falso, caplog):
    cliente = navegador()
    retorno = falso.autorizar(cliente.get("/entrar/github").headers["location"])
    falso.fora_do_ar = True
    assert cliente.get(retorno).headers["location"].endswith("?entrada=falhou")
    assert "ConnectError" in caplog.text and "segredo" not in caplog.text


def test_perfil_sem_identificador_nao_cria_conta(navegador, falso):
    falso.perfis["github"] = {"login": "sem-id"}
    cliente = navegador()
    volta = cliente.get(falso.autorizar(cliente.get("/entrar/github").headers["location"]))
    assert volta.headers["location"].endswith("?entrada=falhou") and quem(cliente) is None


@pytest.mark.parametrize(
    ("voltar", "destino"),
    [
        ("/en/trilhas/sql?x=1#y", "/en/trilhas/sql"),
        ("/trilhas/a%20b", "/trilhas/a%20b"),
        ("https://malvado.example/", "/"),
        ("//malvado.example/", "/"),
        ("/\\malvado.example", "/%5Cmalvado.example"),
        ("@malvado.example", "/"),
        ("/x\r\nSet-Cookie: a=b", "/x%0D%0ASet-Cookie%3A%20a%3Db"),
    ],
)
def test_volta_sempre_para_o_site(navegador, falso, voltar, destino):
    cliente = navegador()
    ida = cliente.get("/entrar/github", params={"voltar": voltar})
    volta = cliente.get(falso.autorizar(ida.headers["location"]))
    local = volta.headers["location"]
    assert urlsplit(local).netloc == "radicis.felipebsa.com.br"
    if "\r" not in voltar:
        assert local == f"{SITE}{destino}?entrada=ok"
    assert "set-cookie: a=b" not in str(volta.headers).lower()


def test_cookie_de_entrada_estragado_nao_derruba(navegador):
    cliente = navegador()
    for valor in ("", "lixo", "[]", "%7B%22p%22%3A%22github%22%7D", "null"):
        cliente.cookies.set("__Host-radicis-entrada", valor)
        assert cliente.get("/retorno/github?code=a&state=b").headers["location"] == f"{SITE}/?entrada=falhou"


def test_sessao_vencida_nao_vale_e_e_apagada(entrar, banco):
    cliente = entrar("github")
    with banco.begin() as conexao:
        conexao.execute(text("update sessao set expira_em = now() - :t"), {"t": timedelta(seconds=1)})
    assert quem(cliente) is None
    entrar("google")
    with banco.begin() as conexao:
        assert conexao.scalar(text("select count(*) from sessao")) == 1


def test_banco_nao_guarda_o_token(entrar, banco):
    token = entrar("github").cookies[SESSAO]
    with banco.begin() as conexao:
        assert token.encode() not in bytes(conexao.scalar(text("select resumo from sessao")))


def test_entrar_por_cima_encerra_a_sessao_anterior(entrar, banco):
    cliente = entrar("github")
    entrar("google", cliente)
    assert quem(cliente)["provedor"] == "google"
    with banco.begin() as conexao:
        assert conexao.scalar(text("select count(*) from sessao")) == 1
