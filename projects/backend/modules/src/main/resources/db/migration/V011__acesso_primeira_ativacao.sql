-- SPEC-F02: CPF protegido, conta pendente de ativação, códigos presenciais
-- e ciclo de vida/abrangência explícita das concessões.
-- CPF não é armazenado em claro: apenas HMAC por organização e máscara parcial.

alter table pessoa
    add column cpf_hash text,
    add column cpf_mascarado text;

create unique index uq_pessoa_cpf_hash on pessoa (cpf_hash) where cpf_hash is not null;

alter table conta_acesso
    alter column projeto_provedor drop not null,
    alter column uid_provedor drop not null,
    add column situacao text not null default 'ATIVA';

alter table conta_acesso
    add constraint ck_conta_situacao check (situacao in (
        'PENDENTE_ATIVACAO', 'ATIVA', 'SUSPENSA', 'ENCERRADA'
    ));

create index ix_conta_pessoa on conta_acesso (pessoa_id) where pessoa_id is not null;
create unique index uq_conta_pendente_por_pessoa on conta_acesso (pessoa_id)
    where situacao = 'PENDENTE_ATIVACAO' and pessoa_id is not null;
create unique index uq_conta_ativa_por_pessoa on conta_acesso (pessoa_id)
    where situacao = 'ATIVA' and pessoa_id is not null;

alter table concessao
    add column abrangencia text not null default 'SOMENTE_UNIDADE',
    add column revogado_em timestamptz,
    add column revogado_por_conta_id uuid references conta_acesso (id);

alter table concessao
    add constraint ck_concessao_abrangencia check (abrangencia in (
        'SOMENTE_UNIDADE', 'UNIDADE_E_SUBORDINADAS'
    ));

create index ix_concessao_unidade_abrangencia on concessao (unidade_id, papel, abrangencia);

-- O código nunca é persistido em claro. O hash indexado localiza o código candidato;
-- consumo, invalidação, expiração e tentativas são avaliados na transação de ativação.
create table codigo_ativacao (
    id                  uuid         not null primary key,
    conta_id            uuid         not null references conta_acesso (id),
    pessoa_id           uuid         not null references pessoa (id),
    organizacao_id      uuid         not null references organizacao (id),
    unidade_id          uuid         not null references unidade (id),
    codigo_hash         text         not null,
    tentativas          integer      not null default 0,
    criado_por_conta_id uuid         not null references conta_acesso (id),
    criado_em           timestamptz  not null,
    expira_em           timestamptz  not null,
    consumido_em        timestamptz,
    invalidado_em       timestamptz,
    constraint uq_codigo_ativacao_hash unique (codigo_hash),
    constraint ck_codigo_tentativas check (tentativas >= 0)
);

create unique index uq_codigo_ativacao_ativo_por_conta on codigo_ativacao (conta_id)
    where consumido_em is null and invalidado_em is null;

create index ix_codigo_ativacao_conta on codigo_ativacao (conta_id, criado_em);
create index ix_codigo_ativacao_pessoa on codigo_ativacao (pessoa_id, criado_em);
