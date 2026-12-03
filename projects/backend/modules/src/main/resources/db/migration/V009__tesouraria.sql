-- Tesouraria: entradas por unidade com prestação de contas hierárquica.
-- Não é ERP de tesouraria completa — é o fluxo de registro e consolidação
-- congregação → setorial → sede. Dinheiro em centavos: ponto flutuante
-- jamais representa valor monetário.

create table lancamento_financeiro (
    id                 uuid          not null primary key,
    organizacao_id     uuid          not null references organizacao (id),
    unidade_id         uuid          not null references unidade (id),
    tipo               text          not null,
    categoria          text          not null,
    valor_centavos     bigint        not null,
    data_lancamento    date          not null,
    descricao          text,
    comprovante_chave  text,
    registrado_por     uuid          not null,
    criado_em          timestamptz   not null,
    constraint ck_lancamento_tipo check (tipo in ('ENTRADA', 'SAIDA')),
    constraint ck_lancamento_valor check (valor_centavos > 0)
);

create index ix_lancamento_unidade_mes on lancamento_financeiro (unidade_id, data_lancamento);

-- Fechamento mensal por unidade: a máquina de estados da prestação de contas.
-- ABERTO → PRESTADO (trava os lançamentos do mês) → APROVADO (pelo superior).
create table fechamento_mensal (
    id               uuid          not null primary key,
    organizacao_id   uuid          not null references organizacao (id),
    unidade_id       uuid          not null references unidade (id),
    ano              integer       not null,
    mes              integer       not null,
    status           text          not null default 'ABERTO',
    prestado_em      timestamptz,
    aprovado_em      timestamptz,
    aprovado_por     uuid,
    observacao       text,
    criado_em        timestamptz   not null,
    constraint uq_fechamento unique (unidade_id, ano, mes),
    constraint ck_fechamento_mes check (mes between 1 and 12),
    constraint ck_fechamento_status check (status in ('ABERTO', 'PRESTADO', 'APROVADO'))
);
