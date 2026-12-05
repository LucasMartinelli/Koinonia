-- Recuperação de acesso: códigos de ativação ganham finalidade.
-- PRIMEIRO_ACESSO: conta pendente sendo ativada pela primeira vez.
-- RECUPERACAO: conta ativa re-bootstrapando sessão (troca/perda de aparelho).
alter table codigo_ativacao
    add column finalidade varchar(20) not null default 'PRIMEIRO_ACESSO';

alter table codigo_ativacao
    add constraint ck_codigo_ativacao_finalidade check (finalidade in ('PRIMEIRO_ACESSO', 'RECUPERACAO'));
