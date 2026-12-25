<?php

$alugueis = [
    ["nome" => "Ana", "valor" => 1500, "pago" => true],
    ["nome" => "Bia", "valor" => 1200, "pago" => false],
    ["nome" => "Caio", "valor" => 950, "pago" => false],
];

$devedores = array_filter($alugueis, fn($a) => !$a["pago"]);

foreach ($devedores as $a) {
    echo "{$a['nome']} deve {$a['valor']}\n";
}

echo "Total: " . array_sum(array_column($devedores, "valor")) . "\n";
