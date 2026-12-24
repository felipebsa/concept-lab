import { test } from "node:test";
import assert from "node:assert/strict";
import { enderecoDoPlayer, idDoYouTube } from "../src/lib/aprendizado/video.ts";

test("reconhece os formatos de endereço do YouTube e só eles", () => {
  for (const url of ["https://www.youtube.com/watch?v=J1f5b4vcxCQ&t=10", "https://youtu.be/J1f5b4vcxCQ?si=x", "https://m.youtube.com/shorts/J1f5b4vcxCQ"]) assert.equal(idDoYouTube(url), "J1f5b4vcxCQ");
  for (const url of ["https://vimeo.com/123", "https://youtube.com.exemplo.com/watch?v=J1f5b4vcxCQ", "https://www.youtube.com/playlist?list=abc", "https://youtu.be/curto", "nada"]) assert.equal(idDoYouTube(url), null);
});

test("o player usa o domínio sem cookies e começa no trecho pedido", () => {
  assert.equal(enderecoDoPlayer("J1f5b4vcxCQ", 90), "https://www.youtube-nocookie.com/embed/J1f5b4vcxCQ?autoplay=1&rel=0&start=90");
});
