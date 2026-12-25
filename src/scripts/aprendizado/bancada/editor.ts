/** Editor (CodeMirror). Sem atalho no Tab, para o teclado continuar saindo do campo. */
import { EditorView, keymap, lineNumbers } from "@codemirror/view";
import { EditorState } from "@codemirror/state";
import { history, defaultKeymap, historyKeymap } from "@codemirror/commands";
import { syntaxHighlighting, type LanguageSupport } from "@codemirror/language";
import { classHighlighter } from "@lezer/highlight";

const linguagens: Record<string, () => Promise<LanguageSupport>> = {
  js: async () => (await import("@codemirror/lang-javascript")).javascript(),
  python: async () => (await import("@codemirror/lang-python")).python(),
  sql: async () => {
    const { sql, PostgreSQL } = await import("@codemirror/lang-sql");
    return sql({ dialect: PostgreSQL });
  },
};

export async function criarEditor(onde: Element, texto: string, linguagem: string, rotulo: string, rodar: () => void, mudou?: (texto: string) => void) {
  const lingua = await linguagens[linguagem]!();
  return new EditorView({
    parent: onde,
    state: EditorState.create({
      doc: texto,
      extensions: [
        lineNumbers(),
        history(),
        keymap.of([{ key: "Mod-Enter", run: () => (rodar(), true) }, ...defaultKeymap, ...historyKeymap]),
        lingua,
        syntaxHighlighting(classHighlighter),
        EditorView.lineWrapping,
        EditorView.updateListener.of((u) => {
          if (u.docChanged) mudou?.(u.state.doc.toString());
        }),
        EditorView.contentAttributes.of({ "aria-label": rotulo, spellcheck: "false", autocapitalize: "off" }),
      ],
    }),
  });
}
