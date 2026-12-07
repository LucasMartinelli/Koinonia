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
     'tiago.tesoureiro@exemplo.test', null, now(), now()),
    ('00000000-0000-0000-0000-000000000305', 'Marina Administração Fictícia', date '1982-04-18',
     'marina.administracao@exemplo.test', null, now(), now()),
    ('00000000-0000-0000-0000-000000000306', 'Paulo Dirigente Fictício', date '1979-09-02',
     'paulo.dirigente@exemplo.test', null, now(), now()),
    ('00000000-0000-0000-0000-000000000307', 'Sofia Secretária Setorial Fictícia', date '1987-06-21',
     'sofia.setorial@exemplo.test', null, now(), now())
on conflict do nothing;

insert into vinculo (id, pessoa_id, unidade_id, categoria, situacao, inicio_vigencia, criado_em) values
    ('00000000-0000-0000-0000-000000000401', '00000000-0000-0000-0000-000000000301',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000402', '00000000-0000-0000-0000-000000000302',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000403', '00000000-0000-0000-0000-000000000303',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000404', '00000000-0000-0000-0000-000000000304',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000405', '00000000-0000-0000-0000-000000000305',
     '00000000-0000-0000-0000-000000000101', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000406', '00000000-0000-0000-0000-000000000306',
     '00000000-0000-0000-0000-000000000102', 'MEMBRO', 'ATIVO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000407', '00000000-0000-0000-0000-000000000307',
     '00000000-0000-0000-0000-000000000104', 'MEMBRO', 'ATIVO', date '2020-01-01', now())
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
     'tiago.tesoureiro@exemplo.test', '00000000-0000-0000-0000-000000000304', now()),
    ('00000000-0000-0000-0000-000000000505', 'koinonia-dev', 'administracao',
     'marina.administracao@exemplo.test', '00000000-0000-0000-0000-000000000305', now()),
    ('00000000-0000-0000-0000-000000000506', 'koinonia-dev', 'dirigente',
     'paulo.dirigente@exemplo.test', '00000000-0000-0000-0000-000000000306', now()),
    ('00000000-0000-0000-0000-000000000507', 'koinonia-dev', 'secretaria-setorial',
     'sofia.setorial@exemplo.test', '00000000-0000-0000-0000-000000000307', now())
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

insert into concessao (id, conta_id, unidade_id, departamento, papel, abrangencia, inicio_vigencia, criado_em) values
    ('00000000-0000-0000-0000-000000000607', '00000000-0000-0000-0000-000000000505',
     '00000000-0000-0000-0000-000000000101', null, 'ADMINISTRACAO', 'UNIDADE_E_SUBORDINADAS', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000608', '00000000-0000-0000-0000-000000000506',
     '00000000-0000-0000-0000-000000000102', null, 'DIRIGENTE', 'SOMENTE_UNIDADE', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000609', '00000000-0000-0000-0000-000000000507',
     '00000000-0000-0000-0000-000000000104', null, 'SECRETARIA', 'UNIDADE_E_SUBORDINADAS', date '2020-01-01', now())
on conflict do nothing;

-- Grupo fictício com líder e membro participantes.
insert into grupo (id, unidade_id, tipo, nome, criado_em) values
    ('00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000101', 'EQUIPE',
     'Equipe de Apoio Fictícia', now())
on conflict do nothing;

insert into participacao (id, grupo_id, pessoa_id, inicio_vigencia, criado_em) values
    ('00000000-0000-0000-0000-000000000801', '00000000-0000-0000-0000-000000000701',
     '00000000-0000-0000-0000-000000000302', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000802', '00000000-0000-0000-0000-000000000701',
     '00000000-0000-0000-0000-000000000303', date '2020-01-01', now())
on conflict do nothing;

-- Liderança do líder fictício é nomeação tipada, nunca atributo do vínculo.
insert into nomeacao (id, pessoa_id, unidade_id, tipo, grupo_id, funcao_exibicao, inicio_vigencia, autoridade, criado_em) values
    ('00000000-0000-0000-0000-000000000901', '00000000-0000-0000-0000-000000000302',
     '00000000-0000-0000-0000-000000000101', 'LIDER_COLETIVO', '00000000-0000-0000-0000-000000000701',
     'Líder da equipe de apoio', date '2020-01-01', 'Dirigente fictício', now())
on conflict do nothing;

-- Funções territoriais das sedes: a unidade é antes uma igreja local; a função é a camada adicional.
insert into unidade_funcao (id, unidade_id, funcao, inicio_vigencia, criado_em) values
    ('00000000-0000-0000-0000-000000000a01', '00000000-0000-0000-0000-000000000101',
     'SEDE_MINISTERIO', date '2020-01-01', now()),
    ('00000000-0000-0000-0000-000000000a02', '00000000-0000-0000-0000-000000000104',
     'SEDE_SETORIAL', date '2020-01-01', now())
on conflict do nothing;

-- Sala de EBD fictícia com professor nomeado — exploração manual do módulo de EBD.
insert into grupo (id, unidade_id, tipo, nome, departamento, criado_em) values
    ('00000000-0000-0000-0000-000000000702', '00000000-0000-0000-0000-000000000101', 'SALA_EBD',
     'Sala de Jovens Fictícia', 'ENSINO', now())
on conflict do nothing;

insert into participacao (id, grupo_id, pessoa_id, inicio_vigencia, criado_em) values
    ('00000000-0000-0000-0000-000000000803', '00000000-0000-0000-0000-000000000702',
     '00000000-0000-0000-0000-000000000303', date '2020-01-01', now())
on conflict do nothing;

insert into nomeacao (id, pessoa_id, unidade_id, tipo, departamento, grupo_id, funcao_exibicao,
                      inicio_vigencia, autoridade, interina, criado_em) values
    ('00000000-0000-0000-0000-000000000902', '00000000-0000-0000-0000-000000000302',
     '00000000-0000-0000-0000-000000000101', 'PROFESSOR_EBD', 'ENSINO', '00000000-0000-0000-0000-000000000702',
     'Professor de EBD', date '2020-01-01', 'secretaria fictícia', false, now())
on conflict do nothing;
