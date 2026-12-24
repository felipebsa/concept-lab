"""Duas conexões no mesmo arquivo, em modo WAL. Só biblioteca padrão. / Two connections to one file, in WAL mode."""
import sqlite3, tempfile, os

with tempfile.TemporaryDirectory() as pasta:
    def conectar():
        return sqlite3.connect(os.path.join(pasta, "banco.db"), isolation_level=None, timeout=0)

    a, b = conectar(), conectar()

    def roda(nome, conexao, sql):
        try:
            linha = conexao.execute(sql).fetchone()
            resultado = linha[0] if linha else "ok"
        except sqlite3.OperationalError as erro:
            resultado = erro.sqlite_errorname
        print(f"{nome}  {sql:<42} {resultado}")

    a.execute("PRAGMA journal_mode = WAL")
    a.execute("CREATE TABLE account (balance INT)")
    a.execute("INSERT INTO account VALUES (100)")

    roda("A", a, "BEGIN")
    roda("A", a, "SELECT balance FROM account")
    roda("B", b, "UPDATE account SET balance = 70")
    roda("A", a, "SELECT balance FROM account")
    roda("A", a, "UPDATE account SET balance = balance - 10")
    roda("A", a, "ROLLBACK")
    roda("A", a, "BEGIN IMMEDIATE")
    roda("B", b, "BEGIN IMMEDIATE")
    roda("A", a, "UPDATE account SET balance = balance - 10")
    roda("A", a, "COMMIT")
    roda("B", b, "SELECT balance FROM account")
    a.close(); b.close()
