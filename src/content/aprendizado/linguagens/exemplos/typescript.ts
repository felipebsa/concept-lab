type Aluguel = { nome: string; valor: number; pago: boolean };

const alugueis: Aluguel[] = [
  { nome: "Ana", valor: 1500, pago: true },
  { nome: "Bia", valor: 1200, pago: false },
  { nome: "Caio", valor: 950, pago: false },
];

const devedores = alugueis.filter((a) => !a.pago);

for (const a of devedores) {
  console.log(`${a.nome} deve ${a.valor}`);
}

const total = devedores.reduce((soma, a) => soma + a.valor, 0);
console.log(`Total: ${total}`);
