-- Importação assistida de pessoas. O lote guarda o arquivo no storage pela chave,
-- cada linha tem chave de origem estável para reprocessamento sem duplicação.
-- Reversão remove apenas o que o lote criou e que não foi alterado legitimamente depois.

create table importacao_lote (
    id                   uuid         not null primary key,
    unidade_id           uuid         not null references unidade (id),
    storage_key          text         not null,
    nome_arquivo         text         not null,
    categoria_vinculo    text         not null,
    status               text         not null default 'ENVIADO',
    total_linhas         integer      not null default 0,
    linhas_validas       integer      not null default 0,
    linhas_invalidas     integer      not null default 0,
    linhas_duplicadas    integer      not null default 0,
    linhas_importadas    integer      not null default 0,
    criado_por_conta_id  uuid         not null,
    criado_em            timestamptz  not null,
    analisado_em         timestamptz,
    aprovado_em          timestamptz,
    executado_em         timestamptz,
    revertido_em         timestamptz,
    constraint ck_importacao_status check (status in (
        'ENVIADO', 'ANALISADO', 'APROVADO', 'EXECUTADO', 'REVERTIDO', 'FALHOU'
    ))
);

create index ix_importacao_lote_unidade on importacao_lote (unidade_id, criado_em);

create table importacao_linha (
    id             uuid         not null primary key,
    lote_id        uuid         not null references importacao_lote (id),
    numero_linha   integer      not null,
    chave_origem   text         not null,
    dados          jsonb        not null,
    status         text         not null,
    erros          jsonb,
    pessoa_id      uuid         references pessoa (id) on delete set null,
    constraint uq_importacao_linha unique (lote_id, numero_linha),
    constraint uq_importacao_chave unique (lote_id, chave_origem),
    constraint ck_importacao_linha_status check (status in (
        'VALIDA', 'INVALIDA', 'DUPLICADO_CANDIDATO', 'IMPORTADA', 'EXISTENTE', 'REVERTIDA', 'PRESERVADA'
    ))
);

create index ix_importacao_linha_lote on importacao_linha (lote_id, status);
