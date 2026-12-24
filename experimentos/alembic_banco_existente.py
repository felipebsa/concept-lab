"""Pôr migrações em um banco que já existia. Precisa só de `pip install alembic`: usa SQLite em uma pasta temporária.
Adding migrations to a database that already existed."""
import logging, tempfile
from pathlib import Path

from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect, text

logging.disable(logging.CRITICAL)
MODELO = '''from alembic import op
import sqlalchemy as sa
revision, down_revision = {rev!r}, {ant!r}
def upgrade():
    {corpo}
'''


def estado(url):
    e = create_engine(url)
    with e.connect() as c:
        tabelas = inspect(c).get_table_names()
        colunas = [x["name"] for x in inspect(c).get_columns("clients")] if "clients" in tabelas else "-"
        versao = c.execute(text("SELECT version_num FROM alembic_version")).scalar() if "alembic_version" in tabelas else None
        linhas = c.execute(text("SELECT count(*) FROM clients")).scalar() if "clients" in tabelas else "-"
    e.dispose()
    return f"clients{colunas}  rows={linhas}  version={versao}"


with tempfile.TemporaryDirectory() as pasta:
    p = Path(pasta)
    (p / "versions").mkdir()
    (p / "env.py").write_text(
        "from alembic import context\nfrom sqlalchemy import create_engine\n"
        "e = create_engine(context.config.get_main_option('sqlalchemy.url'))\n"
        "with e.connect() as c:\n    context.configure(connection=c)\n"
        "    with context.begin_transaction(): context.run_migrations()\n    c.commit()\ne.dispose()\n")
    (p / "versions" / "a1.py").write_text(MODELO.format(rev="a1", ant=None, corpo="op.create_table('clients', sa.Column('id', sa.Integer), sa.Column('name', sa.String))"))
    (p / "versions" / "a2.py").write_text(MODELO.format(rev="a2", ant="a1", corpo="op.add_column('clients', sa.Column('phone', sa.String))"))

    def banco(nome, ja_existia):
        url = f"sqlite:///{p / nome}"
        if ja_existia:
            e = create_engine(url)
            with e.begin() as c:
                c.execute(text("CREATE TABLE clients (id INTEGER, name VARCHAR)"))
                c.execute(text("INSERT INTO clients VALUES (1, 'Ana'), (2, 'Bia')"))
            e.dispose()
        cfg = Config()
        cfg.set_main_option("script_location", str(p))
        cfg.set_main_option("sqlalchemy.url", url)
        cfg.set_main_option("path_separator", "os")
        return url, cfg

    def roda(rotulo, acao, url):
        try:
            acao()
            print(f"$ alembic {rotulo}\n  ok")
        except Exception as erro:
            print(f"$ alembic {rotulo}\n  {str(erro.__cause__ or erro).splitlines()[0]}")
        print("  " + estado(url))

    for titulo, existia, passos in [
        ("existing database, straight to upgrade", True, ["upgrade head"]),
        ("existing database, stamp first", True, ["stamp a1", "upgrade head"]),
        ("empty database", False, ["upgrade head"]),
    ]:
        url, cfg = banco(titulo.replace(" ", "_").replace(",", "") + ".db", existia)
        print(f"# {titulo}")
        for passo in passos:
            nome, alvo = passo.split()
            roda(passo, lambda: getattr(command, nome)(cfg, alvo), url)
