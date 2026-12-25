"""Entrar e sair. O login é o fluxo de código do OAuth, com `state` e PKCE."""

import hashlib
import json
import logging
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated
from urllib.parse import quote, unquote, urlencode, urlsplit
from uuid import UUID

import httpx2
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import RedirectResponse
from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from .config import Config
from .modelos import Conta, Sessao
from .provedores import FalhaNoProvedor, Pessoa, Provedor

registro = logging.getLogger("radicis")
rotas = APIRouter()

DURACAO_SESSAO = timedelta(days=30)
DURACAO_ENTRADA = timedelta(minutes=10)


def pegar_config(pedido: Request) -> Config:
    return pedido.app.state.config


def pegar_provedores(pedido: Request) -> dict[str, Provedor]:
    return pedido.app.state.provedores


def pegar_http(pedido: Request) -> httpx2.Client:
    return pedido.app.state.http


def pegar_banco(pedido: Request):
    # Confirma ao terminar a rota, antes de a resposta sair. Se a rota falhar, desfaz tudo.
    with pedido.app.state.sessoes.begin() as banco:
        yield banco


Configurada = Annotated[Config, Depends(pegar_config)]
Provedores = Annotated[dict[str, Provedor], Depends(pegar_provedores)]
Http = Annotated[httpx2.Client, Depends(pegar_http)]
Banco = Annotated[Session, Depends(pegar_banco, scope="function")]


# Cookies


def _nome(config: Config, qual: str) -> str:
    # __Host- faz o navegador recusar o cookie se outro subdomínio de felipebsa.com.br tentar criá-lo.
    return f"__Host-radicis-{qual}" if config.cookie_seguro else f"radicis-{qual}"


def _por_cookie(resposta: Response, config: Config, qual: str, valor: str, duracao: timedelta) -> None:
    resposta.set_cookie(
        _nome(config, qual),
        valor,
        max_age=int(duracao.total_seconds()),
        path="/",
        secure=config.cookie_seguro,
        httponly=True,
        samesite="lax",
    )


def tirar_cookie(resposta: Response, config: Config, qual: str) -> None:
    resposta.delete_cookie(_nome(config, qual), path="/", secure=config.cookie_seguro, httponly=True, samesite="lax")


# Sessão


def _resumo(token: str) -> bytes:
    # O token tem 256 bits aleatórios, então um resumo rápido basta. Senha pediria argon2.
    return hashlib.sha256(token.encode()).digest()


def conta_ou_nada(pedido: Request, config: Configurada, banco: Banco) -> Conta | None:
    token = pedido.cookies.get(_nome(config, "sessao"))
    if not token:
        return None
    return banco.scalar(
        select(Conta).join(Sessao).where(Sessao.resumo == _resumo(token), Sessao.expira_em > datetime.now(UTC))
    )


def conta_atual(conta: Annotated[Conta | None, Depends(conta_ou_nada)]) -> Conta:
    if conta is None:
        raise HTTPException(401, "Entre na conta primeiro.")
    return conta


ContaOuNada = Annotated[Conta | None, Depends(conta_ou_nada)]
ContaAtual = Annotated[Conta, Depends(conta_atual)]


def conta_da_pagina(conta: UUID, atual: ContaAtual) -> Conta:
    """Em quem escreve, o site diz para qual conta. Uma aba antiga pode mostrar uma pessoa
    depois de outra ter entrado no mesmo navegador, e o cookie sozinho gravaria na conta errada."""
    if conta != atual.id:
        raise HTTPException(409, "Este navegador entrou em outra conta. Recarregue a página.")
    return atual


ContaDaPagina = Annotated[Conta, Depends(conta_da_pagina)]


def _encerrar(pedido: Request, config: Config, banco: Session) -> None:
    if token := pedido.cookies.get(_nome(config, "sessao")):
        banco.execute(delete(Sessao).where(Sessao.resumo == _resumo(token)))


def _abrir_sessao(banco: Session, provedor: str, pessoa: Pessoa) -> str:
    nome = " ".join(pessoa.nome.split())[:80]
    conta = banco.scalar(
        insert(Conta)
        .values(provedor=provedor, sujeito=pessoa.sujeito, nome=nome)
        .on_conflict_do_update(index_elements=[Conta.provedor, Conta.sujeito], set_={"nome": nome})
        .returning(Conta.id)
    )
    agora = datetime.now(UTC)
    banco.execute(delete(Sessao).where(Sessao.expira_em <= agora))
    token = secrets.token_urlsafe(32)
    banco.add(Sessao(resumo=_resumo(token), conta_id=conta, expira_em=agora + DURACAO_SESSAO))
    return token


# Rotas


def _de_volta(config: Config, caminho: str, resultado: str) -> RedirectResponse:
    """Volta sempre para o site: a origem vem da configuração, e só o caminho vem de fora."""
    caminho = urlsplit(caminho).path if caminho.startswith("/") and not caminho.startswith("//") else "/"
    destino = f"{config.site_url}{quote(unquote(caminho), safe='/')}?{urlencode({'entrada': resultado})}"
    return RedirectResponse(destino, status_code=303)


def _endereco_de_retorno(config: Config, provedor: str) -> str:
    return f"{config.api_url}/retorno/{provedor}"


@rotas.get("/entrar/{nome}")
def entrar(nome: str, config: Configurada, provedores: Provedores, voltar: str = "/") -> Response:
    provedor = provedores.get(nome)
    if provedor is None:
        raise HTTPException(404)
    estado, verificador = secrets.token_urlsafe(32), secrets.token_urlsafe(48)
    destino = provedor.endereco_de_entrada(_endereco_de_retorno(config, nome), estado, verificador)
    resposta = RedirectResponse(destino, status_code=303)
    tentativa = {"p": nome, "e": estado, "v": verificador, "c": voltar[:500]}
    _por_cookie(resposta, config, "entrada", quote(json.dumps(tentativa)), DURACAO_ENTRADA)
    return resposta


def _ler_tentativa(pedido: Request, config: Config, nome: str) -> dict[str, str] | None:
    try:
        tentativa = json.loads(unquote(pedido.cookies.get(_nome(config, "entrada"), "")))
        if tentativa["p"] == nome and all(isinstance(tentativa[c], str) for c in "evc"):
            return tentativa
    except (ValueError, KeyError, TypeError):
        pass
    return None


@rotas.get("/retorno/{nome}")
def retorno(
    nome: str,
    pedido: Request,
    config: Configurada,
    provedores: Provedores,
    http: Http,
    banco: Banco,
    code: str = "",
    state: str = "",
    error: str = "",
) -> Response:
    provedor = provedores.get(nome)
    if provedor is None:
        raise HTTPException(404)
    tentativa = _ler_tentativa(pedido, config, nome)
    # Sem o `state` guardado neste navegador, outra pessoa pode ter começado este login.
    if tentativa is None or not secrets.compare_digest(tentativa["e"].encode(), state.encode()):
        resposta = _de_volta(config, "/", "falhou")
    elif error or not code:
        resposta = _de_volta(config, tentativa["c"], "cancelada" if error == "access_denied" else "falhou")
    else:
        try:
            pessoa = provedor.identificar(http, code, tentativa["v"], _endereco_de_retorno(config, nome))
        except FalhaNoProvedor as falha:
            registro.warning("login não concluído: %s", falha)
            resposta = _de_volta(config, tentativa["c"], "falhou")
        else:
            _encerrar(pedido, config, banco)
            token = _abrir_sessao(banco, nome, pessoa)
            resposta = _de_volta(config, tentativa["c"], "ok")
            _por_cookie(resposta, config, "sessao", token, DURACAO_SESSAO)
    tirar_cookie(resposta, config, "entrada")
    return resposta


@rotas.post("/sair", status_code=204)
def sair(pedido: Request, resposta: Response, config: Configurada, banco: Banco) -> None:
    _encerrar(pedido, config, banco)
    tirar_cookie(resposta, config, "sessao")
