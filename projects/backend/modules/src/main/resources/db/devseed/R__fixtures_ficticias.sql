-- Fixtures fictícias de desenvolvimento e teste — NUNCA dados reais.
-- Aplicadas apenas quando o diretório db/devseed entra nas locations do Flyway
-- (perfil dev e testes). Nomes gerados, sem referência a pessoas ou instituições reais.

insert into organizacao (id, nome_exibido, slug, criado_em) values
    ('00000000-0000-0000-0000-000000000001', 'Organização Exemplo', 'organizacao-exemplo', now())
on conflict do nothing;

insert into unidade (id, organizacao_id, tipo, nome, bairro, cidade, uf, situacao, criado_em) values
    ('00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000001', 'SEDE_DO_MINISTERIO',
     'Sede do Ministério Exemplo', 'Centro', 'Cidade Exemplo', 'EX', 'ATIVA', now()),
    ('00000000-0000-0000-0000-000000000102', '00000000-0000-0000-0000-000000000001', 'IGREJA',
     'Igreja Norte Exemplo', 'Bairro Norte', 'Cidade Exemplo', 'EX', 'ATIVA', now()),
    ('00000000-0000-0000-0000-000000000103', '00000000-0000-0000-0000-000000000001', 'IGREJA',
     'Igreja Sul Exemplo', 'Bairro Sul', 'Cidade Exemplo', 'EX', 'ATIVA', now()),
    ('00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000001', 'SEDE_SETORIAL',
     'Sede Setorial Norte Exemplo', 'Bairro Norte', 'Cidade Exemplo', 'EX', 'ATIVA', now())
on conflict do nothing;

insert into relacao_unidade (id, organizacao_id, origem_id, destino_id, tipo, inicio_vigencia) values
    ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000001',
     '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000103', 'SUBORDINACAO', date '2020-01-01'),
    ('00000000-0000-0000-0000-000000000202', '00000000-0000-0000-0000-000000000001',
     '00000000-0000-0000-0000-000000000101', '00000000-0000-0000-0000-000000000104', 'SUBORDINACAO', date '2020-01-01'),
    ('00000000-0000-0000-0000-000000000203', '00000000-0000-0000-0000-000000000001',
     '00000000-0000-0000-0000-000000000104', '00000000-0000-0000-0000-000000000102', 'SUBORDINACAO', date '2020-01-01')
on conflict do nothing;

-- Pessoas fictícias da jornada: secretária, líder e membro.
insert into pessoa (id, nome, data_nascimento, email, telefone, criado_em, atualizado_em) values
    ('00000000-0000-0000-0000-000000000301', 'Ana Secretária Fictícia', date '1985-03-12',
     'ana.secretaria@exemplo.test', null, now(), now()),
    ('00000000-0000-0000-0000-000000000302', 'Bruno Líder Fictício', date '1990-07-25',
     'bruno.lider@exemplo.test', null, now(), now()),
    ('00000000-0000-0000-0000-000000000303', 'Carla Membro Fictícia', date '1995-11-08',
     'carla.membro@exemplo.test', null, now(), now()),
    ('00000000-0000-0000-0000-000000000304', 'Tiago Tesoureiro Fictício', date '1988-01-30',
     'tiago.tesoureiro@exemplo.test', null, now(), now())
on conflict do nothing;

insert into vinculo (id, pessoa_id, unidade_id, categoria, situacao, inicio_vigencia, criado_em) values
    ('00000000-0000-0000-0000-000000000401', '00000000-0000-0000-0000-000000000301',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000402', '00000000-0000-0000-0000-000000000302',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000403', '00000000-0000-0000-0000-000000000303',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000404', '00000000-0000-0000-0000-000000000304',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now())
on conflict do nothing;

-- Contas vinculadas aos tokens dev: dev:secretaria / dev:lider / dev:membro.
insert into conta_acesso (id, projeto_provedor, uid_provedor, email, pessoa_id, criado_em) values
    ('00000000-0000-0000-0000-000000000501', 'koinonia-dev', 'secretaria',
     'ana.secretaria@exemplo.test', '00000000-0000-0000-0000-000000000301', now()),
    ('00000000-0000-0000-0000-000000000502', 'koinonia-dev', 'lider',
     'bruno.lider@exemplo.test', '00000000-0000-0000-0000-000000000302', now()),
    ('00000000-0000-0000-0000-000000000503', 'koinonia-dev', 'membro',
     'carla.membro@exemplo.test', '00000000-0000-0000-0000-000000000303', now()),
    ('00000000-0000-0000-0000-000000000504', 'koinonia-dev', 'tesoureiro',
     'tiago.tesoureiro@exemplo.test', '00000000-0000-0000-0000-000000000304', now())
on conflict do nothing;

insert into concessao (id, conta_id, unidade_id, departamento, papel, inicio_vigencia, criado_em) values
    ('00000000-0000-0000-0000-000000000601', '00000000-0000-0000-0000-000000000501',
     '00000000-0000-0000-0000-000000000101', null, 'SECRETARIA', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000602', '00000000-0000-0000-0000-000000000502',
     '00000000-0000-0000-0000-000000000101', null, 'LIDER', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000603', '00000000-0000-0000-0000-000000000501',
     '00000000-0000-0000-0000-000000000102', null, 'SECRETARIA', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000604', '00000000-0000-0000-0000-000000000504',
     '00000000-0000-0000-0000-000000000101', null, 'TESOUREIRO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000605', '00000000-0000-0000-0000-000000000504',
     '00000000-0000-0000-0000-000000000104', null, 'TESOUREIRO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000606', '00000000-0000-0000-0000-000000000504',
     '00000000-0000-0000-0000-000000000102', null, 'TESOUREIRO', date '2020-01-01', now())
on conflict do nothing;

-- Grupo fictício com líder e membro participantes.
insert into grupo (id, unidade_id, tipo, nome, criado_em) values
    ('00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000101', 'EQUIPE',
     'Equipe de Apoio Fictícia', now())
on conflict do nothing;

insert into participacao (id, grupo_id, pessoa_id, funcao, inicio_vigencia, criado_em) values
    ('00000000-0000-0000-0000-000000000801', '00000000-0000-0000-0000-000000000701',
     '00000000-0000-0000-0000-000000000302', 'LIDER', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000802', '00000000-0000-0000-0000-000000000701',
     '00000000-0000-0000-0000-000000000303', 'PARTICIPANTE', date '2020-01-01', now())
on conflict do nothing;
