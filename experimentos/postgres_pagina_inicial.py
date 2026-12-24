"""Página inicial de uma rede social: juntar na hora ou deixar pronta. Cria e apaga as tabelas post, follow e feed.
A social network's home page: join on read, or keep it ready."""
import os, time
import psycopg

destino = os.environ["D"]  # ex.: "dbname=exp"
POSTS, AUTORES = 2_000_000, 20_000


def mediana(c, sql, args, n=15):
    tempos = []
    for _ in range(n):
        t = time.perf_counter()
        c.execute(sql, args).fetchall()
        tempos.append(time.perf_counter() - t)
    return sorted(tempos)[n // 2] * 1000


with psycopg.connect(destino, autocommit=True) as c:
    c.execute("DROP TABLE IF EXISTS post, follow, feed")
    c.execute("CREATE TABLE post (id BIGINT PRIMARY KEY, author INT)")
    c.execute("CREATE TABLE follow (owner INT, author INT, PRIMARY KEY (owner, author))")
    c.execute("CREATE TABLE feed (owner INT, post BIGINT, PRIMARY KEY (owner, post))")
    c.execute("INSERT INTO post SELECT n, 1 + (random() * %s)::int FROM generate_series(1, %s) n", [AUTORES - 1, POSTS])
    c.execute("CREATE INDEX ON post (author, id DESC)")
    for dono, segue in ((1, 20), (2, 200), (3, 2000)):
        c.execute("INSERT INTO follow SELECT %s, n FROM generate_series(1, %s) n", [dono, segue])
    c.execute("INSERT INTO feed SELECT f.owner, p.id FROM follow f CROSS JOIN LATERAL (SELECT id FROM post WHERE author = f.author ORDER BY id DESC LIMIT 800) p")
    c.execute("VACUUM ANALYZE")

    print("read the 40 newest posts")
    for dono, segue in ((1, 20), (2, 200), (3, 2000)):
        juntar = mediana(c, "SELECT p.id FROM post p JOIN follow f ON f.author = p.author WHERE f.owner = %s ORDER BY p.id DESC LIMIT 40", [dono])
        pronta = mediana(c, "SELECT post FROM feed WHERE owner = %s ORDER BY post DESC LIMIT 40", [dono])
        print(f"  follows {segue:>5}   join {juntar:6.1f} ms   ready list {pronta:4.1f} ms")

    print("publish one post")
    for seguidores in (100, 10_000, 1_000_000):
        t = time.perf_counter()
        c.execute("INSERT INTO feed SELECT 100 + n, %s FROM generate_series(1, %s) n", [POSTS + seguidores, seguidores])
        print(f"  followers {seguidores:>9,}   {(time.perf_counter() - t) * 1000:8.1f} ms")
    c.execute("DROP TABLE post, follow, feed")
