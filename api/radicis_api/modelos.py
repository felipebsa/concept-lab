from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import BigInteger, DateTime, ForeignKey, Index, MetaData, String, UniqueConstraint, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    metadata = MetaData(
        naming_convention={
            "pk": "pk_%(table_name)s",
            "fk": "fk_%(table_name)s_%(column_0_name)s",
            "uq": "uq_%(table_name)s_%(column_0_N_name)s",
            "ix": "ix_%(table_name)s_%(column_0_N_name)s",
        }
    )


def _da_conta(**opcoes) -> Mapped[UUID]:
    # Apagar a conta apaga tudo dela, no banco, sem depender de o código lembrar de cada tabela.
    return mapped_column(ForeignKey("conta.id", ondelete="CASCADE"), **opcoes)


class Conta(Base):
    """Uma por identidade. Quem entra com GitHub e depois com Google tem duas contas: juntar pelo e-mail
    permitiria tomar a conta de outra pessoa."""

    __tablename__ = "conta"
    __table_args__ = (UniqueConstraint("provedor", "sujeito"),)

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    provedor: Mapped[str] = mapped_column(String(20))
    sujeito: Mapped[str] = mapped_column(String(255))
    nome: Mapped[str] = mapped_column(String(80))
    criada_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Sessao(Base):
    """Guarda só o resumo do token: quem ler o banco não consegue entrar como ninguém."""

    __tablename__ = "sessao"
    __table_args__ = (Index(None, "conta_id"), Index(None, "expira_em"))

    resumo: Mapped[bytes] = mapped_column(primary_key=True)
    conta_id: Mapped[UUID] = _da_conta()
    expira_em: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class Progresso(Base):
    """O mesmo `Registro` de src/scripts/aprendizado/progresso.ts. Datas em milissegundos, como no navegador."""

    __tablename__ = "progresso"

    conta_id: Mapped[UUID] = _da_conta(primary_key=True)
    conceito: Mapped[str] = mapped_column(String(120), primary_key=True)
    estudado: Mapped[bool]
    acertos: Mapped[int]
    erros: Mapped[int]
    ultima_certa: Mapped[bool | None]
    atualizado: Mapped[int] = mapped_column(BigInteger)


class Revisao(Base):
    """O mesmo `Cartao` de src/scripts/aprendizado/revisao.ts."""

    __tablename__ = "revisao"

    conta_id: Mapped[UUID] = _da_conta(primary_key=True)
    pergunta: Mapped[str] = mapped_column(String(160), primary_key=True)
    caixa: Mapped[int]
    vence: Mapped[int] = mapped_column(BigInteger)
    quando: Mapped[int] = mapped_column(BigInteger)
