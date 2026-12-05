-- Auditoria de banco 2026-12-05: integridade sob concorrência, índices dos padrões
-- reais de consulta, checks temporais e anti-sobreposição onde a cardinalidade é
-- inequívoca. Migrações são imutáveis — correções futuras entram em migration nova.

-- ---------------------------------------------------------------------------
-- 1. Idempotência da importação: identificador externo é chave de reprocessamento
--    e precisa de unicidade física — o check-then-insert da aplicação não fecha
--    a corrida entre dois lotes aprovados executados em paralelo.
-- ---------------------------------------------------------------------------
drop index ix_pessoa_identificador_externo;

create unique index uq_pessoa_identificador_externo on pessoa (identificador_externo)
    where identificador_externo is not null;

-- ---------------------------------------------------------------------------
-- 2. Índices dos padrões reais de consulta.
-- ---------------------------------------------------------------------------
-- /me/escalas entra por participacao.pessoa_id e junta atribuições por participacao_id;
-- sem este índice o join de atribuicao fazia scan.
create index ix_atribuicao_participacao on atribuicao (participacao_id);

-- Caixa de avisos lê ciências por pessoa; a unique (aviso_id, pessoa_id) não atende.
-- Composta para cobrir a consulta (só aviso_id é projetado).
create index ix_ciencia_aviso_pessoa on ciencia_aviso (pessoa_id, aviso_id);

-- Homônimo da importação: findByNomeIgnoreCaseAndDataNascimento usa upper(nome),
-- que o índice simples em nome não atendia.
drop index ix_pessoa_nome;
create index ix_pessoa_homonimo on pessoa (data_nascimento, upper(nome));

-- Travessia da hierarquia consulta por organização+tipo; a unique existente só
-- ajuda o prefixo organização (seletividade nula em instância mono-organização).
create index ix_relacao_org_tipo on relacao_unidade (organizacao_id, tipo, origem_id, destino_id);

-- Redundantes: cobertos por índices mais largos já existentes.
drop index ix_ciencia_aviso;       -- coberto pela unique (aviso_id, pessoa_id)
drop index ix_concessao_unidade;   -- coberto por (unidade_id, papel, abrangencia)

-- Fila: dentro do índice parcial o status é constante — coluna desperdiçada.
drop index ix_job_reserva;
create index ix_job_reserva on job (proxima_tentativa_em, criado_em) where status = 'PENDENTE';

-- ---------------------------------------------------------------------------
-- 3. Checks temporais e de forma — invariantes que hoje só existiam na aplicação.
-- ---------------------------------------------------------------------------
alter table vinculo
    add constraint ck_vinculo_vigencia check (fim_vigencia is null or fim_vigencia >= inicio_vigencia);
alter table participacao
    add constraint ck_participacao_vigencia check (fim_vigencia is null or fim_vigencia >= inicio_vigencia);
alter table responsavel_legal
    add constraint ck_responsavel_vigencia check (fim_vigencia is null or fim_vigencia >= inicio_vigencia),
    add constraint ck_responsavel_distinto check (dependente_id <> responsavel_id);
alter table concessao
    add constraint ck_concessao_vigencia check (fim_vigencia is null or fim_vigencia >= inicio_vigencia);
alter table relacao_unidade
    add constraint ck_relacao_vigencia check (fim_vigencia is null or fim_vigencia >= inicio_vigencia),
    add constraint ck_relacao_distinta check (origem_id <> destino_id);
alter table evento
    add constraint ck_evento_intervalo check (fim_em is null or fim_em >= inicio_em);
alter table escala
    add constraint ck_escala_intervalo check (fim_em is null or fim_em >= inicio_em);
alter table aviso
    add constraint ck_aviso_validade check (validade_fim is null or validade_fim >= validade_inicio);
alter table importacao_lote
    add constraint ck_importacao_contadores check (total_linhas >= 0 and linhas_validas >= 0
        and linhas_invalidas >= 0 and linhas_duplicadas >= 0 and linhas_importadas >= 0);
alter table job
    add constraint ck_job_tentativas check (tentativas >= 0);

-- ---------------------------------------------------------------------------
-- 4. Atores operacionais com FK real — contas nunca são removidas fisicamente,
--    então a referência não impede preservação histórica.
-- ---------------------------------------------------------------------------
alter table importacao_lote
    add constraint fk_importacao_criador foreign key (criado_por_conta_id) references conta_acesso (id);
alter table lancamento_financeiro
    add constraint fk_lancamento_registrador foreign key (registrado_por) references conta_acesso (id);
alter table fechamento_mensal
    add constraint fk_fechamento_aprovador foreign key (aprovado_por) references conta_acesso (id);

-- ---------------------------------------------------------------------------
-- 5. Anti-sobreposição onde a cardinalidade é inequívoca: mesma pessoa no mesmo
--    grupo, mesmo par dependente+responsável e mesma relação origem/destino/tipo
--    nunca podem ter vigências sobrepostas — seriam duplicatas sem significado.
--    Vigência é inclusiva nos dois extremos ('[]'), como na regra vigenteEm().
--    vínculo e concessão ficam fora de propósito: transferência e revogação têm
--    semântica de transição que exige decisão de produto antes de endurecer.
-- ---------------------------------------------------------------------------
create extension if not exists btree_gist;

alter table participacao
    add constraint ex_participacao_sobreposicao exclude using gist (
        grupo_id with =,
        pessoa_id with =,
        daterange(inicio_vigencia, coalesce(fim_vigencia, 'infinity'::date), '[]') with &&
    );

alter table responsavel_legal
    add constraint ex_responsavel_sobreposicao exclude using gist (
        dependente_id with =,
        responsavel_id with =,
        daterange(inicio_vigencia, coalesce(fim_vigencia, 'infinity'::date), '[]') with &&
    );

alter table relacao_unidade
    add constraint ex_relacao_sobreposicao exclude using gist (
        origem_id with =,
        destino_id with =,
        tipo with =,
        daterange(inicio_vigencia, coalesce(fim_vigencia, 'infinity'::date), '[]') with &&
    );
