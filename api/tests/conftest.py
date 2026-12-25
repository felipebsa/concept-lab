"""Testes contra um PostgreSQL de verdade e um provedor falso. Nenhum pedido sai para a internet."""

import json
import os
import secrets
from pathlib import Path
from urllib.parse import parse_qs, urlencode, urlsplit

import httpx2
import pytest
from alembic import command
from alembic.config import Config as ConfigAlembic
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text

from radicis_api.app import criar_app
from radicis_api.config import Config
from radicis_api.modelos import Base
from radicis_api.provedores import desafio, provedores_ligados

SITE = "https://radicis.felipebsa.com.br"
API = "https://api.radicis.felipebsa.com.br"

BANCO = os.environ.get("BANCO_DE_TESTE_URL", "")
if not BANCO.endswith("_teste"):
    # Os testes apagam as tabelas. O nome evita rodar isso no banco errado.
    raise pytest.UsageError("Defina BANCO_DE_TESTE_URL com um banco PostgreSQL cujo nome termine em _teste.")


def configurar(**mudancas) -> Config:
    valores = {
        "banco_url": BANCO,
        "site_url": SITE,
        "api_url": API,
        "github_client_id": "id-github",
        "github_client_secret": "segredo-github",
        "google_client_id": "id-google",
        "google_client_secret": "segredo-google",
    }
    return Config(_env_file=None, **valores | mudancas)


class ProvedorFalso:
    """Faz o papel do GitHub e do Google, e confere segredo, retorno, código de uso único e PKCE."""

    def __init__(self) -> None:
        self.perfis = {
            "github": {"id": 101, "login": "ana-dev", "name": "Ana  Souza"},
            "google": {"sub": "g-202", "name": "Bruno Lima"},
        }
        self.codigos: dict[str, dict] = {}
        self.tokens: dict[str, str] = {}
        self.pedidos = 0
        self.fora_do_ar = False

    def autorizar(self, endereco: str) -> str:
        """A pessoa aceita na tela do provedor. Devolve o endereço para onde ele a manda."""
        partes = urlsplit(endereco)
        p = {k: v[0] for k, v in parse_qs(partes.query).items()}
        assert p["code_challenge_method"] == "S256" and p["response_type"] == "code"
        quem = "github" if partes.hostname == "github.com" else "google"
        codigo = secrets.token_hex(8)
        self.codigos[codigo] = {**p, "quem": quem}
        return f"{p['redirect_uri']}?{urlencode({'code': codigo, 'state': p['state']})}"

    def responder(self, pedido: httpx2.Request) -> httpx2.Response:
        self.pedidos += 1
        if self.fora_do_ar:
            raise httpx2.ConnectError("sem rede")
        if pedido.method == "GET":
            quem = self.tokens.get(pedido.headers["authorization"].removeprefix("Bearer "))
            return httpx2.Response(200, json=self.perfis[quem]) if quem else httpx2.Response(401)
        dados = {k: v[0] for k, v in parse_qs(pedido.content.decode()).items()}
        emitido = self.codigos.pop(dados["code"], None)
        aceito = (
            emitido
            and dados["client_secret"] == f"segredo-{emitido['quem']}"
            and dados["client_id"] == emitido["client_id"]
            and dados["redirect_uri"] == emitido["redirect_uri"]
            and desafio(dados["code_verifier"]) == emitido["code_challenge"]
        )
        if not aceito:
            return httpx2.Response(200, content=json.dumps({"error": "bad_verification_code"}))
        token = secrets.token_hex(8)
        self.tokens[token] = emitido["quem"]
        return httpx2.Response(200, json={"access_token": token, "token_type": "bearer"})


@pytest.fixture(scope="session")
def motor():
    config = configurar()
    alembic = ConfigAlembic(str(Path(__file__).parent.parent / "alembic.ini"))
    alembic.attributes["banco_url"] = config.banco_url.get_secret_value()
    # Vai, volta e vai: a migração de volta também precisa funcionar.
    command.upgrade(alembic, "head")
    command.downgrade(alembic, "base")
    command.upgrade(alembic, "head")
    command.check(alembic)  # falha se os modelos mudarem sem uma migração
    motor = create_engine(config.banco_url.get_secret_value())
    yield motor
    motor.dispose()


@pytest.fixture
def banco(motor):
    with motor.begin() as conexao:
        conexao.execute(text("truncate " + ", ".join(Base.metadata.tables)))
    return motor


@pytest.fixture
def falso() -> ProvedorFalso:
    return ProvedorFalso()


@pytest.fixture
def navegador(banco, falso):
    """Cria navegadores, cada um com os próprios cookies."""
    config = configurar()
    app = criar_app(config, provedores_ligados(config), httpx2.Client(transport=httpx2.MockTransport(falso.responder)))
    abertos = []

    def abrir() -> TestClient:
        cliente = TestClient(app, base_url=API, headers={"Origin": SITE}, follow_redirects=False)
        abertos.append(cliente)
        return cliente

    with TestClient(app):  # liga e desliga a api, fechando as conexões
        yield abrir
    for cliente in abertos:
        cliente.close()


@pytest.fixture
def entrar(navegador, falso):
    def _entrar(provedor: str = "github", cliente: TestClient | None = None, voltar: str = "/") -> TestClient:
        cliente = cliente or navegador()
        ida = cliente.get(f"/entrar/{provedor}", params={"voltar": voltar})
        volta = cliente.get(falso.autorizar(ida.headers["location"]))
        assert volta.headers["location"].endswith("?entrada=ok")
        return cliente

    return _entrar
