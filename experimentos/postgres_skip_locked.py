"""Quatro trabalhadores pedem uma tarefa no mesmo instante. Cria e apaga a tabela `job`: use um banco só para isso.
Four workers ask for a job at the same instant."""
import os, threading, time
import psycopg

destino = os.environ["D"]  # ex.: "dbname=exp"
ESCOLHE = "SELECT id FROM job WHERE status = 'todo' ORDER BY id LIMIT 1"


def rodada(final):
    with psycopg.connect(destino, autocommit=True) as c:
        c.execute("DROP TABLE IF EXISTS job")
        c.execute("CREATE TABLE job (id INT PRIMARY KEY, status TEXT)")
        c.execute("INSERT INTO job SELECT n, 'todo' FROM generate_series(1, 4) n")
    feitos, juntos = [], threading.Barrier(4)

    def trabalhador(n):
        with psycopg.connect(destino) as c:
            juntos.wait()
            inicio = time.perf_counter()
            tarefa = c.execute(ESCOLHE + final).fetchone()[0]
            time.sleep(0.3)  # segura a transação aberta
            c.execute("UPDATE job SET status = 'doing' WHERE id = %s", [tarefa])
            c.commit()
            feitos.append((n, tarefa, time.perf_counter() - inicio))

    fios = [threading.Thread(target=trabalhador, args=(n,)) for n in range(1, 5)]
    for f in fios: f.start()
    for f in fios: f.join()
    print(final.strip() or "SELECT")
    for n, tarefa, tempo in sorted(feitos):
        print(f"  worker {n}  job {tarefa}  {tempo:.1f} s")


for final in ("", " FOR UPDATE", " FOR UPDATE SKIP LOCKED"):
    rodada(final)
with psycopg.connect(destino) as c:
    c.execute("DROP TABLE job")
