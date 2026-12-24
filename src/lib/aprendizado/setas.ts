/** Que arquivos cada mudança alcança, no caso da recuperação de senha (aula fluxo-de-dependencia). */
export type Arranjo = "antes" | "depois";
export type Arquivo = "regra" | "teste" | "adaptador" | "montagem";
export type Mudanca = "troca" | "campo" | "nome";

type Resposta = { mudam: Arquivo[]; porque: { pt: string; en: string } };

export const respostas: Record<Arranjo, Record<Mudanca, Resposta>> = {
  antes: {
    troca: {
      mudam: ["regra", "teste"],
      porque: {
        pt: "A regra monta os campos do Resend, então é reescrita para o SMTP. O teste imita o Resend e vai junto.",
        en: "The rule builds Resend's fields, so it gets rewritten for SMTP. The test imitates Resend and goes with it.",
      },
    },
    campo: {
      mudam: ["regra", "teste"],
      porque: {
        pt: "Uma decisão do Resend chegou no arquivo da senha. A regra em si continua a mesma.",
        en: "A decision made at Resend reached the password file. The rule itself is still the same.",
      },
    },
    nome: {
      mudam: ["regra", "teste"],
      porque: {
        pt: "Aqui a mudança é da própria regra, então faz sentido abrir esse arquivo. Nos outros dois casos, não fazia.",
        en: "This time the rule itself changed, so opening this file makes sense. In the other two cases it did not.",
      },
    },
  },
  depois: {
    troca: {
      mudam: ["montagem"],
      porque: {
        pt: "Nasce um arquivo novo para o SMTP, e o main.py passa a usar esse arquivo. A regra e o teste dela nem ficam sabendo.",
        en: "A new file appears for SMTP, and main.py starts using it. The rule and its test never find out.",
      },
    },
    campo: {
      mudam: ["adaptador"],
      porque: {
        pt: "Só o arquivo que fala com o Resend conhece os campos dele.",
        en: "Only the file that talks to Resend knows its fields.",
      },
    },
    nome: {
      mudam: ["regra", "teste", "adaptador"],
      porque: {
        pt: "O contrato ganhou um dado, e todos que o cumprem mudam junto. É mais trabalho que antes: esse é o preço do contrato.",
        en: "The contract gained a piece of data, and everyone who fulfils it changes too. That is more work than before: this is the price of the contract.",
      },
    },
  },
};
