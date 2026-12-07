-- EBD: chamadas dominicais com registros e visitantes avulsos, recessos que
-- bloqueiam chamada sem contar falta, e pedidos trimestrais de revistas com
-- snapshot congelado no envio. Salas são coletivos (grupo tipo SALA_EBD) e
-- matrícula é participação — esta migração não recria o que já existe.

create table chamada_ebd (
    id              uuid        not null primary key,
    organizacao_id  uuid        not null references organizacao (id),
    unidade_id      uuid        not null references unidade (id),
    grupo_id        uuid        not null references grupo (id),
    data            date        not null,
    registrada_por  uuid        not null,
    criado_em       timestamptz not null,
    atualizado_em   timestamptz not null,
    constraint uq_chamada unique (grupo_id, data)
);

create table chamada_registro (
    id              uuid        not null primary key,
    chamada_id      uuid        not null references chamada_ebd (id) on delete cascade,
    pessoa_id       uuid,
    nome_visitante  text,
    presente        boolean     not null default true,
    criado_em       timestamptz not null,
    -- registro nominal ou visitante avulso — nunca os dois, nunca nenhum
    constraint ck_registro_alvo check ((pessoa_id is not null and nome_visitante is null)
        or (pessoa_id is null and nome_visitante is not null))
);

create index ix_chamada_grupo_data on chamada_ebd (grupo_id, data);
create index ix_registro_chamada on chamada_registro (chamada_id);

create table recesso_ebd (
    id              uuid        not null primary key,
    organizacao_id  uuid        not null references organizacao (id),
    unidade_id      uuid        not null references unidade (id),
    data            date        not null,
    motivo          text        not null,
    criado_por      uuid        not null,
    criado_em       timestamptz not null,
    constraint uq_recesso unique (unidade_id, data)
);

create table pedido_revista (
    id              uuid        not null primary key,
    organizacao_id  uuid        not null references organizacao (id),
    unidade_id      uuid        not null references unidade (id),
    ano             integer     not null,
    trimestre       integer     not null,
    status          text        not null default 'ABERTO',
    enviado_em      timestamptz,
    criado_em       timestamptz not null,
    constraint uq_pedido unique (unidade_id, ano, trimestre),
    constraint ck_pedido_trimestre check (trimestre between 1 and 4),
    constraint ck_pedido_status check (status in ('ABERTO', 'ENVIADO'))
);

create table pedido_revista_item (
    id                  uuid        not null primary key,
    pedido_id           uuid        not null references pedido_revista (id) on delete cascade,
    grupo_id            uuid        not null references grupo (id),
    quantidade          integer     not null,
    ajustado_por        uuid,
    ajustado_em         timestamptz,
    constraint uq_pedido_item unique (pedido_id, grupo_id),
    constraint ck_item_quantidade check (quantidade >= 0)
);
