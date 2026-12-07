-- Avisos dirigidos a coletivos e departamentos: a audiência GRUPO/DEPARTAMENTO
-- resolve o destinatário pela participação vigente, não por lista congelada —
-- quem entra no coletivo depois passa a ver, quem sai deixa de ver.
alter table aviso add column grupo_id uuid references grupo (id);
alter table aviso add column departamento text;
alter table aviso drop constraint ck_aviso_audiencia;
alter table aviso add constraint ck_aviso_audiencia
    check (audiencia in ('GRUPO', 'DEPARTAMENTO', 'UNIDADE', 'SUBARVORE', 'ORGANIZACAO', 'PUBLICA'));

create index ix_aviso_grupo on aviso (grupo_id) where grupo_id is not null;
