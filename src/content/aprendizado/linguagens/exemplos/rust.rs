struct Aluguel {
    nome: &'static str,
    valor: u32,
    pago: bool,
}

fn main() {
    let alugueis = [
        Aluguel { nome: "Ana", valor: 1500, pago: true },
        Aluguel { nome: "Bia", valor: 1200, pago: false },
        Aluguel { nome: "Caio", valor: 950, pago: false },
    ];

    let mut total = 0;
    for a in alugueis.iter().filter(|a| !a.pago) {
        println!("{} deve {}", a.nome, a.valor);
        total += a.valor;
    }
    println!("Total: {total}");
}
