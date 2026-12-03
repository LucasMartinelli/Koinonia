-- Cadastro completo de pessoas: endereço estruturado, famílias e responsáveis legais.
-- Família é agrupamento pastoral/administrativo e NUNCA implica permissão de acesso.
-- Responsável legal responde por dependente (ex.: menor de idade) com vigência.

alter table pessoa
    add column endereco text,
    add column bairro   text,
    add column cidade   text,
    add column uf       text,
    add column cep      text;

create table familia (
    id             uuid         not null primary key,
    organizacao_id uuid         not null references organizacao (id),
    nome           text         not null,
    criado_em      timestamptz  not null
);

create index ix_familia_organizacao on familia (organizacao_id);

create table familia_membro (
    id         uuid         not null primary key,
    familia_id uuid         not null references familia (id),
    pessoa_id  uuid         not null references pessoa (id),
    papel      text         not null,
    criado_em  timestamptz  not null,
    constraint uq_familia_membro unique (familia_id, pessoa_id)
);

create index ix_familia_membro_pessoa on familia_membro (pessoa_id);

-- Guarda legal com vigência: quem responde por quem, e a partir de quando.
-- Tipo é código da configuração ministerial (ex.: PAI, MAE, TUTOR).
create table responsavel_legal (
    id              uuid         not null primary key,
    dependente_id   uuid         not null references pessoa (id),
    responsavel_id  uuid         not null references pessoa (id),
    tipo            text         not null,
    inicio_vigencia date         not null,
    fim_vigencia    date,
    criado_em       timestamptz  not null
);

create index ix_responsavel_dependente on responsavel_legal (dependente_id, fim_vigencia);
create index ix_responsavel_responsavel on responsavel_legal (responsavel_id, fim_vigencia);
