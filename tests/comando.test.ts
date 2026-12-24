import { test } from "node:test";
import assert from "node:assert/strict";
import { mesmoComando } from "../src/scripts/aprendizado/comando.ts";

test("ignora espaços sobrando, o $ colado junto e o tipo de aspas", () => {
  assert.ok(mesmoComando("$ git   commit -m 'primeiro commit' ", 'git commit -m "primeiro commit"'));
  assert.ok(mesmoComando("git commit -m “primeiro commit”", 'git commit -m "primeiro commit"'));
  assert.ok(!mesmoComando("git add", "git add app.py"));
});
