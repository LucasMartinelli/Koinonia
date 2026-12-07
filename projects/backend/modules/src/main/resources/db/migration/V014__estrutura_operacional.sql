-- Estrutura operacional: toda unidade é antes de tudo uma igreja local potencial.
-- Operacionalidade própria (rol e caixa) é flag explícita; funções territoriais
-- (sede setorial, sede do ministério) são atribuições com vigência — uma igreja
-- operacional acumula função sem deixar de ser igreja local.

alter table unidade drop constraint ck_unidade_situacao;
alter table unidade add constraint ck_unidade_situacao check (situacao in ('ATIVA', 'EM_IMPLANTACAO', 'INATIVA'));

alter table unidade
    add column codigo_institucional text,
    add column operacional boolean not null default true;

create index ix_unidade_codigo on unidade (organizacao_id, codigo_institucional) where codigo_institucional is not null;

-- Função territorial com vigência. A mesma unidade pode acumular funções
-- (a Sede do Ministério é também sede setorial do setor central) e a função
-- pode mudar de unidade ao longo do tempo sem reescrever a hierarquia.
create table unidade_funcao (
    id              uuid         not null primary key,
    unidade_id      uuid         not null references unidade (id),
    funcao          text         not null,
    inicio_vigencia date         not null,
    fim_vigencia    date,
    criado_em       timestamptz  not null,
    constraint ck_unidade_funcao_funcao check (funcao in (
        'SEDE_MINISTERIO', 'SEDE_SETORIAL', 'ADMINISTRACAO_PRINCIPAL'
    ))
);

create unique index uq_unidade_funcao_vigente on unidade_funcao (unidade_id, funcao) where fim_vigencia is null;
create index ix_unidade_funcao_funcao on unidade_funcao (funcao, fim_vigencia);
