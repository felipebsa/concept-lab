import { test } from "node:test";
import assert from "node:assert/strict";
import { criarTocador, duracao, type Situacao } from "../src/lib/aprendizado/algoritmos/motor.ts";

const texto = { pt: "x", en: "x" };
const pergunta = { texto, opcoes: [{ id: "a", texto }, { id: "b", texto }], certa: "a" };
const passos = [{ texto }, { texto }, { texto, pergunta }, { texto }, { texto, pergunta }];

/** Relógio falso: guarda a próxima ação e só roda quando o teste manda. */
function montar(opcoes: { prever?: boolean } = {}) {
  let proxima: (() => void) | undefined;
  let ultima: Situacao | undefined;
  const tocador = criarTocador(passos, (s) => (ultima = s), {
    ...opcoes,
    agendar: (acao) => {
      proxima = acao;
      return () => (proxima = undefined);
    },
  });
  const passarTempo = () => {
    const acao = proxima;
    proxima = undefined;
    acao?.();
  };
  return { tocador, passarTempo, temAgendado: () => proxima !== undefined, vista: () => ultima! };
}

test("anda para a frente e para trás sem sair dos limites", () => {
  const { tocador } = montar({ prever: false });
  tocador.voltar();
  assert.equal(tocador.situacao().indice, 0);
  for (let i = 0; i < 9; i++) tocador.avancar();
  assert.equal(tocador.situacao().indice, 4);
  tocador.voltar();
  assert.equal(tocador.situacao().indice, 3);
  tocador.irPara(99);
  assert.equal(tocador.situacao().indice, 4);
  tocador.irPara(NaN);
  assert.equal(tocador.situacao().indice, 0);
});

test("a pergunta segura o passo até a pessoa responder", () => {
  const { tocador, vista } = montar();
  tocador.avancar();
  tocador.avancar();
  assert.deepEqual([vista().indice, vista().esperando], [1, true]);
  tocador.avancar(); // insistir não revela
  assert.equal(vista().indice, 1);
  tocador.responder("b");
  assert.deepEqual([vista().indice, vista().resposta, vista().certas, vista().respondidas], [2, "b", 0, 1]);
});

test("pular não conta no placar, e a mesma pergunta não volta", () => {
  const { tocador, vista } = montar();
  tocador.irPara(1);
  tocador.avancar();
  tocador.responder(null);
  assert.deepEqual([vista().indice, vista().resposta, vista().respondidas], [2, null, 0]);
  tocador.voltar();
  tocador.avancar();
  assert.deepEqual([vista().indice, vista().esperando], [2, false]);
});

test("voltar com a pergunta aberta só fecha a pergunta", () => {
  const { tocador, vista } = montar();
  tocador.irPara(1);
  tocador.avancar();
  tocador.voltar();
  assert.deepEqual([vista().indice, vista().esperando], [1, false]);
});

test("tocando, para na pergunta, continua depois da resposta e termina no fim", () => {
  const { tocador, passarTempo, temAgendado, vista } = montar();
  tocador.alternar();
  passarTempo();
  passarTempo();
  assert.deepEqual([vista().esperando, vista().tocando, temAgendado()], [true, true, false]);
  tocador.avancar(); // insistir durante a pergunta não tira do modo automático
  tocador.responder("a");
  passarTempo();
  passarTempo();
  tocador.responder("a");
  assert.deepEqual([vista().indice, vista().tocando, vista().certas, temAgendado()], [4, false, 2, false]);
});

test("tocar no fim recomeça e zera o placar; pausar e encerrar cancelam o relógio", () => {
  const { tocador, temAgendado, vista } = montar();
  tocador.irPara(3);
  tocador.avancar();
  tocador.responder("a");
  tocador.alternar();
  assert.deepEqual([vista().indice, vista().tocando, vista().respondidas], [0, true, 0]);
  tocador.alternar();
  assert.deepEqual([vista().tocando, temAgendado()], [false, false]);
  tocador.alternar();
  tocador.encerrar();
  assert.equal(temAgendado(), false);
});

test("desligar as perguntas com uma aberta mostra o passo", () => {
  const { tocador, vista } = montar();
  tocador.irPara(1);
  tocador.avancar();
  tocador.ligarPrevisao(false);
  assert.deepEqual([vista().indice, vista().esperando], [2, false]);
});

test("a duração acompanha o tamanho do texto e a velocidade", () => {
  assert.ok(duracao("a".repeat(100), 1) > duracao("a", 1));
  assert.equal(duracao("abc", 2), Math.round(duracao("abc", 1) / 2));
});
