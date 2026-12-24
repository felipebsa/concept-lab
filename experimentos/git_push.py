"""Duas pessoas enviam para a mesma branch. Só Git e Python; tudo em uma pasta temporária.
Two people push to the same branch. Just Git and Python, in a temporary folder."""
import os, re, subprocess, tempfile
from pathlib import Path

env = {**os.environ, "GIT_CONFIG_GLOBAL": os.devnull, "GIT_CONFIG_SYSTEM": os.devnull, "LC_ALL": "C",
       "GIT_AUTHOR_DATE": "2026-01-01T00:00:00Z", "GIT_COMMITTER_DATE": "2026-01-01T00:00:00Z"}


def git(pasta, *args):
    quem = pasta.name
    ident = {f"GIT_{p}_{c}": v for p in ("AUTHOR", "COMMITTER") for c, v in (("NAME", quem), ("EMAIL", f"{quem}@example.com"))}
    r = subprocess.run(["git", *args], cwd=pasta, env={**env, **ident}, capture_output=True, text=True)
    return r.stdout.strip() + r.stderr.strip()


def commit(pasta, texto):
    (pasta / f"{texto}.txt").write_text(texto + "\n")
    git(pasta, "add", "."); git(pasta, "commit", "-m", texto)


def mostra(pasta, *args):
    linha = [x.strip() for x in git(pasta, *args).splitlines() if re.search(r"rejected|->", x)][0]
    print(f"{pasta.name:<4} git {' '.join(args)}\n     {re.sub(r'^[! +*]+', '', linha)}")
    print("     server:", " <- ".join(git(raiz / "server.git", "log", "--reverse", "--format=%s", "main").split("\n")))


with tempfile.TemporaryDirectory() as t:
    raiz = Path(t)
    git(raiz, "init", "--bare", "-b", "main", "server.git")
    for nome in ("ana", "bia"):
        git(raiz, "clone", "server.git", nome)
    ana, bia = raiz / "ana", raiz / "bia"
    git(ana, "checkout", "-b", "main")
    commit(ana, "start"); git(ana, "push", "-u", "origin", "main")
    git(bia, "pull", "origin", "main"); git(bia, "checkout", "main")

    commit(ana, "ana"); commit(bia, "bia")
    mostra(ana, "push", "origin", "main")
    mostra(bia, "push", "origin", "main")
    mostra(bia, "push", "--force-with-lease", "origin", "main")
    mostra(bia, "push", "--force", "origin", "main")

    print("\nsame content, two files")
    commit(ana, "x"); (ana / "copy.txt").write_text("x\n"); git(ana, "add", ".")
    for linha in git(ana, "ls-files", "-s", "copy.txt", "x.txt").splitlines():
        print("    ", linha.split()[1], linha.split()[-1])
