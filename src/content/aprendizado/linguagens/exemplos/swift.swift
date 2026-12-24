struct Aluguel {
    let nome: String
    let valor: Int
    let pago: Bool
}

let alugueis = [
    Aluguel(nome: "Ana", valor: 1500, pago: true),
    Aluguel(nome: "Bia", valor: 1200, pago: false),
    Aluguel(nome: "Caio", valor: 950, pago: false),
]

let devedores = alugueis.filter { !$0.pago }

for a in devedores {
    print("\(a.nome) deve \(a.valor)")
}

let total = devedores.reduce(0) { $0 + $1.valor }
print("Total: \(total)")
