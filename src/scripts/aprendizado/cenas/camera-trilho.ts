import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE, 55);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: COR.chao }));
  chao.rotation.x = -Math.PI / 2;
  const torre = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5, 1.2), new THREE.MeshStandardMaterial({ color: COR.oliva }));
  torre.position.y = 2.5;
  const porta = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.05), new THREE.MeshStandardMaterial({ color: COR.brasa }));
  porta.position.set(0, 0.45, 0.62);
  const sol = new THREE.DirectionalLight(0xffffff, 2.5);
  sol.position.set(4, 6, 5);
  scene.add(chao, torre, porta, sol, new THREE.AmbientLight(0xffffff, 0.6));
  const posicoes = new THREE.CatmullRomCurve3([new THREE.Vector3(8, 6, 14), new THREE.Vector3(-7, 4, 8), new THREE.Vector3(0, 1.2, 3.5)]);
  const de = new THREE.Vector3(0, 2.5, 0), ate = new THREE.Vector3(0, 0.6, 0), alvo = new THREE.Vector3();
  return {
    controles: [
      { id: "p", tipo: "faixa", rotulo: { pt: "Progresso", en: "Progress" }, valor: 20, min: 0, max: 100, passo: 1 },
      { id: "olhar", tipo: "chave", rotulo: { pt: "Acompanhar com lookAt", en: "Follow with lookAt" }, valor: true },
    ],
    medir,
    quadro(_dt, v) {
      const p = (v.p as number) / 100;
      posicoes.getPoint(p, camera.position);
      if (v.olhar) camera.lookAt(alvo.lerpVectors(de, ate, p));
      else camera.rotation.set(0, 0, 0);
      renderer.render(scene, camera);
    },
    leitura: (_v, lang) => `${lang === "pt" ? "Câmera em" : "Camera at"} (${camera.position.toArray().map((n) => n.toFixed(1)).join(", ")})`,
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
