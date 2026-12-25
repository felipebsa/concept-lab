from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import httpx2
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from . import conta, entrada
from .config import Config
from .protecao import Protecao
from .provedores import Provedor, provedores_ligados


def criar_app(
    config: Config | None = None,
    provedores: dict[str, Provedor] | None = None,
    http: httpx2.Client | None = None,
) -> FastAPI:
    """`provedores` e `http` existem para os testes usarem um provedor falso."""
    config = config or Config()
    motor = create_engine(config.banco_url.get_secret_value(), pool_pre_ping=True)
    http = http or httpx2.Client(timeout=10)

    @asynccontextmanager
    async def vida(_: FastAPI) -> AsyncIterator[None]:
        yield
        http.close()
        motor.dispose()

    # Sem /docs: a api só serve ao site, e o contrato está no README.
    app = FastAPI(title="Radicis", lifespan=vida, openapi_url=None)
    app.state.config = config
    app.state.provedores = provedores_ligados(config) if provedores is None else provedores
    app.state.http = http
    app.state.sessoes = sessionmaker(motor)

    # O último adicionado roda primeiro: o CORS fica por fora, para o site conseguir ler também os erros.
    app.add_middleware(Protecao, origem=config.site_url)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[config.site_url],
        allow_credentials=True,
        allow_methods=["GET", "POST", "DELETE"],
        allow_headers=["Content-Type"],
        max_age=3600,
    )
    app.include_router(entrada.rotas)
    app.include_router(conta.rotas)

    @app.get("/saude")
    def saude() -> dict[str, str]:
        return {"estado": "ok"}

    return app
