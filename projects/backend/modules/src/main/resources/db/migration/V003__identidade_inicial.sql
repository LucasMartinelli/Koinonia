-- Identidade e acesso: contas vinculadas ao provedor externo e concessões por escopo.
-- Pessoa pode existir antes da conta; o vínculo conta->pessoa é opcional e posterior.

create table conta_acesso (
    id               uuid         not null primary key,
    projeto_provedor text         not null,
    uid_provedor     text         not null,
    email            text,
    pessoa_id        uuid,
    criado_em        timestamptz  not null,
    constraint uq_conta_provedor unique (projeto_provedor, uid_provedor)
);

-- Concessão: papel + escopo (unidade obrigatória, departamento opcional) + vigência.
-- Cargo eclesiástico não é permissão de software: esta tabela registra apenas o acesso ao sistema.
create table concessao (
    id              uuid         not null primary key,
    conta_id        uuid         not null references conta_acesso (id),
    unidade_id      uuid         not null references unidade (id),
    departamento    text,
    papel           text         not null,
    inicio_vigencia date         not null,
    fim_vigencia    date,
    criado_em       timestamptz  not null,
    constraint ck_concessao_papel check (papel in (
        'ADMINISTRACAO', 'SECRETARIA', 'DIRIGENTE', 'LIDER', 'MEMBRO', 'SUPORTE'
    ))
);

create index ix_concessao_conta on concessao (conta_id, fim_vigencia);
create index ix_concessao_unidade on concessao (unidade_id, papel);
