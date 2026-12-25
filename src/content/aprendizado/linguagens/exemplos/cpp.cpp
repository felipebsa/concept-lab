#include <iostream>
#include <string>
#include <vector>

struct Aluguel {
    std::string nome;
    int valor;
    bool pago;
};

int main() {
    std::vector<Aluguel> alugueis = {
        {"Ana", 1500, true},
        {"Bia", 1200, false},
        {"Caio", 950, false},
    };

    int total = 0;
    for (const auto& a : alugueis) {
        if (a.pago) continue;
        std::cout << a.nome << " deve " << a.valor << "\n";
        total += a.valor;
    }
    std::cout << "Total: " << total << "\n";
}
