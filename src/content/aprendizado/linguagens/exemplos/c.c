#include <stdbool.h>
#include <stdio.h>

struct aluguel {
    const char *nome;
    int valor;
    bool pago;
};

int main(void) {
    struct aluguel alugueis[] = {
        {"Ana", 1500, true},
        {"Bia", 1200, false},
        {"Caio", 950, false},
    };
    int quantos = sizeof alugueis / sizeof alugueis[0];
    int total = 0;

    for (int i = 0; i < quantos; i++) {
        if (alugueis[i].pago) continue;
        printf("%s deve %d\n", alugueis[i].nome, alugueis[i].valor);
        total += alugueis[i].valor;
    }
    printf("Total: %d\n", total);
}
