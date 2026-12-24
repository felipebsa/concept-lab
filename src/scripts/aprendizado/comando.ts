/** Compara o que a pessoa digitou com o comando esperado, sem exigir os mesmos espaços nem o mesmo tipo de aspas. */
export const normalizar = (c: string) =>
  c.trim().replace(/^\$\s*/, "").replace(/\s+/g, " ").replace(/[“”']/g, '"');

export const mesmoComando = (a: string, b: string) => normalizar(a) === normalizar(b);
