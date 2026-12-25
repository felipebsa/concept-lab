create table alugueis (nome text, valor int, pago boolean);

insert into alugueis values
  ('Ana', 1500, true),
  ('Bia', 1200, false),
  ('Caio', 950, false);

select nome || ' deve ' || valor as linha
from alugueis
where not pago
order by nome;

select 'Total: ' || sum(valor) as linha
from alugueis
where not pago;
