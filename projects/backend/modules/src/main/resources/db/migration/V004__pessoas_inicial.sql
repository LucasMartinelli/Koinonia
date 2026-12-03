-- Pessoas e vínculos eclesiásticos. Pessoa não é sinônimo de usuário;
-- vínculo tem categoria, situação e vigência. Categorias são códigos da configuração ministerial.

create table pessoa (
    id                   uuid         not null primary key,
    nome                 text         not null,
    data_nascimento      date,
    email                text,
    telefone             text,
    identificador_externo text,
    criado_em            timestamptz  not null,
    atualizado_em        timestamptz  not null
);

create index ix_pessoa_nome on pessoa (nome);
create index ix_pessoa_identificador_externo on pessoa (identificador_externo) where identificador_externo is not null;

alter table conta_acesso
    add constraint fk_conta_pessoa foreign key (pessoa_id) references pessoa (id);

create table vinculo (
    id              uuid         not null primary key,
    pessoa_id       uuid         not null references pessoa (id),
    unidade_id      uuid         not null references unidade (id),
    categoria       text         not null,
    situacao        text         not null default 'ATIVO',
    inicio_vigencia date         not null,
    fim_vigencia    date,
    criado_em       timestamptz  not null,
    constraint ck_vinculo_situacao check (situacao in ('ATIVO', 'ENCERRADO'))
);

create index ix_vinculo_pessoa on vinculo (pessoa_id, situacao);
create index ix_vinculo_unidade on vinculo (unidade_id, situacao, categoria);
