data class Aluguel(val nome: String, val valor: Int, val pago: Boolean)

fun main() {
    val alugueis = listOf(
        Aluguel("Ana", 1500, true),
        Aluguel("Bia", 1200, false),
        Aluguel("Caio", 950, false),
    )

    val devedores = alugueis.filter { !it.pago }

    devedores.forEach { println("${it.nome} deve ${it.valor}") }
    println("Total: ${devedores.sumOf { it.valor }}")
}
