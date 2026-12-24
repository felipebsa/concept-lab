# Experimentos dos sistemas reais

Programas pequenos que comprovam o que as páginas de `/aprendizado/sistemas` dizem. Os tempos mudam de máquina para máquina; o certo e o errado, não.

- `python sqlite_wal.py`: só o Python 3.11 ou mais novo. O `npm test` confere se a saída é a publicada.
- `python git_push.py`, `python gravar_depois.py` e `node excalidraw_desempate.mjs`: nada para instalar. Também conferidos pelo `npm test`.
- `python fastapi_dono.py`: `pip install fastapi httpx`.
- `python redis_keys_scan.py`: um Redis só para isso; os dois comandos estão no começo do arquivo.
- `D="dbname=exp" python postgres_skip_locked.py` e `D="dbname=exp" python postgres_isolamento.py`: PostgreSQL e `pip install "psycopg[binary]"`. **Eles apagam e recriam as tabelas `job` e `account`**: use um banco vazio, só para isso.
- `python alembic_banco_existente.py`: `pip install alembic`. Usa SQLite em uma pasta temporária.
- `D="dbname=exp" python postgres_pagina_inicial.py`: PostgreSQL e `psycopg`. **Apaga e recria as tabelas `post`, `follow` e `feed`.**
