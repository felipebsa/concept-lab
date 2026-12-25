import type { Montar } from "./tipos";
import type { Mesh, BoxGeometry, MeshNormalMaterial } from "three";
import { basico, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 0, 9);
  let caixas: Mesh<BoxGeometry, MeshNormalMaterial>[] = [];
  const limpar = (liberar: boolean) => {
    for (const c of caixas) {
      scene.remove(c);
      if (liberar) { c.geometry.dispose(); c.material.dispose(); }
    }
    caixas = [];
  };
  const trocar = (liberar: boolean) => {
    limpar(liberar);
    for (let i = 0; i < 20; i++) {
      const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), new THREE.MeshNormalMaterial());
      c.position.set((i % 5) * 1.3 - 2.6, Math.floor(i / 5) * 1.3 - 2, 0);
      c.rotation.set(Math.random() * 3, Math.random() * 3, 0);
      caixas.push(c);
      scene.add(c);
    }
  };
  trocar(false);
  return {
    controles: [
      { id: "liberar", tipo: "chave", rotulo: { pt: "Chamar dispose()", en: "Call dispose()" }, valor: false },
      { id: "trocar", tipo: "botao", rotulo: { pt: "Trocar as 20 caixas", en: "Swap the 20 boxes" } },
    ],
    medir,
    quadro() { renderer.render(scene, camera); },
    botao(_id, v) { trocar(!!v.liberar); },
    leitura: (_v, lang) => lang === "pt"
      ? `20 caixas na tela. Geometrias guardadas na placa de vídeo: ${renderer.info.memory.geometries}.`
      : `20 boxes on screen. Geometries held by the graphics card: ${renderer.info.memory.geometries}.`,
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
