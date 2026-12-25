import type { Montar } from "./tipos";
import { basico, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 0, 26);
  const geometria = new THREE.BoxGeometry(0.6, 0.6, 0.6);
  const material = new THREE.MeshNormalMaterial();
  const grupo = new THREE.Group();
  scene.add(grupo);
  let chave = "";
  const montarCaixas = (n: number, juntas: boolean) => {
    for (const filho of grupo.children) if (filho instanceof THREE.InstancedMesh) filho.dispose();
    grupo.clear();
    const m = new THREE.Object3D();
    const inst = juntas ? new THREE.InstancedMesh(geometria, material, n) : null;
    for (let i = 0; i < n; i++) {
      m.position.set((i % 20) - 9.5, Math.floor(i / 20) - 9.5, Math.sin(i) * 1.5);
      m.rotation.set(i, i * 2, 0);
      m.updateMatrix();
      if (inst) inst.setMatrixAt(i, m.matrix);
      else {
        const caixa = new THREE.Mesh(geometria, material);
        caixa.position.copy(m.position);
        caixa.rotation.copy(m.rotation);
        grupo.add(caixa);
      }
    }
    if (inst) grupo.add(inst);
  };
  return {
    controles: [
      { id: "n", tipo: "faixa", rotulo: { pt: "Caixas", en: "Boxes" }, valor: 200, min: 20, max: 400, passo: 20 },
      { id: "juntas", tipo: "chave", rotulo: { pt: "InstancedMesh", en: "InstancedMesh" }, valor: false },
    ],
    medir,
    quadro(_dt, v) {
      const agora = `${v.n}${v.juntas}`;
      if (agora !== chave) { chave = agora; montarCaixas(v.n as number, !!v.juntas); }
      renderer.render(scene, camera);
    },
    leitura: (_v, lang) => `${lang === "pt" ? "Chamadas de desenho" : "Draw calls"}: ${renderer.info.render.calls}. ${lang === "pt" ? "Triângulos" : "Triangles"}: ${renderer.info.render.triangles}.`,
    descartar() { descartarTudo(THREE, scene); geometria.dispose(); material.dispose(); },
  };
};
export default montar;
