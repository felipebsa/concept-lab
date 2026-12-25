/** JavaScript da pessoa num worker: sem acesso à página, e a tela derruba o worker se passar do tempo. */
import { rodarJs } from "../../../lib/aprendizado/arnes-js";
import { juntarSaida } from "./texto";
import type { Pedido, Resposta } from "./tipos";

const responder = (r: Resposta) => self.postMessage(r);

// Uma promessa rejeitada e esquecida pelo código não é defeito do motor.
self.addEventListener("error", (e) => e.preventDefault());
self.addEventListener("unhandledrejection", (e) => e.preventDefault());

self.onmessage = async ({ data }: MessageEvent<Pedido>) => {
  const saida = juntarSaida();
  const bytes = new TextEncoder();
  const { erro, testes } = await rodarJs(data.preparo, data.codigo, data.testes, (linha) => saida.escrever(bytes.encode(`${linha}\n`)));
  responder({ tipo: "resultado", saidas: saida.fim(), erro, testes });
};
responder({ tipo: "pronto" });
