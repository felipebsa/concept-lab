"""O roteiro do sqlite_wal.py no PostgreSQL. Cria e apaga a tabela `account`: use um banco só para isso. / Same script on PostgreSQL."""
import os, psycopg

destino = os.environ["D"]  # ex.: "dbname=exp"
with psycopg.connect(destino) as a, psycopg.connect(destino, autocommit=True) as b:
    b.execute("DROP TABLE IF EXISTS account")
    b.execute("CREATE TABLE account (balance INT)")
    b.execute("INSERT INTO account VALUES (100)")
    for nivel in ("READ COMMITTED", "REPEATABLE READ"):
        print(nivel)
        b.execute("UPDATE account SET balance = 100")
        a.execute(f"SET TRANSACTION ISOLATION LEVEL {nivel}")
        print("  A reads", a.execute("SELECT balance FROM account").fetchone()[0])
        b.execute("UPDATE account SET balance = 70")
        print("  B sets balance = 70")
        try:
            a.execute("UPDATE account SET balance = balance - 10")
            a.commit()
            print("  A subtracts 10: ok, final", b.execute("SELECT balance FROM account").fetchone()[0])
        except psycopg.errors.SerializationFailure as erro:
            a.rollback()
            print("  A subtracts 10:", str(erro).splitlines()[0])
    b.execute("DROP TABLE account")
