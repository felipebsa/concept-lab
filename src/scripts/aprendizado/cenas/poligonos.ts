import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 0, 4);
  const pedra = new THREE.Mesh(new THREE.IcosahedronGeometry(1.3, 6), new THREE.MeshStandardMaterial({ color: COR.oliva, flatShading: true }));
  const sol = new THREE.DirectionalLight(0xffffff, 2.5);
  sol.position.set(3, 4, 3);
  scene.add(pedra, sol, new THREE.AmbientLight(0xffffff, 0.4));
  let detalhe = 6;
  return {
    animada: true,
    controles: [
      { id: "detalhe", tipo: "faixa", rotulo: { pt: "Subdivisões", en: "Subdivisions" }, valor: 6, min: 0, max: 40, passo: 1 },
      { id: "arame", tipo: "chave", rotulo: { pt: "Ver os triângulos", en: "Show triangles" }, valor: false },
    ],
    medir,
    quadro(dt, v) {
      if (v.detalhe !== detalhe) {
        detalhe = v.detalhe as number;
        pedra.geometry.dispose();
        pedra.geometry = new THREE.IcosahedronGeometry(1.3, detalhe);
      }
      pedra.material.wireframe = !!v.arame;
      pedra.rotation.y += dt * 0.4;
      renderer.render(scene, camera);
    },
    leitura: (_v, lang) => {
      const n = renderer.info.render.triangles;
      return lang === "pt" ? `${n.toLocaleString("pt-BR")} triângulos neste quadro.` : `${n.toLocaleString("en-US")} triangles this frame.`;
    },
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
