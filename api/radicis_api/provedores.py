"""Quem confirma a identidade: GitHub e Google. Pede o mínimo: nem e-mail, nem acesso a repositório."""

import base64
import hashlib
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any
from urllib.parse import urlencode

import httpx2

from .config import Config


class FalhaNoProvedor(Exception):
    pass


@dataclass(frozen=True)
class Pessoa:
    """`sujeito` é o número que o provedor nunca troca. Nome e e-mail mudam, então não identificam ninguém."""

    sujeito: str
    nome: str


def _pessoa_github(d: dict[str, Any]) -> Pessoa:
    return Pessoa(sujeito=str(int(d["id"])), nome=d.get("name") or d["login"])


def _pessoa_google(d: dict[str, Any]) -> Pessoa:
    return Pessoa(sujeito=str(d["sub"]), nome=d.get("name") or "")


@dataclass(frozen=True)
class Provedor:
    nome: str
    client_id: str
    client_secret: str
    autorizar: str
    token: str
    perfil: str
    escopo: str
    ler_pessoa: Callable[[dict[str, Any]], Pessoa]

    def endereco_de_entrada(self, retorno: str, estado: str, verificador: str) -> str:
        parametros = {
            "client_id": self.client_id,
            "redirect_uri": retorno,
            "response_type": "code",
            "state": estado,
            "code_challenge": desafio(verificador),
            "code_challenge_method": "S256",
            # Deixa a pessoa escolher a conta, em vez de entrar direto com a que está aberta.
            "prompt": "select_account",
        }
        if self.escopo:
            parametros["scope"] = self.escopo
        return f"{self.autorizar}?{urlencode(parametros)}"

    def identificar(self, http: httpx2.Client, codigo: str, verificador: str, retorno: str) -> Pessoa:
        """Troca o código por um token, lê quem é a pessoa e joga o token fora."""
        try:
            resposta = http.post(
                self.token,
                data={
                    "grant_type": "authorization_code",
                    "client_id": self.client_id,
                    "client_secret": self.client_secret,
                    "code": codigo,
                    "code_verifier": verificador,
                    "redirect_uri": retorno,
                },
                headers={"Accept": "application/json"},
            )
            resposta.raise_for_status()
            # O GitHub responde 200 também no erro. Sem access_token, falha aqui.
            token = resposta.json()["access_token"]
            perfil = http.get(self.perfil, headers={"Authorization": f"Bearer {token}", "Accept": "application/json"})
            perfil.raise_for_status()
            return self.ler_pessoa(perfil.json())
        except (httpx2.HTTPError, KeyError, TypeError, ValueError) as erro:
            # Só o tipo do erro: a mensagem pode carregar o código ou o token.
            raise FalhaNoProvedor(f"{self.nome}: {type(erro).__name__}") from None


def desafio(verificador: str) -> str:
    """PKCE, método S256."""
    resumo = hashlib.sha256(verificador.encode()).digest()
    return base64.urlsafe_b64encode(resumo).rstrip(b"=").decode()


def provedores_ligados(config: Config) -> dict[str, Provedor]:
    ligados: dict[str, Provedor] = {}
    if config.github_client_id and config.github_client_secret:
        ligados["github"] = Provedor(
            nome="github",
            client_id=config.github_client_id,
            client_secret=config.github_client_secret.get_secret_value(),
            autorizar="https://github.com/login/oauth/authorize",
            token="https://github.com/login/oauth/access_token",  # noqa: S106
            perfil="https://api.github.com/user",
            escopo="",
            ler_pessoa=_pessoa_github,
        )
    if config.google_client_id and config.google_client_secret:
        ligados["google"] = Provedor(
            nome="google",
            client_id=config.google_client_id,
            client_secret=config.google_client_secret.get_secret_value(),
            autorizar="https://accounts.google.com/o/oauth2/v2/auth",
            token="https://oauth2.googleapis.com/token",  # noqa: S106
            perfil="https://openidconnect.googleapis.com/v1/userinfo",
            escopo="openid profile",
            ler_pessoa=_pessoa_google,
        )
    return ligados
