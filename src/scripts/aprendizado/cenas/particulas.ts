import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 0, 8);
  const POOL = 600;
  const posicoes = new Float32Array(POOL * 3), cores = new Float32Array(POOL * 3);
  const vel = new Float32Array(POOL * 2), idade = new Float32Array(POOL).fill(9);
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute("position", new THREE.BufferAttribute(posicoes, 3));
  geometria.setAttribute("color", new THREE.BufferAttribute(cores, 3));
  const material = new THREE.PointsMaterial({ size: 0.14, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  const pontos = new THREE.Points(geometria, material);
  pontos.frustumCulled = false;
  scene.add(pontos);
  const brasa = new THREE.Color(COR.brasa);
  let proxima = 0, sobra = 0, tempo = 0, vivas = 0;
  const passo = (dt: number, v: Record<string, unknown>) => {
    tempo += dt;
    const x = Math.cos(tempo * 1.5) * 2.4, y = Math.sin(tempo * 3) * 1.2;
    sobra += dt * (v.ritmo as number);
    for (; sobra >= 1; sobra--) {
      const i = proxima;
      proxima = (proxima + 1) % POOL;
      posicoes.set([x, y, 0], i * 3);
      vel.set([Math.random() - 0.5, Math.random() - 0.3], i * 2);
      idade[i] = 0;
    }
    vivas = 0;
    const vida = v.vida as number;
    for (let i = 0; i < POOL; i++) {
      idade[i]! += dt;
      const brilho = Math.max(1 - idade[i]! / vida, 0);
      if (brilho > 0) vivas++;
      posicoes[i * 3]! += vel[i * 2]! * dt;
      posicoes[i * 3 + 1]! += vel[i * 2 + 1]! * dt;
      cores.set([brasa.r * brilho, brasa.g * brilho, brasa.b * brilho], i * 3);
    }
    geometria.attributes.position!.needsUpdate = geometria.attributes.color!.needsUpdate = true;
  };
  // Um rastro já formado, para a imagem parada não sair vazia.
  for (let i = 0; i < 90; i++) passo(1 / 60, { ritmo: 200, vida: 0.8 });
  return {
    animada: true,
    controles: [
      { id: "ritmo", tipo: "faixa", rotulo: { pt: "Por segundo", en: "Per second" }, valor: 200, min: 20, max: 600, passo: 20 },
      { id: "vida", tipo: "faixa", rotulo: { pt: "Vida (s)", en: "Life (s)" }, valor: 0.8, min: 0.2, max: 3, passo: 0.2 },
    ],
    medir,
    quadro(dt, v) { if (dt > 0) passo(dt, v); renderer.render(scene, camera); },
    leitura: (v, lang) => {
      const pede = Math.round((v.ritmo as number) * (v.vida as number));
      return lang === "pt" ? `Vivas: ${vivas}. A conta pede ${pede}, o pool tem ${POOL}.` : `Alive: ${vivas}. The math asks for ${pede}, the pool holds ${POOL}.`;
    },
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
