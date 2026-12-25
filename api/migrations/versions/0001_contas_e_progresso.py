"""contas e progresso"""

import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "conta",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("provedor", sa.String(length=20), nullable=False),
        sa.Column("sujeito", sa.String(length=255), nullable=False),
        sa.Column("nome", sa.String(length=80), nullable=False),
        sa.Column("criada_em", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_conta")),
        sa.UniqueConstraint("provedor", "sujeito", name=op.f("uq_conta_provedor_sujeito")),
    )
    op.create_table(
        "progresso",
        sa.Column("conta_id", sa.Uuid(), nullable=False),
        sa.Column("conceito", sa.String(length=120), nullable=False),
        sa.Column("estudado", sa.Boolean(), nullable=False),
        sa.Column("acertos", sa.Integer(), nullable=False),
        sa.Column("erros", sa.Integer(), nullable=False),
        sa.Column("ultima_certa", sa.Boolean(), nullable=True),
        sa.Column("atualizado", sa.BigInteger(), nullable=False),
        sa.ForeignKeyConstraint(["conta_id"], ["conta.id"], name=op.f("fk_progresso_conta_id"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("conta_id", "conceito", name=op.f("pk_progresso")),
    )
    op.create_table(
        "revisao",
        sa.Column("conta_id", sa.Uuid(), nullable=False),
        sa.Column("pergunta", sa.String(length=160), nullable=False),
        sa.Column("caixa", sa.Integer(), nullable=False),
        sa.Column("vence", sa.BigInteger(), nullable=False),
        sa.Column("quando", sa.BigInteger(), nullable=False),
        sa.ForeignKeyConstraint(["conta_id"], ["conta.id"], name=op.f("fk_revisao_conta_id"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("conta_id", "pergunta", name=op.f("pk_revisao")),
    )
    op.create_table(
        "sessao",
        sa.Column("resumo", sa.LargeBinary(), nullable=False),
        sa.Column("conta_id", sa.Uuid(), nullable=False),
        sa.Column("expira_em", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["conta_id"], ["conta.id"], name=op.f("fk_sessao_conta_id"), ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("resumo", name=op.f("pk_sessao")),
    )
    op.create_index(op.f("ix_sessao_conta_id"), "sessao", ["conta_id"], unique=False)
    op.create_index(op.f("ix_sessao_expira_em"), "sessao", ["expira_em"], unique=False)


def downgrade() -> None:
    op.drop_index(op.f("ix_sessao_expira_em"), table_name="sessao")
    op.drop_index(op.f("ix_sessao_conta_id"), table_name="sessao")
    op.drop_table("sessao")
    op.drop_table("revisao")
    op.drop_table("progresso")
    op.drop_table("conta")
