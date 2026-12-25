"""Junta o progresso do navegador com o da conta. As regras são as mesmas de src/scripts/aprendizado/juntar.ts:
o registro mais novo vence, e os contadores de acertos e erros nunca diminuem."""

import time
from typing import Annotated, Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, StringConstraints
from pydantic.alias_generators import to_camel
from sqlalchemy import case, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from .modelos import Progresso, Revisao

# Bem acima do que o site tem hoje. Existe para uma conta não encher o banco.
MAXIMO = 5000
INTEIRO = 2**31 - 1
ULTIMA_DATA = 8_640_000_000_000_000  # a maior data que o JavaScript representa

Conceito = Annotated[str, StringConstraints(pattern=r"^[a-z0-9][a-z0-9-]*$", max_length=120)]
Pergunta = Annotated[str, StringConstraints(pattern=r"^[a-z0-9][A-Za-z0-9:._/#-]*$", max_length=160)]
Quantidade = Annotated[int, Field(ge=0, le=INTEIRO)]
Instante = Annotated[int, Field(ge=0, le=ULTIMA_DATA)]


class _Do_site(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, extra="forbid", from_attributes=True)


class Registro(_Do_site):
    estudado: bool
    acertos: Quantidade
    erros: Quantidade
    ultima_certa: bool | None
    atualizado: Instante


class Cartao(_Do_site):
    caixa: Annotated[int, Field(ge=0, le=20)]
    vence: Instante
    quando: Instante


class Estudo(_Do_site):
    conceitos: Annotated[dict[Conceito, Registro], Field(max_length=MAXIMO)] = {}
    revisao: Annotated[dict[Pergunta, Cartao], Field(max_length=MAXIMO)] = {}


class CheioDemais(Exception):
    pass


def ler(banco: Session, conta: UUID) -> Estudo:
    conceitos = banco.scalars(select(Progresso).where(Progresso.conta_id == conta))
    revisao = banco.scalars(select(Revisao).where(Revisao.conta_id == conta))
    return Estudo(
        conceitos={p.conceito: Registro.model_validate(p) for p in conceitos},
        revisao={r.pergunta: Cartao.model_validate(r) for r in revisao},
    )


def juntar(banco: Session, conta: UUID, chegou: Estudo) -> Estudo:
    """Uma instrução por tabela e em ordem fixa: duas abas enviando juntas não se atropelam nem se travam."""
    agora = int(time.time() * 1000)
    if chegou.conceitos:
        linhas: list[dict[str, Any]] = [
            # Relógio adiantado no aparelho não pode fazer o registro vencer para sempre.
            {"conta_id": conta, "conceito": c, **r.model_dump(), "atualizado": min(r.atualizado, agora)}
            for c, r in sorted(chegou.conceitos.items())
        ]
        novo = insert(Progresso).values(linhas)
        mais_novo = novo.excluded.atualizado > Progresso.atualizado
        banco.execute(
            novo.on_conflict_do_update(
                index_elements=[Progresso.conta_id, Progresso.conceito],
                set_={
                    "estudado": case((mais_novo, novo.excluded.estudado), else_=Progresso.estudado),
                    "ultima_certa": case((mais_novo, novo.excluded.ultima_certa), else_=Progresso.ultima_certa),
                    "acertos": func.greatest(novo.excluded.acertos, Progresso.acertos),
                    "erros": func.greatest(novo.excluded.erros, Progresso.erros),
                    "atualizado": func.greatest(novo.excluded.atualizado, Progresso.atualizado),
                },
            )
        )
    if chegou.revisao:
        linhas = [
            {"conta_id": conta, "pergunta": p, **c.model_dump(), "quando": min(c.quando, agora)}
            for p, c in sorted(chegou.revisao.items())
        ]
        novo = insert(Revisao).values(linhas)
        banco.execute(
            novo.on_conflict_do_update(
                index_elements=[Revisao.conta_id, Revisao.pergunta],
                set_={"caixa": novo.excluded.caixa, "vence": novo.excluded.vence, "quando": novo.excluded.quando},
                where=novo.excluded.quando > Revisao.quando,
            )
        )
    tudo = ler(banco, conta)
    if len(tudo.conceitos) > MAXIMO or len(tudo.revisao) > MAXIMO:
        raise CheioDemais
    return tudo
