import type { Montar } from "./tipos";
import { gsap } from "gsap";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 0, 8);
  const caixas = [1.5, 0, -1.5].map((y) => {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.9), new THREE.MeshNormalMaterial());
    c.position.set(-2.5, y, 0);
    scene.add(c);
    return c;
  });
  let posicao = "", tl: gsap.core.Timeline | undefined;
  const montarTempo = (p: string) => {
    tl?.kill();
    caixas.forEach((c) => (c.position.x = -2.5));
    tl = gsap.timeline({ paused: true, defaults: { duration: 1, ease: "power2.inOut" } });
    tl.to(caixas[0]!.position, { x: 2.5 });
    tl.to(caixas[1]!.position, { x: 2.5 }, p || undefined);
    tl.to(caixas[2]!.position, { x: 2.5 }, p || undefined);
  };
  return {
    controles: [
      { id: "posicao", tipo: "opcao", rotulo: { pt: "Posição da 2ª e 3ª", en: "Position of 2nd and 3rd" }, valor: "", opcoes: [
        { valor: "", rotulo: { pt: "nada (em fila)", en: "none (queued)" } },
        { valor: "<", rotulo: { pt: "\"<\" (junto)", en: "\"<\" (together)" } },
        { valor: "-=0.7", rotulo: { pt: "\"-=0.7\" (sobrepostas)", en: "\"-=0.7\" (overlapped)" } },
        { valor: "+=0.5", rotulo: { pt: "\"+=0.5\" (com pausa)", en: "\"+=0.5\" (with a gap)" } },
      ] },
      { id: "t", tipo: "faixa", rotulo: { pt: "Tempo", en: "Time" }, valor: 40, min: 0, max: 100, passo: 1 },
    ],
    medir,
    quadro(_dt, v) {
      if (!tl || v.posicao !== posicao) { posicao = v.posicao as string; montarTempo(posicao); }
      tl!.progress((v.t as number) / 100);
      renderer.render(scene, camera);
    },
    leitura: (v, lang) => `${lang === "pt" ? "Duração total" : "Total duration"}: ${tl!.duration().toFixed(1)} s, ${lang === "pt" ? "agora em" : "now at"} ${(tl!.duration() * (v.t as number) / 100).toFixed(2)} s.`,
    descartar() { tl?.kill(); descartarTudo(THREE, scene); },
  };
};
export default montar;
