/**
 * Biblioteca de design e layouts. Cada referência diz o que pegar e o que deixar.
 * Os links foram abertos em 24/12/2026; o desenho dos sites muda, então as notas são um ponto de partida.
 */
import type { Lang } from "../../i18n/aprendizado";

type Texto = Record<Lang, string>;
export interface Referencia { nome: string; url: string; pegar: Texto; deixar: Texto }
export interface Secao { id: string; nome: Texto; itens: Referencia[] }

export const VISTO_EM = "2026-12-24";

export const BIBLIOTECA: Secao[] = [
  {
    id: "produto",
    nome: { pt: "Para apresentar um produto", en: "To present a product" },
    itens: [
      { nome: "Linear", url: "https://linear.app",
        pegar: { pt: "O produto de verdade logo na primeira tela, com título curto, porque quem chama atenção é a interface.", en: "The real product on the first screen, under a short title, because the interface is what draws the eye." },
        deixar: { pt: "O fundo quase preto e as bordas finas copiados sem o produto denso que os justifica.", en: "The near-black background and hairlines copied without the dense product that justifies them." } },
      { nome: "Raycast", url: "https://www.raycast.com",
        pegar: { pt: "Uma imagem forte na abertura e, depois, o produto grande. O teclado, que é o assunto, organiza as vantagens.", en: "One strong image up top, then the product large. The keyboard, which is the subject, organizes the benefits." },
        deixar: { pt: "Um tema visual que não tenha relação com o que o seu produto faz.", en: "A visual theme unrelated to what your product does." } },
      { nome: "Chronicle", url: "https://chroniclehq.com",
        pegar: { pt: "Prova de que fundo claro funciona: cinza claro, texto preto e abas que trocam o exemplo do produto.", en: "Proof that a light background works: light gray, black text and tabs that swap the product example." },
        deixar: { pt: "Abas sem um exemplo de verdade em cada uma.", en: "Tabs without a real example behind each." } },
      { nome: "Spline", url: "https://spline.design",
        pegar: { pt: "O título imita a própria ferramenta, e o texto já mostra o que o produto faz.", en: "The title mimics the tool itself, so the text already shows what the product does." },
        deixar: { pt: "A imitação quando o seu produto não tem uma interface reconhecível.", en: "The mimicry when your product has no recognizable interface." } },
    ],
  },
  {
    id: "historia",
    nome: { pt: "Para contar uma história e mostrar trabalho", en: "To tell a story and show work" },
    itens: [
      { nome: "Obys, Peter Lindbergh", url: "https://obys.agency/work/peter-lindbergh",
        pegar: { pt: "A informação parada de um lado enquanto as imagens passam do outro, com cara de revista.", en: "Information stays put on one side while images pass on the other, like a magazine." },
        deixar: { pt: "O arranjo sem fotos boas: ele depende delas.", en: "The layout without good photos: it depends on them." } },
      { nome: "Aristide Benoist", url: "https://www.aristidebenoist.com",
        pegar: { pt: "Pouca coisa em volta do trabalho. O vazio dá valor às imagens.", en: "Very little around the work. Empty space gives the images weight." },
        deixar: { pt: "Depender de JavaScript para mostrar qualquer conteúdo.", en: "Needing JavaScript to show any content at all." } },
      { nome: "Locomotive", url: "https://locomotive.ca/en",
        pegar: { pt: "Nomes de clientes grandes, separados por linhas: uma lista vira o visual da página.", en: "Large client names split by lines: a list becomes the look of the page." },
        deixar: { pt: "Nomes gigantes quando não há nomes que o visitante reconheça.", en: "Giant names when there are none the visitor recognizes." } },
      { nome: "Lusion", url: "https://lusion.co",
        pegar: { pt: "Uma cena 3D emoldurada, com o resto da página limpo.", en: "A framed 3D scene, with the rest of the page kept clean." },
        deixar: { pt: "Espera longa para carregar antes de mostrar algo.", en: "A long load before anything shows." } },
      { nome: "Programatório", url: "https://programatorio.com",
        pegar: { pt: "Poucas cores e um elemento de marca simples que volta ao longo da página.", en: "Few colors and a simple brand element that returns down the page." },
        deixar: { pt: "O personagem detalhado e colorido: este funciona por ser simples e de uma cor só.", en: "A detailed, colorful character: this one works because it is simple and single-colored." } },
    ],
  },
  {
    id: "aprender",
    nome: { pt: "Para aprender o porquê", en: "To learn why" },
    itens: [
      { nome: "Refactoring UI: Bad About (Steve Schoger)", url: "https://www.youtube.com/watch?v=S6-q5BheEYU",
        pegar: { pt: "Melhorar uma tela real em passos pequenos, cada um com motivo. Em inglês.", en: "Improving a real screen in small steps, each with a reason." },
        deixar: { pt: "Aplicar os valores dele sem olhar a sua tela.", en: "Applying their values without looking at your own screen." } },
      { nome: "The 80% of UI Design: Typography (Sajid)", url: "https://www.youtube.com/watch?v=9-oefwZ6Z74",
        pegar: { pt: "Quebrar primeiro: tirar os estilos para sentir a falta que fazem. Em inglês.", en: "Break it first: strip the styles to feel what they were doing." },
        deixar: { pt: "As regras de interface densa numa página de apresentação.", en: "Dense-interface rules on a presentation page." } },
      { nome: "Nielsen Norman Group: Visual Hierarchy", url: "https://www.nngroup.com/articles/visual-hierarchy-ux-definition/",
        pegar: { pt: "Poucos tamanhos, contraste e o teste de borrar a tela. Em inglês.", en: "Few sizes, contrast and the blur test." },
        deixar: { pt: "Os números como lei: são ponto de partida.", en: "The numbers as law: they are a starting point." } },
    ],
  },
];
