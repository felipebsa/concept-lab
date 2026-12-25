/** Peças que várias cenas repetem. Cores fixas: a imagem parada é igual nos dois temas. */
import type * as THREE from "three";

export const COR = { fundo: 0x1b2010, chao: 0x2c3519, oliva: 0xb9c78a, creme: 0xf2eedc, brasa: 0xff7a2a };

/** Cena escura e câmera em perspectiva que acompanha o tamanho da figura. */
export function basico(T: typeof THREE, fov = 50) {
  const scene = new T.Scene();
  scene.background = new T.Color(COR.fundo);
  const camera = new T.PerspectiveCamera(fov, 4 / 3, 0.1, 100);
  const medir = (largura: number, altura: number) => {
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
  };
  return { scene, camera, medir };
}

/** Devolve a memória da placa de vídeo: geometria, material e textura não somem sozinhos. */
export function descartarTudo(T: typeof THREE, raiz: THREE.Object3D) {
  raiz.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    for (const material of [m.material].flat()) {
      if (!material) continue;
      (material as THREE.MeshStandardMaterial).map?.dispose();
      material.dispose();
    }
  });
}
