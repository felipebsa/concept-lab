"""O que vale para todo pedido: origem conferida em quem escreve, tamanho limitado e nada em cache."""

from starlette.datastructures import Headers, MutableHeaders
from starlette.exceptions import HTTPException
from starlette.responses import PlainTextResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

CORPO_MAXIMO = 2 * 1024 * 1024
LEITURA = {"GET", "HEAD", "OPTIONS"}


class Protecao:
    def __init__(self, app: ASGIApp, origem: str) -> None:
        self.app = app
        self.origem = origem

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        # SameSite=Lax deixa passar outros subdomínios de felipebsa.com.br, então a origem é conferida aqui.
        if scope["method"] not in LEITURA and Headers(scope=scope).get("origin") != self.origem:
            return await PlainTextResponse("Origem não permitida.", 403)(scope, receive, send)

        lido = 0

        async def receber() -> Message:
            nonlocal lido
            mensagem = await receive()
            lido += len(mensagem.get("body", b""))
            if lido > CORPO_MAXIMO:
                raise HTTPException(413, "Pedido grande demais.")
            return mensagem

        async def enviar(mensagem: Message) -> None:
            if mensagem["type"] == "http.response.start":
                cabecalhos = MutableHeaders(scope=mensagem)
                cabecalhos["Cache-Control"] = "no-store"
                cabecalhos["Referrer-Policy"] = "no-referrer"
                cabecalhos["X-Content-Type-Options"] = "nosniff"
            await send(mensagem)

        await self.app(scope, receber, enviar)
