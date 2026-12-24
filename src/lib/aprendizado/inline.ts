const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

/** Texto curto dos YAML em HTML seguro. Só entende `código` e **negrito**; o resto sai como foi escrito. */
export function inline(texto: string): string {
  return texto
    .split(/(`[^`]+`)/)
    .map((parte, i) => {
      const seguro = parte.replace(/[&<>"]/g, (c) => ESCAPES[c]!);
      return i % 2 ? `<code translate="no">${seguro.slice(1, -1)}</code>` : seguro.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    })
    .join("");
}
