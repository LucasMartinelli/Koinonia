-- Batismo (pipeline de candidatos e edições), acolhimento de visitantes e
-- relatórios formais com circulação. Estados documentados nas entidades.

create table candidato_batismo (
    id              uuid        not null primary key,
    organizacao_id  uuid        not null references organizacao (id),
    unidade_id      uuid        not null references unidade (id),
    pessoa_id       uuid        not null,
    tipo_entrada    text        not null default 'BATISMO',
    etapa           text        not null default 'INSCRITO',
    edicao_id       uuid,
    observacao      text,
    inscrito_por    uuid        not null,
    criado_em       timestamptz not null,
    concluido_em    timestamptz,
    constraint ck_candidato_tipo check (tipo_entrada in ('BATISMO', 'RECONCILIACAO')),
    constraint ck_candidato_etapa check (etapa in ('INSCRITO', 'EM_PREPARACAO', 'APTO', 'ENCAMINHADO', 'CONCLUIDO', 'DESISTENTE'))
);

create index ix_candidato_unidade on candidato_batismo (unidade_id, etapa);

create table edicao_batismal (
    id              uuid        not null primary key,
    organizacao_id  uuid        not null references organizacao (id),
    unidade_id      uuid        not null references unidade (id),
    titulo          text        not null,
    data            date        not null,
    local           text,
    status          text        not null default 'PLANEJADA',
    criado_por      uuid        not null,
    criado_em       timestamptz not null,
    constraint ck_edicao_status check (status in ('PLANEJADA', 'REALIZADA', 'CANCELADA'))
);

alter table candidato_batismo
    add constraint fk_candidato_edicao foreign key (edicao_id) references edicao_batismal (id);

create table pessoa_acolhida (
    id              uuid        not null primary key,
    organizacao_id  uuid        not null references organizacao (id),
    unidade_id      uuid        not null references unidade (id),
    nome            text        not null,
    telefone        text,
    origem          text,
    primeiro_contato_em date    not null,
    estagio         text        not null default 'NOVO',
    observacao      text,
    criado_por      uuid        not null,
    criado_em       timestamptz not null,
    constraint ck_acolhida_estagio check (estagio in ('NOVO', 'EM_ACOMPANHAMENTO', 'ENCAMINHADO', 'INTEGRADO', 'ARQUIVADO'))
);

create table encaminhamento_acolhimento (
    id              uuid        not null primary key,
    pessoa_acolhida_id uuid     not null references pessoa_acolhida (id),
    grupo_id        uuid        references grupo (id),
    departamento    text,
    status          text        not null default 'PENDENTE',
    parecer         text,
    criado_por      uuid        not null,
    criado_em       timestamptz not null,
    respondido_em   timestamptz,
    constraint ck_encaminhamento_status check (status in ('PENDENTE', 'ACEITO', 'DEVOLVIDO', 'INTEGRADO'))
);

create table passagem_acolhimento (
    id              uuid        not null primary key,
    pessoa_acolhida_id uuid     not null references pessoa_acolhida (id),
    tipo            text        not null,
    anotacao        text,
    registrado_por  uuid        not null,
    criado_em       timestamptz not null
);

create table relatorio_emitido (
    id              uuid        not null primary key,
    organizacao_id  uuid        not null references organizacao (id),
    tipo            text        not null,
    unidade_id      uuid        not null references unidade (id),
    parametros      text,
    competencia     text,
    status          text        not null default 'EMITIDO',
    emitido_por     uuid        not null,
    emitido_em      timestamptz not null,
    recebido_em     timestamptz,
    recebido_por    uuid,
    devolvido_em    timestamptz,
    motivo_devolucao text,
    constraint ck_relatorio_status check (status in ('EMITIDO', 'ENVIADO', 'EM_CONFERENCIA', 'RECEBIDO', 'DEVOLVIDO'))
);

create index ix_relatorio_unidade on relatorio_emitido (unidade_id, tipo);
