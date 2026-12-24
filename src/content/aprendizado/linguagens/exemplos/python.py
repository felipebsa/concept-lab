alugueis = [
    {"nome": "Ana", "valor": 1500, "pago": True},
    {"nome": "Bia", "valor": 1200, "pago": False},
    {"nome": "Caio", "valor": 950, "pago": False},
]

devedores = [a for a in alugueis if not a["pago"]]

for a in devedores:
    print(a["nome"], "deve", a["valor"])

print("Total:", sum(a["valor"] for a in devedores))
