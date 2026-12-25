/** Contrato entre a figura `Cena3D` e cada cena. */
import type * as THREE from "three";

export type Texto = { pt: string; en: string };
export type Valores = Record<string, number | boolean | string>;

export type Controle =
  | { id: string; tipo: "chave"; rotulo: Texto; valor: boolean }
  | { id: string; tipo: "faixa"; rotulo: Texto; valor: number; min: number; max: number; passo: number }
  | { id: string; tipo: "opcao"; rotulo: Texto; valor: string; opcoes: { valor: string; rotulo: Texto }[] }
  | { id: string; tipo: "botao"; rotulo: Texto };

export interface Cena {
  controles: Controle[];
  /** A cena se mexe sozinha: ganha o botão de pausa. */
  animada?: boolean;
  /** Desenha um quadro. `dt` é 0 quando nada deve andar. */
  quadro(dt: number, v: Valores): void;
  /** Texto curto embaixo da cena, atualizado a cada quadro. */
  leitura?(v: Valores, lang: "pt" | "en"): string;
  botao?(id: string, v: Valores): void;
  medir(largura: number, altura: number): void;
  descartar?(): void;
}

export interface Palco {
  THREE: typeof THREE;
  renderer: THREE.WebGLRenderer;
}

export type Montar = (palco: Palco) => Cena;
