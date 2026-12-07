-- Forma de admissão no vínculo e movimentações de rol derivadas: o vínculo
-- registra como a pessoa entrou (batismo, transferência, aclamação, reconciliação)
-- e a trilha de movimentos é a própria história dos vínculos — nada duplicado.

alter table vinculo add column forma_admissao text;
alter table vinculo add column data_admissao date;

-- a movimentação de rol é leitura derivada dos vínculos: entrada, transferência,
-- desligamento — não existe tabela duplicada de eventos
comment on column vinculo.forma_admissao is 'BATISMO, TRANSFERENCIA, ACLAMACAO, RECONCILIACAO, CADASTRO_INICIAL — código ministerial';
