// O Python do navegador (Pyodide) é servido pelo próprio site, sem CDN. Copiado do node_modules antes do dev e do build.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/pyodide", { recursive: true });
for (const f of ["pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"]) {
  copyFileSync(`node_modules/pyodide/${f}`, `public/pyodide/${f}`);
}
