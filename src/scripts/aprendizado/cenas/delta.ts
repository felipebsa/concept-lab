import type { Montar } from "./tipos";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 0, 5);
  const geometria = new THREE.BoxGeometry(1.2, 1.2, 1.2);
  const porQuadro = new THREE.Mesh(geometria, new THREE.MeshNormalMaterial());
  const porTempo = new THREE.Mesh(geometria, new THREE.MeshNormalMaterial());
  porQuadro.position.x = -1.3;
  porTempo.position.x = 1.3;
  scene.add(porQuadro, porTempo);
  let acumulado = 0, quadros = 0, janela = 0, fps = 0;

  return {
    animada: true,
    controles: [{ id: "fps", tipo: "opcao", rotulo: { pt: "Quadros por segundo", en: "Frames per second" }, valor: "60", opcoes: ["15", "30", "60", "120"].map((n) => ({ valor: n, rotulo: { pt: n, en: n } })) }],
    medir,
    quadro(dt, v) {
      acumulado += dt;
      // Só conta um quadro quando passou o intervalo da "tela" escolhida.
      if (dt === 0 || acumulado >= 1 / Number(v.fps) - 0.002) {
        if (dt > 0) {
          porQuadro.rotation.y += 0.02;
          porTempo.rotation.y += 1.2 * acumulado;
          quadros++; janela += acumulado;
          if (janela >= 0.5) { fps = Math.round(quadros / janela); quadros = 0; janela = 0; }
          acumulado = 0;
        }
        porQuadro.rotation.x = porTempo.rotation.x = 0.4;
        renderer.render(scene, camera);
      }
    },
    leitura: (_v, lang) => fps ? (lang === "pt" ? `Desenhando ${fps} quadros por segundo.` : `Drawing ${fps} frames per second.`) : "",
    descartar() { descartarTudo(THREE, scene); },
  };
};
export default montar;
