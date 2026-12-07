-- Tesouraria completa: conciliação/estorno de lançamentos, repasses internos
-- pareados e prestação de contas multiestado. Estados legados migram:
-- ABERTO→ABERTA, PRESTADO→ENVIADA, APROVADO→HOMOLOGADA.

alter table lancamento_financeiro add column status text not null default 'PENDENTE';
alter table lancamento_financeiro add column conta_financeira text;
alter table lancamento_financeiro add column movimento_interno boolean not null default false;
alter table lancamento_financeiro add column lancamento_par_id uuid references lancamento_financeiro (id);
alter table lancamento_financeiro add column conciliado_em timestamptz;
alter table lancamento_financeiro add column conciliado_por uuid;
alter table lancamento_financeiro add column estornado_em timestamptz;
alter table lancamento_financeiro add column estornado_por uuid;
alter table lancamento_financeiro add column motivo_estorno text;
alter table lancamento_financeiro add constraint ck_lancamento_status
    check (status in ('PENDENTE', 'CONCILIADO', 'ESTORNADO'));
-- estorno exige motivo: a regra é de banco também, não só de serviço
alter table lancamento_financeiro add constraint ck_estorno_motivo
    check (status <> 'ESTORNADO' or (motivo_estorno is not null and length(trim(motivo_estorno)) > 0));

create index ix_lancamento_par on lancamento_financeiro (lancamento_par_id) where lancamento_par_id is not null;

alter table fechamento_mensal drop constraint ck_fechamento_status;
update fechamento_mensal set status = 'ABERTA' where status = 'ABERTO';
update fechamento_mensal set status = 'ENVIADA' where status = 'PRESTADO';
update fechamento_mensal set status = 'HOMOLOGADA' where status = 'APROVADO';
alter table fechamento_mensal add column enviado_em timestamptz;
alter table fechamento_mensal add column recebido_em timestamptz;
alter table fechamento_mensal add column recebido_por uuid;
alter table fechamento_mensal add column homologado_em timestamptz;
alter table fechamento_mensal add column homologado_por uuid;
alter table fechamento_mensal add column devolvido_em timestamptz;
alter table fechamento_mensal add column devolvido_por uuid;
alter table fechamento_mensal add column motivo_devolucao text;
alter table fechamento_mensal add column valor_recebido_centavos bigint;
update fechamento_mensal set enviado_em = prestado_em where prestado_em is not null;
update fechamento_mensal set homologado_em = aprovado_em, homologado_por = aprovado_por where aprovado_em is not null;
alter table fechamento_mensal add constraint ck_fechamento_status
    check (status in ('ABERTA', 'ENVIADA', 'EM_CONFERENCIA', 'DEVOLVIDA', 'HOMOLOGADA'));
-- devolução exige motivo registrado junto ao estado
alter table fechamento_mensal add constraint ck_devolucao_motivo
    check (status <> 'DEVOLVIDA' or (motivo_devolucao is not null and length(trim(motivo_devolucao)) > 0));
