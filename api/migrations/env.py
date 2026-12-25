from alembic import context
from sqlalchemy import NullPool, create_engine

from radicis_api.config import Config
from radicis_api.modelos import Base

# Os testes passam o endereço por atributo. No uso normal, vem do ambiente.
endereco = context.config.attributes.get("banco_url") or Config().banco_url.get_secret_value()

with create_engine(endereco, poolclass=NullPool).connect() as conexao:
    context.configure(connection=conexao, target_metadata=Base.metadata)
    with context.begin_transaction():
        context.run_migrations()
