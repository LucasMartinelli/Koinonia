-- Secretaria processual: solicitações com custódia e trilha, documentos com
-- numeração por tipo/unidade/ano e segunda via vinculada.

create table solicitacao (
    id                  uuid        not null primary key,
    organizacao_id      uuid        not null references organizacao (id),
    tipo                text        not null,
    pessoa_id           uuid        not null,
    unidade_origem_id   uuid        not null references unidade (id),
    unidade_destino_id  uuid        references unidade (id),
    status              text        not null default 'ABERTA',
    etapa               text        not null,
    custodia_unidade_id uuid        not null references unidade (id),
    detalhe             text,
    motivo_encerramento text,
    criado_por          uuid        not null,
    criado_em           timestamptz not null,
    concluido_em        timestamptz,
    constraint ck_solicitacao_status check (status in ('ABERTA', 'CONCLUIDA', 'RECUSADA', 'CANCELADA')),
    constraint ck_solicitacao_tipo check (tipo in ('TRANSFERENCIA_MEMBRO', 'INDICACAO_MINISTERIO', 'SOLICITACAO_DOCUMENTO'))
);

create index ix_solicitacao_custodia on solicitacao (custodia_unidade_id, status);
create index ix_solicitacao_pessoa on solicitacao (pessoa_id);

create table solicitacao_trilha (
    id              uuid        not null primary key,
    solicitacao_id  uuid        not null references solicitacao (id),
    ator_conta_id   uuid        not null,
    unidade_id      uuid        not null,
    acao            text        not null,
    etapa           text        not null,
    parecer         text,
    criado_em       timestamptz not null
);

create index ix_trilha_solicitacao on solicitacao_trilha (solicitacao_id);

-- numeração sequencial por tipo/unidade/ano — linha criada preguiçosamente,
-- incremento sob select for update na mesma transação da emissão
create table documento_numeracao (
    unidade_id  uuid    not null references unidade (id),
    tipo        text    not null,
    ano         integer not null,
    proximo     integer not null,
    primary key (unidade_id, tipo, ano)
);

create table documento (
    id                  uuid        not null primary key,
    organizacao_id      uuid        not null references organizacao (id),
    tipo                text        not null,
    numero              integer     not null,
    ano                 integer     not null,
    numero_formatado    text        not null,
    pessoa_id           uuid        not null,
    unidade_id          uuid        not null references unidade (id),
    solicitacao_id      uuid        references solicitacao (id),
    documento_origem_id uuid        references documento (id),
    via                 integer     not null default 1,
    status              text        not null default 'EMITIDO',
    referencia          text,
    emitido_por         uuid        not null,
    emitido_em          timestamptz not null,
    valido_ate          date,
    constraint ck_documento_status check (status in ('EMITIDO', 'ANULADO')),
    constraint ck_documento_via check (via >= 1)
);

create index ix_documento_pessoa on documento (pessoa_id);
create index ix_documento_unidade on documento (unidade_id, tipo, ano);
