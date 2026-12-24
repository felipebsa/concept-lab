import { test } from "node:test";
import assert from "node:assert/strict";
import { inline } from "../src/lib/aprendizado/inline.ts";

test("código e negrito viram HTML; o resto é escapado", () => {
  assert.equal(inline("use `a < b` e **pare**"), 'use <code translate="no">a &lt; b</code> e <strong>pare</strong>');
  assert.equal(inline("<b>&"), "&lt;b&gt;&amp;");
});

test("asterisco dentro de código não vira negrito", () => {
  assert.equal(inline("`f(**a, **b)`"), '<code translate="no">f(**a, **b)</code>');
});
