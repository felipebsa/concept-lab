"""Gravar cada lance ou esperar 30 s de silêncio? O relógio é simulado, então roda em um instante.
Save every move, or wait for 30 s of silence? The clock is simulated, so it runs in an instant.

A regra de espera é a do Lichess (GameProxy.scala), reescrita com as nossas palavras:
cada lance cancela a gravação marcada e marca outra; o fim da partida grava na hora."""


def play(seconds_per_move, moves, wait, crash_after=None):
    writes = saved = 0
    for move in range(1, moves + 1):
        if move == moves or wait == 0:  # último lance ou modo sem espera / last move, or no waiting
            writes, saved = writes + 1, move
        elif crash_after == move:       # caiu logo depois do lance / crashed right after the move
            return writes, move - saved
        elif seconds_per_move >= wait:  # deu tempo de gravar antes do próximo / quiet long enough
            writes, saved = writes + 1, move
    return writes, 0


for name, pace in (("fast game, 3 s per move", 3), ("slow game, 45 s per move", 45)):
    print(name)
    for label, wait in (("save every move", 0), ("wait for 30 s of silence", 30)):
        writes, _ = play(pace, 80, wait)
        _, lost = play(pace, 80, wait, crash_after=60)
        print(f"  {label:<25} {writes:>2} writes   crash after move 60 loses {lost:>2}")
