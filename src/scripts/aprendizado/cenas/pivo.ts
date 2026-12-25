import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(2.5, 2.5, 6);
  camera.lookAt(0, 1.2, 0);
  const madeira = new THREE.MeshStandardMaterial({ color: COR.oliva });
  const batente = new THREE.MeshStandardMaterial({ color: COR.chao + 0x222211 });
  for (const x of [-0.85, 0.85]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 2.6, 0.3), batente);
    b.position.set(x, 1.3, 0);
    scene.add(b);
  }
  const porta = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.5, 0.1), madeira);
  const pivo = new THREE.Group();
  pivo.add(porta);
  const marca = new THREE.Mesh(new THREE.SphereGeometry(0.09), new THREE.MeshBasicMaterial({ color: COR.brasa }));
  marca.position.y = 2.65;
  pivo.add(marca);
  const sol = new THREE.DirectionalLight(0xffffff, 2.5);
  sol.position.set(3, 5, 4);
  scene.add(pivo, sol, new THREE.AmbientLight(0xffffff, 0.7));
  return {
    controles: [
      { id: "origem", tipo: "opcao", rotulo: { pt: "Origem", en: "Origin" }, valor: "centro", opcoes: [
        { valor: "centro", rotulo: { pt: "no centro", en: "at the center" } },
        { valor: "dobradica", rotulo: { pt: "na dobradiça", en: "at the hinge" } },
      ] },
      { id: "abrir", tipo: "faixa", rotulo: { pt: "Abrir (graus)", en: "Open (degrees)" }, valor: 50, min: 0, max: 100, passo: 5 },
    ],
    medir,
    quadro(_dt, v) {
      const naDobradica = v.origem === "dobradica";
      pivo.position.set(naDobradica ? -0.75 : 0, 0, 0);
      porta.position.set(naDobradica ? 0.75 : 0, 1.25, 0);
      pivo.rotation.y = -((v.abrir as number) * Math.PI) / 180;
      renderer.render(scene, camera);
    },
    leitura: (v, lang) => v.origem === "centro"
      ? (lang === "pt" ? "Gira pelo meio: metade atravessa a parede." : "Turns around its middle: half goes through the wall.")
      : (lang === "pt" ? "Gira pela borda, como uma porta." : "Turns around its edge, like a door."),
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
