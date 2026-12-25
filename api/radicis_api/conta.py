"""O que a pessoa faz com a conta dela: ver, sincronizar, baixar e apagar."""

from datetime import datetime
from uuid import UUID

from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel, ConfigDict

from . import progresso
from .entrada import Banco, Configurada, ContaAtual, ContaDaPagina, ContaOuNada, Provedores, tirar_cookie

rotas = APIRouter()


class ContaPublica(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: UUID
    nome: str
    provedor: str


class Situacao(BaseModel):
    conta: ContaPublica | None
    provedores: list[str]


class Copia(BaseModel):
    provedor: str
    identificador_no_provedor: str
    nome: str
    criada_em: datetime
    estudo: progresso.Estudo


@rotas.get("/conta")
def ver(conta: ContaOuNada, provedores: Provedores) -> Situacao:
    """A primeira pergunta do site: quem está aqui, e por onde dá para entrar."""
    return Situacao(conta=ContaPublica.model_validate(conta) if conta else None, provedores=list(provedores))


@rotas.post("/progresso")
def sincronizar(estudo: progresso.Estudo, conta: ContaDaPagina, banco: Banco) -> progresso.Estudo:
    """Recebe o que mudou no navegador e devolve tudo já junto. Repetir o mesmo envio não muda nada."""
    try:
        return progresso.juntar(banco, conta.id, estudo)
    except progresso.CheioDemais:
        raise HTTPException(413, "Progresso acima do limite por conta.") from None


@rotas.get("/conta/dados")
def baixar(resposta: Response, conta: ContaAtual, banco: Banco) -> Copia:
    resposta.headers["Content-Disposition"] = 'attachment; filename="radicis-meus-dados.json"'
    return Copia(
        provedor=conta.provedor,
        identificador_no_provedor=conta.sujeito,
        nome=conta.nome,
        criada_em=conta.criada_em,
        estudo=progresso.ler(banco, conta.id),
    )


@rotas.delete("/conta", status_code=204)
def apagar(resposta: Response, config: Configurada, conta: ContaDaPagina, banco: Banco) -> None:
    banco.delete(conta)
    tirar_cookie(resposta, config, "sessao")
