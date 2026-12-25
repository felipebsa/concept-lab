import type { BoxGeometry, Material } from "three";
import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE, 75);
  const basica = new THREE.MeshBasicMaterial({ color: COR.oliva });
  const padrao = new THREE.MeshStandardMaterial({ color: COR.oliva });
  const cubo = new THREE.Mesh<BoxGeometry, Material>(new THREE.BoxGeometry(1, 1, 1), padrao);
  cubo.rotation.set(0.45, 0.65, 0);
  const luz = new THREE.DirectionalLight(0xffffff, 2.5);
  luz.position.set(3, 5, 2);
  const ambiente = new THREE.AmbientLight(0xffffff, 0.5);

  return {
    controles: [
      { id: "add", tipo: "chave", rotulo: { pt: "scene.add(cubo)", en: "scene.add(cube)" }, valor: true },
      { id: "z", tipo: "faixa", rotulo: { pt: "Câmera em z", en: "Camera z" }, valor: 3, min: 0, max: 6, passo: 0.25 },
      { id: "material", tipo: "opcao", rotulo: { pt: "Material", en: "Material" }, valor: "padrao", opcoes: [
        { valor: "padrao", rotulo: { pt: "Standard", en: "Standard" } },
        { valor: "basico", rotulo: { pt: "Basic", en: "Basic" } },
      ] },
      { id: "luz", tipo: "chave", rotulo: { pt: "Luzes", en: "Lights" }, valor: true },
    ],
    medir,
    quadro(_dt, v) {
      if (v.add) scene.add(cubo); else scene.remove(cubo);
      if (v.luz) scene.add(luz, ambiente); else scene.remove(luz, ambiente);
      cubo.material = v.material === "basico" ? basica : padrao;
      camera.position.z = v.z as number;
      renderer.render(scene, camera);
    },
    leitura(v, lang) {
      const pt = lang === "pt";
      if (!v.add) return pt ? "A cena está vazia: só o fundo." : "The scene is empty: background only.";
      if ((v.z as number) <= 0.75) return pt ? "A câmera entrou no cubo." : "The camera is inside the cube.";
      if (!v.luz && v.material === "padrao") return pt ? "Standard sem luz: preto." : "Standard with no light: black.";
      return pt ? "O cubo aparece." : "The cube shows.";
    },
    descartar() { descartarTudo(THREE, cubo); basica.dispose(); padrao.dispose(); },
  };
};
export default montar;
