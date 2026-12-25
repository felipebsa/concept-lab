import pytest
from conftest import API, SITE, configurar
from fastapi.testclient import TestClient
from pydantic import ValidationError

from radicis_api.app import criar_app
from radicis_api.config import Config

SEM_CHAVES = {f"{p}_client_{c}": None for p in ("github", "google") for c in ("id", "secret")}


def test_sem_chaves_nao_existe_entrada(banco):
    with TestClient(criar_app(configurar(**SEM_CHAVES)), base_url=API, follow_redirects=False) as cliente:
        assert cliente.get("/conta").json() == {"conta": None, "provedores": []}
        for caminho in ("/entrar/github", "/entrar/google", "/retorno/github", "/entrar/outro"):
            assert cliente.get(caminho).status_code == 404


def test_so_o_provedor_com_chave_liga(banco):
    config = configurar(google_client_id=None, google_client_secret=None)
    with TestClient(criar_app(config), base_url=API) as cliente:
        assert cliente.get("/conta").json()["provedores"] == ["github"]


@pytest.mark.parametrize(
    "mudanca",
    [
        {"github_client_secret": None},
        {"site_url": "http://radicis.felipebsa.com.br"},
        {"site_url": "https://radicis.felipebsa.com.br/aprendizado"},
        {"api_url": "*"},
    ],
)
def test_configuracao_errada_nao_sobe(mudanca):
    with pytest.raises(ValidationError):
        configurar(**mudanca)


def test_origem_e_normalizada_e_segredo_nao_aparece():
    config = configurar(site_url="https://Radicis.felipebsa.com.br/", banco_url="postgres://u:senha@h/b")
    assert config.site_url == SITE
    assert config.banco_url.get_secret_value() == "postgresql+psycopg://u:senha@h/b"
    assert "senha" not in repr(config) and "segredo" not in repr(config)


def test_erro_de_configuracao_nao_mostra_segredo(monkeypatch):
    # Pelo ambiente, como na hospedagem: é este texto que vai para o registro quando a api não sobe.
    for nome, valor in {
        "BANCO_URL": "postgres://u:senha@h/b",
        "SITE_URL": SITE,
        "API_URL": API,
        "GOOGLE_CLIENT_SECRET": "segredo",
    }.items():
        monkeypatch.setenv(nome, valor)
    with pytest.raises(ValidationError) as erro:
        Config(_env_file=None)
    assert "client_id" in str(erro.value)
    assert "senha" not in str(erro.value) and "segredo" not in str(erro.value)


@pytest.mark.parametrize("origem", ["https://felipebsa.com.br", "https://outro.felipebsa.com.br", "null", ""])
def test_so_o_site_escreve_e_le(entrar, origem):
    cliente = entrar()
    for metodo, caminho in (("POST", "/progresso"), ("POST", "/sair"), ("DELETE", "/conta")):
        assert cliente.request(metodo, caminho, headers={"Origin": origem}, json={}).status_code == 403
    leitura = cliente.get("/conta", headers={"Origin": origem})
    assert "access-control-allow-origin" not in leitura.headers
    assert cliente.get("/conta").json()["conta"]


def test_cors_do_site(navegador):
    cliente = navegador()
    previa = cliente.options("/conta", headers={"Access-Control-Request-Method": "DELETE"})
    assert previa.status_code == 200
    for resposta in (previa, cliente.get("/conta"), cliente.post("/progresso", json={})):
        assert resposta.headers["access-control-allow-origin"] == SITE
        assert resposta.headers["access-control-allow-credentials"] == "true"


def test_sem_sessao_nao_passa_e_nada_fica_em_cache(navegador):
    cliente = navegador()
    assert cliente.post("/progresso", json={}).status_code == 401
    assert cliente.get("/conta/dados").status_code == 401
    assert cliente.delete("/conta").status_code == 401
    assert cliente.get("/conta").headers["cache-control"] == "no-store"


def test_no_computador_o_cookie_funciona_sem_https(banco):
    config = configurar(site_url="http://localhost:4321", api_url="http://localhost:8000")
    with TestClient(criar_app(config), base_url="http://localhost:8000", follow_redirects=False) as cliente:
        cookie = cliente.get("/entrar/github").headers["set-cookie"]
        assert cookie.startswith("radicis-entrada=") and "secure" not in cookie.lower()


def test_saude(navegador):
    assert navegador().get("/saude").json() == {"estado": "ok"}
