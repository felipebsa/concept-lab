import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE, 55);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: COR.chao }));
  chao.rotation.x = -Math.PI / 2;
  const torre = new THREE.Mesh(new THREE.BoxGeometry(1, 4, 1), new THREE.MeshStandardMaterial({ color: COR.oliva }));
  torre.position.y = 2;
  const anel = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64), new THREE.MeshBasicMaterial({ color: COR.brasa, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  anel.rotation.x = -Math.PI / 2;
  anel.position.set(-3, 0.05, -1);
  const clarao = new THREE.PointLight(COR.brasa, 0, 30);
  clarao.position.set(-3, 1, -1);
  scene.add(chao, torre, anel, clarao, new THREE.AmbientLight(0xffffff, 0.6));
  // Começa no meio do impacto: a imagem parada mostra as três camadas.
  let t = 0.25;
  const base = new THREE.Vector3(3, 4, 11);
  return {
    animada: true,
    controles: [
      { id: "flash", tipo: "chave", rotulo: { pt: "Clarão", en: "Flash" }, valor: true },
      { id: "anel", tipo: "chave", rotulo: { pt: "Onda", en: "Ring" }, valor: true },
      { id: "tremor", tipo: "chave", rotulo: { pt: "Tremor", en: "Shake" }, valor: true },
      { id: "de-novo", tipo: "botao", rotulo: { pt: "Disparar", en: "Trigger" } },
    ],
    medir,
    botao() { t = 0.02; },
    quadro(dt, v) {
      t = Math.min(t + dt, 2);
      const a = Math.min(t, 1);
      anel.visible = !!v.anel && a < 1;
      anel.scale.setScalar(0.1 + (1 - (1 - a) ** 2) * 7);
      anel.material.opacity = 1 - a;
      clarao.intensity = v.flash ? 80 * (t < 0.05 ? t / 0.05 : Math.exp(-(t - 0.05) / 0.35)) : 0;
      const forca = v.tremor && dt > 0 ? 0.35 * Math.max(1 - t, 0) ** 2 : 0;
      camera.position.set(base.x + (Math.random() * 2 - 1) * forca, base.y + (Math.random() * 2 - 1) * forca, base.z);
      camera.lookAt(-1, 1.5, 0);
      renderer.render(scene, camera);
    },
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
