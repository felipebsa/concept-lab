"""Configuração, toda por variável de ambiente. Um erro aqui impede a api de subir, em vez de falhar no login."""

from urllib.parse import urlsplit

from pydantic import SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

LOCAIS = {"localhost", "127.0.0.1"}


class Config(BaseSettings):
    # hide_input_in_errors: sem isso, o erro que impede a api de subir escreveria os segredos no registro da hospedagem.
    model_config = SettingsConfigDict(env_file=".env", env_ignore_empty=True, extra="ignore", hide_input_in_errors=True)

    banco_url: SecretStr
    site_url: str
    api_url: str

    github_client_id: str | None = None
    github_client_secret: SecretStr | None = None
    google_client_id: str | None = None
    google_client_secret: SecretStr | None = None

    @field_validator("banco_url")
    @classmethod
    def _usar_psycopg(cls, valor: SecretStr) -> SecretStr:
        # As hospedagens entregam postgres:// ou postgresql://. O SQLAlchemy precisa saber qual driver usar.
        endereco = valor.get_secret_value()
        for prefixo in ("postgres://", "postgresql://"):
            if endereco.startswith(prefixo):
                return SecretStr("postgresql+psycopg://" + endereco.removeprefix(prefixo))
        return valor

    @field_validator("site_url", "api_url")
    @classmethod
    def _so_a_origem(cls, valor: str) -> str:
        partes = urlsplit(valor)
        if partes.scheme != "https" and not (partes.scheme == "http" and partes.hostname in LOCAIS):
            raise ValueError("precisa ser https (http só em localhost)")
        # O navegador envia a origem em minúsculas e sem barra no fim, e a comparação é exata.
        origem = f"{partes.scheme}://{partes.netloc}".lower()
        if valor.rstrip("/").lower() != origem:
            raise ValueError("precisa ser só a origem, sem caminho. Exemplo: https://radicis.felipebsa.com.br")
        return origem

    @model_validator(mode="after")
    def _chaves_aos_pares(self) -> "Config":
        for nome in ("github", "google"):
            if bool(getattr(self, f"{nome}_client_id")) != bool(getattr(self, f"{nome}_client_secret")):
                raise ValueError(f"{nome}: preencha o client_id e o client_secret, ou nenhum dos dois")
        return self

    @property
    def cookie_seguro(self) -> bool:
        return self.api_url.startswith("https://")
