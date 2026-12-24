"""KEYS e SCAN com outro cliente mandando PING sem parar. Só biblioteca padrão. / KEYS and SCAN while another client keeps sending PING.
Use um Redis só para isso:
  redis-server --port 6399 --save "" --enable-debug-command local
  redis-cli -p 6399 debug populate 3000000 key 10"""
import socket, threading, time

PORTA = 6399


class Cliente:
    def __init__(self):
        self.s = socket.create_connection(("127.0.0.1", PORTA))
        self.s.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)

    def manda(self, comando):
        self.s.sendall(comando.encode() + b"\r\n")
        return self.s.recv(4096).split(b"\r\n")


def mede(nome, trabalho):
    esperas, fim = [], threading.Event()

    def vizinho():
        c = Cliente()
        while not fim.is_set():
            t = time.perf_counter()
            c.manda("PING")
            esperas.append(time.perf_counter() - t)
            time.sleep(0.001)

    fio = threading.Thread(target=vizinho)
    fio.start()
    time.sleep(0.2)
    t = time.perf_counter()
    chamadas = trabalho(Cliente())
    total = time.perf_counter() - t
    fim.set()
    fio.join()
    print(f"{nome}  total {total * 1000:5.0f} ms  calls {chamadas:5}  worst PING {max(esperas) * 1000:6.1f} ms")


def keys(c):
    c.manda("KEYS nothing*")
    return 1


def scan(c):
    cursor, n = "0", 0
    while True:
        cursor, n = c.manda(f"SCAN {cursor} MATCH nothing* COUNT 1000")[2].decode(), n + 1
        if cursor == "0":
            return n


for _ in range(2):
    mede("KEYS", keys)
    mede("SCAN", scan)
