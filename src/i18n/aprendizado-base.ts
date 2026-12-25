/** Aviso para quem nunca programou: a base que o site pede e onde aprender antes. Páginas dos cursos lidas em 25/12/2026. */
import type { Lang } from "./aprendizado";

interface Base {
  chamada: string;
  link: string;
  titulo: string;
  pede: string;
  volte: string;
  onde: string;
  links: { nome: string; url: string; oque: string }[];
}

export const base: Record<Lang, Base> = {
  pt: {
    chamada: "Feito para quem já escreve um pouco de código.",
    link: "Nunca programou? Comece por aqui",
    titulo: "Nunca programou? Aprenda a base antes",
    pede: "As aulas daqui contam que você já sabe o que é variável, condição, repetição e função, em qualquer linguagem, e já rodou um programa pequeno. Ainda não? Todo mundo começa daí, e dá para aprender de graça.",
    volte: "Quando conseguir escrever sozinho um programa que lê números, para quando a pessoa digita zero e mostra a média, volte: a trilha de Fundamentos é a próxima parada.",
    onde: "Escolha um e vá até o fim",
    links: [
      { nome: "Curso em Vídeo: Python 3, Mundo 1", url: "https://www.cursoemvideo.com/curso/python-3-mundo-1/", oque: "Em vídeo, com exercícios. O curso é gratuito; só o certificado é pago." },
      { nome: "Pense em Python", url: "https://penseallen.github.io/PensePython2e/", oque: "Livro completo para ler no navegador, escrito para quem nunca programou." },
      { nome: "MDN: Introdução à Web", url: "https://developer.mozilla.org/pt-BR/docs/Learn_web_development/Getting_started/Your_first_website", oque: "Para começar por sites: você monta e publica uma página simples." },
    ],
  },
  en: {
    chamada: "Made for people who already write a little code.",
    link: "Never coded? Start here",
    titulo: "Never coded? Learn the basics first",
    pede: "The lessons here assume you know what a variable, a condition, a loop and a function are, in any language, and that you have run a small program. Not yet? Everyone starts there, and you can learn it for free.",
    volte: "Once you can write, on your own, a program that reads numbers, stops when someone types zero and shows the average, come back: the Fundamentals track is the next stop.",
    onde: "Pick one and finish it",
    links: [
      { nome: "CS50’s Introduction to Programming with Python", url: "https://cs50.harvard.edu/python/", oque: "Harvard’s video course with exercises. Free, and no experience needed." },
      { nome: "Think Python", url: "https://allendowney.github.io/ThinkPython/", oque: "A full book to read and run in the browser, written for people who have never programmed." },
      { nome: "MDN: Your first website", url: "https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Your_first_website", oque: "If you would rather start with websites: you build and publish a simple page." },
    ],
  },
};
