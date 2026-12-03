-- Grupos, participações e escalas. A resposta da atribuição é única por natureza
-- (uma linha por escala+participação) e idempotente por escrita repetida do mesmo valor.

create table grupo (
    id         uuid         not null primary key,
    unidade_id uuid         not null references unidade (id),
    tipo       text         not null,
    nome       text         not null,
    criado_em  timestamptz  not null
);

create index ix_grupo_unidade on grupo (unidade_id, tipo);

create table participacao (
    id              uuid         not null primary key,
    grupo_id        uuid         not null references grupo (id),
    pessoa_id       uuid         not null references pessoa (id),
    funcao          text         not null default 'PARTICIPANTE',
    inicio_vigencia date         not null,
    fim_vigencia    date,
    criado_em       timestamptz  not null,
    constraint ck_participacao_funcao check (funcao in ('PARTICIPANTE', 'LIDER'))
);

create index ix_participacao_grupo on participacao (grupo_id, fim_vigencia);
create index ix_participacao_pessoa on participacao (pessoa_id, fim_vigencia);

create table escala (
    id         uuid         not null primary key,
    grupo_id   uuid         not null references grupo (id),
    titulo     text         not null,
    inicio_em  timestamptz  not null,
    fim_em     timestamptz,
    status     text         not null default 'RASCUNHO',
    versao     bigint       not null default 0,
    criado_em  timestamptz  not null,
    constraint ck_escala_status check (status in ('RASCUNHO', 'PUBLICADA', 'CANCELADA'))
);

create index ix_escala_grupo on escala (grupo_id, inicio_em);

create table atribuicao (
    id              uuid         not null primary key,
    escala_id       uuid         not null references escala (id),
    participacao_id uuid         not null references participacao (id),
    funcao          text         not null,
    resposta        text         not null default 'PENDENTE',
    respondido_em   timestamptz,
    versao          bigint       not null default 0,
    criado_em       timestamptz  not null,
    constraint uq_atribuicao_escala_participacao unique (escala_id, participacao_id),
    constraint ck_atribuicao_resposta check (resposta in ('PENDENTE', 'CONFIRMADA', 'RECUSADA'))
);

create index ix_atribuicao_escala on atribuicao (escala_id, resposta);
