package main

import "fmt"

type Aluguel struct {
	Nome  string
	Valor int
	Pago  bool
}

func main() {
	alugueis := []Aluguel{
		{"Ana", 1500, true},
		{"Bia", 1200, false},
		{"Caio", 950, false},
	}

	total := 0
	for _, a := range alugueis {
		if a.Pago {
			continue
		}
		fmt.Println(a.Nome, "deve", a.Valor)
		total += a.Valor
	}
	fmt.Println("Total:", total)
}
