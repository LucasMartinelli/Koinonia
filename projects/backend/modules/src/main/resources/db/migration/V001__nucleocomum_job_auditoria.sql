-- Núcleo comum: fila de jobs persistente (outbox transacional) e trilha de auditoria.
-- A fila é gravada na mesma transação do negócio; o worker reserva com FOR UPDATE SKIP LOCKED.

create table job (
    id                    uuid         not null primary key,
    tipo                  text         not null,
    chave_idempotencia    text         not null,
    payload               jsonb        not null,
    status                text         not null default 'PENDENTE',
    tentativas            integer      not null default 0,
    proxima_tentativa_em  timestamptz  not null,
    bloqueado_ate         timestamptz,
    criado_em             timestamptz  not null,
    concluido_em          timestamptz,
    ultimo_erro           text,
    constraint uq_job_chave unique (chave_idempotencia),
    constraint ck_job_status check (status in ('PENDENTE', 'EM_EXECUCAO', 'CONCLUIDO', 'FALHA'))
);

create index ix_job_reserva on job (status, proxima_tentativa_em) where status = 'PENDENTE';

-- Auditoria sem conteúdo sensível: ator, contexto, referência, horário e resultado.
create table auditoria_evento (
    id               uuid         not null primary key,
    organizacao_id   uuid,
    ator_conta_id    uuid,
    unidade_id       uuid,
    acao             text         not null,
    referencia_tipo  text         not null,
    referencia_id    text         not null,
    resultado        text         not null,
    criado_em        timestamptz  not null,
    constraint ck_auditoria_resultado check (resultado in ('SUCESSO', 'NEGADO', 'ERRO'))
);

create index ix_auditoria_referencia on auditoria_evento (referencia_tipo, referencia_id);
create index ix_auditoria_ator on auditoria_evento (ator_conta_id, criado_em);
create index ix_auditoria_unidade on auditoria_evento (unidade_id, criado_em);
