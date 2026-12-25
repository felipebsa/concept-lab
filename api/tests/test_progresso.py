import json
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import pytest
from conftest import SITE
from sqlalchemy import func, select, table

from radicis_api import progresso
from radicis_api.modelos import Base

# Os mesmos casos rodam em tests/juntar.test.ts: o navegador e a api precisam chegar ao mesmo resultado.
CASOS = json.loads((Path(__file__).parents[2] / "tests/casos-juntar.json").read_text(encoding="utf-8"))


def reg(atualizado, estudado=False, acertos=0, erros=0, certa=None):
    return {"estudado": estudado, "acertos": acertos, "erros": erros, "ultimaCerta": certa, "atualizado": atualizado}


def da_conta(cliente, caminho):
    return f"{caminho}?conta={cliente.get('/conta').json()['conta']['id']}"


def enviar(cliente, conceitos=None, revisao=None):
    resposta = cliente.post(
        da_conta(cliente, "/progresso"), json={"conceitos": conceitos or {}, "revisao": revisao or {}}
    )
    assert resposta.status_code == 200, resposta.text
    return resposta.json()


def test_dois_aparelhos_se_juntam(entrar):
    casa, celular = entrar(), entrar()
    enviar(casa, {"sql-indice": reg(10, True, 3, 1, True)}, {"sql-indice:abc": {"caixa": 2, "vence": 90, "quando": 10}})
    tudo = enviar(celular, {"api-rest": reg(20, True)})
    assert tudo["conceitos"] == {"sql-indice": reg(10, True, 3, 1, True), "api-rest": reg(20, True)}
    assert tudo["revisao"] == {"sql-indice:abc": {"caixa": 2, "vence": 90, "quando": 10}}


def test_o_mais_novo_vence_e_os_contadores_nao_diminuem(entrar):
    cliente = entrar()
    enviar(cliente, {"a": reg(20, True, 5, 1, True)})
    assert enviar(cliente, {"a": reg(10, False, 2, 4, False)})["conceitos"]["a"] == reg(20, True, 5, 4, True)
    assert enviar(cliente, {"a": reg(30, False, 1, 0, None)})["conceitos"]["a"] == reg(30, False, 5, 4, None)


def test_revisao_antiga_nao_apaga_a_nova(entrar):
    cliente = entrar()
    nova, velha = {"caixa": 3, "vence": 99, "quando": 20}, {"caixa": 0, "vence": 5, "quando": 10}
    enviar(cliente, revisao={"a:1": nova})
    assert enviar(cliente, revisao={"a:1": velha})["revisao"] == {"a:1": nova}


@pytest.mark.parametrize("caso", CASOS, ids=lambda c: c["nome"])
def test_mesmas_regras_do_navegador(entrar, caso):
    cliente = entrar()
    enviar(cliente, **caso["antes"])
    assert enviar(cliente, **caso["chega"]) == caso["fica"]


def test_repetir_o_envio_nao_muda_nada(entrar):
    cliente = entrar()
    envio = {"a": reg(10, True, 1)}
    assert enviar(cliente, envio) == enviar(cliente, envio) == enviar(cliente)


def test_relogio_adiantado_nao_vence_para_sempre(entrar):
    futuro = int(time.time() * 1000) + 10**10
    guardado = enviar(entrar(), {"a": reg(futuro, True)}, {"a:1": {"caixa": 1, "vence": futuro, "quando": futuro}})
    assert guardado["conceitos"]["a"]["atualizado"] < futuro
    assert guardado["revisao"]["a:1"]["quando"] < futuro
    assert guardado["revisao"]["a:1"]["vence"] == futuro


def test_uma_conta_nao_ve_a_outra(entrar):
    ana, bruno = entrar("github"), entrar("google")
    enviar(ana, {"a": reg(10, True)})
    assert enviar(bruno)["conceitos"] == {}
    enviar(bruno, {"a": reg(99, False)})
    assert enviar(ana)["conceitos"]["a"]["estudado"] is True


def test_envios_ao_mesmo_tempo(entrar):
    clientes = [entrar() for _ in range(4)]
    conceitos = [f"c{i}" for i in range(50)]

    def enviar_um(n):
        ordem = conceitos if n % 2 else conceitos[::-1]
        return enviar(clientes[n % 4], {c: reg(n + 1, True, n) for c in ordem})

    with ThreadPoolExecutor(4) as grupo:
        list(grupo.map(enviar_um, range(20)))
    assert enviar(clientes[0])["conceitos"] == {c: reg(20, True, 19) for c in conceitos}


@pytest.mark.parametrize(
    "corpo",
    [
        {"conceitos": {"<script>": reg(1)}},
        {"conceitos": {"a": reg(-1)}},
        {"conceitos": {"a": reg(1, acertos=2**40)}},
        {"conceitos": {"a": {"estudado": True}}},
        {"conceitos": {"a": reg(1) | {"extra": 1}}},
        {"revisao": {"a": {"caixa": 1000, "vence": 1, "quando": 1}}},
        [],
    ],
)
def test_envio_estranho_e_recusado(entrar, corpo):
    cliente = entrar()
    assert cliente.post(da_conta(cliente, "/progresso"), json=corpo).status_code == 422


def test_limite_por_conta(entrar, monkeypatch):
    monkeypatch.setattr(progresso, "MAXIMO", 3)
    cliente = entrar()
    enviar(cliente, {c: reg(1) for c in "abc"})
    assert cliente.post(da_conta(cliente, "/progresso"), json={"conceitos": {"d": reg(1)}}).status_code == 413
    assert set(enviar(cliente)["conceitos"]) == set("abc")  # o envio recusado não deixa rastro


def test_envio_do_tamanho_maximo_cabe(entrar):
    conceitos = {f"conceito-{i}": reg(i, True, 1, 1, True) for i in range(progresso.MAXIMO)}
    assert enviar(entrar(), conceitos)["conceitos"] == conceitos


def test_corpo_gigante_e_recusado(entrar):
    cliente = entrar()
    pedacos = (b" " * 100_000 for _ in range(30))  # sem Content-Length
    resposta = cliente.post(
        da_conta(cliente, "/progresso"), content=pedacos, headers={"Content-Type": "application/json"}
    )
    assert resposta.status_code == 413
    assert resposta.headers["access-control-allow-origin"] == SITE


def test_baixar_e_apagar(entrar, banco):
    cliente, outro = entrar(), entrar("google")
    enviar(cliente, {"a": reg(10, True)}, {"a:1": {"caixa": 1, "vence": 2, "quando": 1}})
    enviar(outro, {"b": reg(10, True)})
    copia = cliente.get("/conta/dados")
    assert "attachment" in copia.headers["content-disposition"]
    assert copia.json()["identificador_no_provedor"] == "101"
    assert copia.json()["estudo"]["conceitos"] == {"a": reg(10, True)}

    segunda_sessao = entrar()
    assert cliente.delete(da_conta(cliente, "/conta")).status_code == 204
    assert segunda_sessao.get("/conta").json()["conta"] is None
    with banco.begin() as conexao:
        restante = {t: conexao.scalar(select(func.count()).select_from(table(t))) for t in Base.metadata.tables}
    assert restante == {"conta": 1, "sessao": 1, "progresso": 1, "revisao": 0}


def test_aba_antiga_nao_mexe_na_conta_de_quem_entrou_depois(entrar):
    cliente = entrar("github")
    progresso_da_ana, conta_da_ana = da_conta(cliente, "/progresso"), da_conta(cliente, "/conta")
    entrar("google", cliente)  # Bruno entra em outra aba do mesmo navegador
    assert cliente.post(progresso_da_ana, json={"conceitos": {"a": reg(10, True)}}).status_code == 409
    assert cliente.delete(conta_da_ana).status_code == 409
    assert cliente.get("/conta").json()["conta"]["nome"] == "Bruno Lima"
    assert enviar(cliente)["conceitos"] == {}
