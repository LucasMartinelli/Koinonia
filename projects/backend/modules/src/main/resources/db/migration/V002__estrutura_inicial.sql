-- Estrutura institucional: organização raiz da instância, unidades e relações com vigência.
-- Tipos de unidade e de relação são códigos de texto vindos da configuração ministerial,
-- nunca enums fixos do núcleo.

create table organizacao (
    id           uuid         not null primary key,
    nome_exibido text         not null,
    slug         text         not null,
    criado_em    timestamptz  not null,
    constraint uq_organizacao_slug unique (slug)
);

create table unidade (
    id             uuid         not null primary key,
    organizacao_id uuid         not null references organizacao (id),
    tipo           text         not null,
    nome           text         not null,
    endereco       text,
    bairro         text,
    cidade         text,
    uf             text,
    situacao       text         not null default 'ATIVA',
    criado_em      timestamptz  not null,
    constraint ck_unidade_situacao check (situacao in ('ATIVA', 'INATIVA'))
);

create index ix_unidade_organizacao on unidade (organizacao_id, tipo);

-- Relação entre unidades com direção, tipo e vigência.
-- Em SUBORDINACAO, origem é a unidade superior e destino a subordinada (setor -> congregação).
create table relacao_unidade (
    id              uuid         not null primary key,
    organizacao_id  uuid         not null references organizacao (id),
    origem_id       uuid         not null references unidade (id),
    destino_id      uuid         not null references unidade (id),
    tipo            text         not null,
    inicio_vigencia date         not null,
    fim_vigencia    date,
    constraint uq_relacao_vigente unique (organizacao_id, origem_id, destino_id, tipo, inicio_vigencia)
);

create index ix_relacao_destino on relacao_unidade (destino_id, tipo, fim_vigencia);
create index ix_relacao_origem on relacao_unidade (origem_id, tipo, fim_vigencia);
