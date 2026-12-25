/** Preenche "Continuar" na abertura. Quem é novo não baixa nada e vê a abertura de sempre. */
import { contarExerciciosFeitos } from "./pratica";
import { progresso } from "./progresso";
import { ondeParou, revisoesDeHoje, type AulaDoMapa } from "./continuar";

const bloco = document.querySelector<HTMLElement>("[data-continuar]")!;
const textos = JSON.parse(bloco.dataset.textos!) as Record<string, string>;
const parte = (nome: string) => bloco.querySelector<HTMLElement>(`[data-${nome}]`)!;
const preencher = (m: string, v: Record<string, string | number>) => m.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k]));

function mostrar(mapa: AulaDoMapa[]) {
  contarExerciciosFeitos();
  const parada = ondeParou(mapa, progresso.todos(), progresso.visita());
  const { quantas, minutos } = revisoesDeHoje(progresso.agenda(), Date.now());
  if (!parada && !quantas) return esconder();

  const aula = parte("aula") as HTMLAnchorElement;
  aula.hidden = !parada;
  if (parada) {
    aula.href = `${parada.aula.url}#${parada.conceito}`;
    parte("rotulo").textContent = parada.mesma ? textos.mesma! : textos.proxima!;
    parte("titulo").textContent = parada.aula.titulo;
    parte("detalhe").textContent = [
      parada.aula.trilha,
      preencher(textos.vistos!, { a: parada.vistos, n: parada.aula.conceitos.length }),
      preencher(textos.minutos!, { n: parada.minutos }),
    ].join(" · ");
  }
  parte("revisar").hidden = !quantas;
  parte("quantas").textContent = quantas === 1 ? textos.umaRevisao! : preencher(textos.revisoes!, { n: quantas });
  parte("tempo").textContent = preencher(textos.minutos!, { n: minutos });
  bloco.dataset.pronto = "";
}

/** Tira o espaço que o <head> da abertura reservou. */
const esconder = () => document.documentElement.classList.remove("volta");

function carregar() {
  fetch(bloco.dataset.mapa!)
    .then((r) => (r.ok ? (r.json() as Promise<AulaDoMapa[]>) : Promise.reject(new Error(String(r.status)))))
    .then(mostrar)
    .catch(esconder);
}
if (document.documentElement.classList.contains("volta")) carregar();
// Entrou na conta em um navegador novo: o progresso que chegou aparece sem recarregar a página.
if (import.meta.env.PUBLIC_API_URL)
  document.addEventListener("progresso-juntado", () => {
    document.documentElement.classList.add("volta");
    carregar();
  });
