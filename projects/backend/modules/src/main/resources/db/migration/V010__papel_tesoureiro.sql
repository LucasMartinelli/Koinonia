-- TESOUREIRO entra na matriz de acesso: migrações são imutáveis depois de
-- aplicadas, então a constraint é substituída em migração nova — nunca editada.
alter table concessao drop constraint ck_concessao_papel;

alter table concessao add constraint ck_concessao_papel check (papel in (
    'ADMINISTRACAO', 'SECRETARIA', 'DIRIGENTE', 'LIDER', 'TESOUREIRO', 'MEMBRO', 'SUPORTE'
));
