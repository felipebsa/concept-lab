alugueis = [
  { nome: "Ana", valor: 1500, pago: true },
  { nome: "Bia", valor: 1200, pago: false },
  { nome: "Caio", valor: 950, pago: false }
]

devedores = alugueis.reject { |a| a[:pago] }

devedores.each { |a| puts "#{a[:nome]} deve #{a[:valor]}" }
puts "Total: #{devedores.sum { |a| a[:valor] }}"
