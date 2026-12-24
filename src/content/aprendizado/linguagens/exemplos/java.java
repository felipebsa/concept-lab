import java.util.List;

class Main {
    public static void main(String[] args) {
        var alugueis = List.of(
            new Aluguel("Ana", 1500, true),
            new Aluguel("Bia", 1200, false),
            new Aluguel("Caio", 950, false)
        );

        int total = 0;
        for (var a : alugueis) {
            if (a.pago()) continue;
            System.out.println(a.nome() + " deve " + a.valor());
            total += a.valor();
        }
        System.out.println("Total: " + total);
    }
}

record Aluguel(String nome, int valor, boolean pago) {}
