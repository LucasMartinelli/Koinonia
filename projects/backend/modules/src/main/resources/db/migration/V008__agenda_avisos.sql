-- Agenda e avisos. O evento ministerial é publicado UMA vez e referenciado pelas
-- unidades — nunca recopiado: por isso o cancelamento propaga sem trabalho extra.
-- Audiência é código de escopo resolvido pela política de visibilidade do núcleo.

create table evento (
    id                 uuid         not null primary key,
    organizacao_id     uuid         not null references organizacao (id),
    unidade_origem_id  uuid         not null references unidade (id),
    grupo_id           uuid         references grupo (id),
    titulo             text         not null,
    descricao          text,
    local              text,
    inicio_em          timestamptz  not null,
    fim_em             timestamptz,
    recorrencia        text         not null default 'NENHUMA',
    audiencia          text         not null,
    status             text         not null default 'PUBLICADO',
    cancelado_em       timestamptz,
    criado_em          timestamptz  not null,
    constraint ck_evento_status check (status in ('PUBLICADO', 'CANCELADO')),
    constraint ck_evento_audiencia check (audiencia in ('GRUPO', 'UNIDADE', 'SUBARVORE', 'ORGANIZACAO', 'PUBLICA')),
    constraint ck_evento_recorrencia check (recorrencia in ('NENHUMA', 'SEMANAL', 'MENSAL'))
);

create index ix_evento_unidade on evento (unidade_origem_id, inicio_em);
create index ix_evento_audiencia on evento (audiencia, status, inicio_em);

create table aviso (
    id                 uuid         not null primary key,
    organizacao_id     uuid         not null references organizacao (id),
    unidade_origem_id  uuid         not null references unidade (id),
    titulo             text         not null,
    corpo              text         not null,
    audiencia          text         not null,
    exige_ciencia      boolean      not null default false,
    validade_inicio    date         not null,
    validade_fim       date,
    status             text         not null default 'PUBLICADO',
    criado_em          timestamptz  not null,
    constraint ck_aviso_status check (status in ('PUBLICADO', 'REVOGADO')),
    constraint ck_aviso_audiencia check (audiencia in ('UNIDADE', 'SUBARVORE', 'ORGANIZACAO', 'PUBLICA'))
);

create index ix_aviso_unidade on aviso (unidade_origem_id, criado_em);

-- Ciência explícita: uma linha por aviso+pessoa, idempotente por natureza.
create table ciencia_aviso (
    id             uuid         not null primary key,
    aviso_id       uuid         not null references aviso (id),
    pessoa_id      uuid         not null references pessoa (id),
    registrado_em  timestamptz  not null,
    constraint uq_ciencia_aviso unique (aviso_id, pessoa_id)
);

create index ix_ciencia_aviso on ciencia_aviso (aviso_id);
