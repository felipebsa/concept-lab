import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 2.2, 5);
  camera.lookAt(0, 0.9, 0);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 16), new THREE.MeshStandardMaterial({ color: COR.oliva }));
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(7, 5), new THREE.MeshStandardMaterial({ color: COR.creme }));
  chao.rotation.x = -Math.PI / 2;
  const sol = new THREE.DirectionalLight(0xffffff, 2.5);
  sol.position.set(3, 5, 2);
  sol.shadow.mapSize.set(1024, 1024);
  scene.add(bola, chao, sol, new THREE.AmbientLight(0xffffff, 0.5));
  let tempo = 0.25, antes = "";
  const chave = (id: string, codigo: string) => ({ id, tipo: "chave" as const, rotulo: { pt: codigo, en: codigo }, valor: true });
  return {
    animada: true,
    controles: [chave("mapa", "renderer.shadowMap.enabled"), chave("luz", "sol.castShadow"), chave("bola", "bola.castShadow"), chave("chao", "chao.receiveShadow")],
    medir,
    quadro(dt, v) {
      tempo += dt;
      const fase = (tempo / 1.2) % 1;
      bola.position.y = 0.6 + 1.6 * 4 * fase * (1 - fase);
      renderer.shadowMap.enabled = !!v.mapa;
      sol.castShadow = !!v.luz;
      bola.castShadow = !!v.bola;
      chao.receiveShadow = !!v.chao;
      // Ligar ou desligar o mapa muda o shader: os materiais precisam ser recompilados.
      const agora = `${v.mapa}${v.chao}`;
      if (agora !== antes) { antes = agora; bola.material.needsUpdate = chao.material.needsUpdate = true; }
      renderer.render(scene, camera);
    },
    leitura(v, lang) {
      const n = ["mapa", "luz", "bola", "chao"].filter((k) => v[k]).length;
      return n === 4 ? (lang === "pt" ? "Quatro chaves ligadas: há sombra no chão." : "Four switches on: there is a shadow on the floor.")
        : (lang === "pt" ? `${n} de 4 ligadas: sem sombra no chão.` : `${n} of 4 on: no shadow on the floor.`);
    },
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
