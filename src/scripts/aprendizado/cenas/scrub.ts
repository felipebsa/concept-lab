import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 2, 6);
  camera.lookAt(0, 1, 0);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16), new THREE.MeshStandardMaterial({ color: COR.oliva, flatShading: true }));
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshStandardMaterial({ color: COR.chao }));
  chao.rotation.x = -Math.PI / 2;
  const sol = new THREE.DirectionalLight(0xffffff, 2.5);
  sol.position.set(3, 5, 2);
  scene.add(bola, chao, sol, new THREE.AmbientLight(0xffffff, 0.6));
  let p = 0.3;
  return {
    animada: true,
    controles: [
      { id: "rolagem", tipo: "faixa", rotulo: { pt: "Rolagem", en: "Scroll" }, valor: 30, min: 0, max: 100, passo: 1 },
      { id: "scrub", tipo: "opcao", rotulo: { pt: "scrub", en: "scrub" }, valor: "0.5", opcoes: ["true", "0.5", "3"].map((n) => ({ valor: n, rotulo: { pt: n, en: n } })) },
    ],
    medir,
    quadro(dt, v) {
      const alvo = (v.rolagem as number) / 100;
      // Imitação do efeito, para ver o atraso: sem tempo passando (pausado), vai direto.
      p = v.scrub === "true" || dt === 0 ? alvo : p + (alvo - p) * (1 - Math.exp((-3 * dt) / Number(v.scrub)));
      bola.position.y = 0.5 + 2 * (1 - p);
      bola.rotation.z = -p * Math.PI * 2;
      renderer.render(scene, camera);
    },
    leitura: (v, lang) => lang === "pt" ? `A rolagem está em ${v.rolagem}%. A bola mostra ${Math.round(p * 100)}%.` : `Scroll is at ${v.rolagem}%. The ball shows ${Math.round(p * 100)}%.`,
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
