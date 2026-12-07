-- Coletivos: participação volta a ser vínculo puro de pessoa com coletivo.
-- Liderança/regência migram para nomeações tipadas (V015) — função organizacional
-- com peso eclesiástico não é atributo de vínculo comum. Grupo ganha departamento
-- (recorte de alçada) e encerramento lógico (dissolução preserva histórico).

alter table grupo
    add column departamento text,
    add column encerrado_em timestamptz;

insert into nomeacao (id, pessoa_id, unidade_id, tipo, grupo_id, funcao_exibicao, inicio_vigencia, autoridade, criado_em)
select gen_random_uuid(), p.pessoa_id, g.unidade_id, 'LIDER_COLETIVO', p.grupo_id,
       'Líder de ' || g.nome, p.inicio_vigencia, 'Migração de modelo', now()
from participacao p
join grupo g on g.id = p.grupo_id
where p.funcao = 'LIDER' and p.fim_vigencia is null
on conflict do nothing;

alter table participacao drop column funcao;
