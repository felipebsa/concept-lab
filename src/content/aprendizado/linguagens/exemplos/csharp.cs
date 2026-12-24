Aluguel[] alugueis = [
    new("Ana", 1500, true),
    new("Bia", 1200, false),
    new("Caio", 950, false),
];

var devedores = alugueis.Where(a => !a.Pago).ToList();

foreach (var a in devedores)
    Console.WriteLine($"{a.Nome} deve {a.Valor}");

Console.WriteLine($"Total: {devedores.Sum(a => a.Valor)}");

record Aluguel(string Nome, int Valor, bool Pago);
