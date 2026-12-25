import type { Montar } from "./tipos";
import type { Material } from "three";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 0.5, 4);
  const materiais = {
    basic: new THREE.MeshBasicMaterial({ color: COR.oliva }),
    standard: new THREE.MeshStandardMaterial({ color: COR.oliva }),
    metal: new THREE.MeshStandardMaterial({ color: COR.oliva, metalness: 0.9, roughness: 0.25 }),
  };
  const bola = new THREE.Mesh<InstanceType<typeof THREE.SphereGeometry>, Material>(new THREE.SphereGeometry(1.2, 48, 24), materiais.standard);
  const sol = new THREE.DirectionalLight(0xffffff, 2.5);
  sol.position.set(3, 5, 2);
  const ambiente = new THREE.AmbientLight(0xffffff, 0.5);
  scene.add(bola, sol, ambiente);
  return {
    controles: [
      { id: "material", tipo: "opcao", rotulo: { pt: "Material", en: "Material" }, valor: "standard", opcoes: [
        { valor: "standard", rotulo: { pt: "Standard fosco", en: "Matte Standard" } },
        { valor: "metal", rotulo: { pt: "Standard metálico", en: "Metallic Standard" } },
        { valor: "basic", rotulo: { pt: "Basic", en: "Basic" } },
      ] },
      { id: "ambiente", tipo: "faixa", rotulo: { pt: "Ambiente", en: "Ambient" }, valor: 0.5, min: 0, max: 3, passo: 0.1 },
      { id: "sol", tipo: "faixa", rotulo: { pt: "Direcional", en: "Directional" }, valor: 2.5, min: 0, max: 5, passo: 0.1 },
    ],
    medir,
    quadro(_dt, v) {
      bola.material = materiais[v.material as keyof typeof materiais];
      ambiente.intensity = v.ambiente as number;
      sol.intensity = v.sol as number;
      renderer.render(scene, camera);
    },
    descartar() { descartarTudo(THREE, scene); Object.values(materiais).forEach((m) => m.dispose()); },
  };
};
export default montar;
