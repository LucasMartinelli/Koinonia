-- Cargos eclesiásticos e nomeações organizacionais. Três conceitos separados:
-- cargo eclesiástico (fato da vida ministerial da pessoa, com vigência),
-- nomeação organizacional (função em coletivo/departamento/unidade, ato de
-- autoridade competente) e papel de software (concessão de acesso — já existe).
-- Nenhum dos três implica os outros.

create table cargo_pessoa (
    id              uuid         not null primary key,
    pessoa_id       uuid         not null references pessoa (id),
    unidade_id      uuid         not null references unidade (id),
    cargo           text         not null,
    inicio_vigencia date         not null,
    fim_vigencia    date,
    autoridade      text,
    criado_em       timestamptz  not null
);

create index ix_cargo_pessoa on cargo_pessoa (pessoa_id, fim_vigencia);
create index ix_cargo_unidade on cargo_pessoa (unidade_id, cargo, fim_vigencia);

-- Nomeação tipada. grupo_id é referência fraca ao coletivo (a integridade é
-- validada no application service via porta — o módulo de nomeações não conhece
-- grupos para não criar ciclo de dependência). A unicidade vigente usa coalesce
-- porque NULL não colide em índice único do PostgreSQL.
create table nomeacao (
    id              uuid         not null primary key,
    pessoa_id       uuid         not null references pessoa (id),
    unidade_id      uuid         not null references unidade (id),
    tipo            text         not null,
    departamento    text,
    grupo_id        uuid,
    funcao_exibicao text         not null,
    inicio_vigencia date         not null,
    fim_vigencia    date,
    autoridade      text,
    interina        boolean      not null default false,
    criado_em       timestamptz  not null,
    constraint ck_nomeacao_tipo check (tipo in (
        'LIDER_COLETIVO', 'REGENTE_COLETIVO', 'PROFESSOR_EBD', 'SUPERINTENDENTE_EBD',
        'COORDENADOR_DEPARTAMENTO', 'SECRETARIA_LOCAL', 'TESOUREIRO_LOCAL', 'OUTRA'
    ))
);

create unique index uq_nomeacao_vigente on nomeacao
    (pessoa_id, tipo, unidade_id, coalesce(grupo_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(departamento, ''))
    where fim_vigencia is null;
create index ix_nomeacao_grupo on nomeacao (grupo_id, tipo, fim_vigencia);
create index ix_nomeacao_unidade on nomeacao (unidade_id, tipo, fim_vigencia);
create index ix_nomeacao_pessoa on nomeacao (pessoa_id, fim_vigencia);
