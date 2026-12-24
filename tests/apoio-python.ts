/**
 * Roda o código mostrado na tela no Python de verdade e devolve as linhas por onde ele passou.
 * Serve para todos os algoritmos: os passos da animação precisam passar pelas mesmas linhas.
 */
import { spawnSync } from "node:child_process";

const programa = `
import json, sys
casos = json.load(sys.stdin)
saida = []
for caso in casos:
    escopo = {}
    exec(compile(caso["codigo"], "<aula>", "exec"), escopo)
    funcao = escopo[caso["funcao"]]
    linhas = []
    class Parou(Exception): pass
    def rastro(quadro, evento, _):
        if quadro.f_code.co_filename != "<aula>": return None
        if evento == "line":
            linhas.append(quadro.f_lineno)
            if len(linhas) >= caso["limite"]: raise Parou
        return rastro
    sys.settrace(rastro)
    try: retorno, terminou = funcao(*caso["args"]), True
    except Parou: retorno, terminou = None, False
    except Exception: retorno, terminou = None, False
    finally: sys.settrace(None)
    saida.append({"linhas": linhas, "retorno": retorno, "terminou": terminou})
json.dump(saida, sys.stdout)
`;

export interface Caso { codigo: string; funcao: string; args: unknown[]; limite: number }
export interface Rastro { linhas: number[]; retorno: unknown; terminou: boolean }

const comando = ["python3", "python", "py"].find((c) => spawnSync(c, ["-c", "import sys; sys.exit(sys.version_info[0] != 3)"]).status === 0);
/** Só falta Python num computador pessoal; no CI ele é obrigatório. */
export const semPython = !comando && !process.env.CI ? "Python 3 não encontrado" : false;

export function rastrear(casos: Caso[]): Rastro[] {
  if (!comando) throw new Error("Python 3 não encontrado");
  const r = spawnSync(comando, ["-c", programa], { input: JSON.stringify(casos), encoding: "utf8", maxBuffer: 1e8 });
  if (r.status !== 0) throw new Error(r.stderr);
  return JSON.parse(r.stdout) as Rastro[];
}
