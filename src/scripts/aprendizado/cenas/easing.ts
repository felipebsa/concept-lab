import type { Montar } from "./tipos";
import { gsap } from "gsap";
import { basico, COR, descartarTudo } from "./comum";

const montar: Montar = ({ THREE, renderer }) => {
  const { scene, camera, medir } = basico(THREE);
  camera.position.set(0, 0, 7);
  const geometria = new THREE.SphereGeometry(0.4, 32, 16);
  const reta = new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ color: COR.chao + 0x444433 }));
  const curva = new THREE.Mesh(geometria, new THREE.MeshBasicMaterial({ color: COR.brasa }));
  reta.position.y = 0.8;
  curva.position.y = -0.8;
  scene.add(reta, curva);
  const passo = { reta: 0, curva: 0 };
  let ease = "", tl: gsap.core.Timeline | undefined, tempo = 0.7;
  const montarTempo = (nome: string) => {
    tl?.kill();
    // Pausada: quem anda o relógio é o loop da cena.
    tl = gsap.timeline({ paused: true })
      .fromTo(passo, { reta: 0 }, { reta: 1, duration: 1.5, ease: "none" }, 0)
      .fromTo(passo, { curva: 0 }, { curva: 1, duration: 1.5, ease: nome }, 0);
  };
  return {
    animada: true,
    controles: [{ id: "ease", tipo: "opcao", rotulo: { pt: "Curva de baixo", en: "Bottom curve" }, valor: "power3.out",
      opcoes: ["power3.out", "power3.in", "power3.inOut", "back.out", "elastic.out"].map((n) => ({ valor: n, rotulo: { pt: n, en: n } })) }],
    medir,
    quadro(dt, v) {
      if (v.ease !== ease) { ease = v.ease as string; montarTempo(ease); tempo = 0.7; }
      tempo += dt;
      tl!.time(Math.min(tempo % 2.2, 1.5));
      reta.position.x = -2.4 + passo.reta * 4.8;
      curva.position.x = -2.4 + passo.curva * 4.8;
      renderer.render(scene, camera);
    },
    leitura: (_v, lang) => lang === "pt" ? "Em cima: none. Embaixo: a curva escolhida. Mesma duração." : "Top: none. Bottom: the chosen curve. Same duration.",
    descartar() { tl?.kill(); descartarTudo(THREE, scene); },
  };
};
export default montar;
