# Progresso — alinhamento do backend ao admin (trabalho em curso)

Registro operacional de continuidade. Verificar com `./mvnw test` em `projects/backend`.
Para teste rápido: `./mvnw test -o -pl api -am -Dtest='NomeDoTeste' -Dsurefire.failIfNoSpecifiedTests=false`.

## Estado concluído nesta rodada

- Migrations V014 (estrutura operacional: `unidade.operacional`, `codigo_institucional`, situação EM_IMPLANTACAO, `unidade_funcao`), V015 (`cargo_pessoa`, `nomeacao`), V016 (grupo +departamento/encerrado_em, participação sem `funcao` — líderes migrados para nomeações).
- Config ministerial: `departamentos`, `cargosEclesiasticos` em padrao.yml e ministerio-alternativo.yml; `tiposGrupo` agora GRUPO_CONGREGACIONAL/GRUPO_MUSICAL/SALA_EBD/EQUIPE/COLETIVO.
- Módulo `nomeacoes` criado (registrado em MODULOS no ArquiteturaModulosTest): domain, service (max 3 por função, DIRIGENTE institui líderes/regentes, superintendência institui professores, vínculo exigido na unidade), controller, `NomeacaoConsultaAdapter` implementando `identidade.api.NomeacaoConsultaPort`.
- Grupos refatorado: participação é vínculo puro, dissolução lógica, liderança via nomeações; `ColetivoConsultaAdapter` implementa `nomeacoes.api.ColetivoConsultaPort`.
- `EstruturaOperacoes.UnidadeInfo` ganhou operacional/codigoInstitucional/funcoesVigentes + `nivelOperacional()`; `unidadeSuperiorImediata`.
- `EstruturaInstitucionalPort.UnidadeBasica` ganhou tipo/operacional/nivelOperacional.
- `Capability` enum criado em identidade.api; `CapacidadesEfetivasService` criado (matriz papel×nível×nomeações).
- CodigoErro: entradas novas para nomeações/solicitações/documentos/tesouraria/ebd/batismo/acolhimento/relatórios.
- devseed atualizado: participações sem funcao, nomeação do líder, unidade_funcao das sedes.

## Pendente imediato (ordem)

1. Evoluir CapabilitiesController para usar CapacidadesEfetivasService (shape: concessões+unidade+capabilities). ATENÇÃO: método `resolver` tem lógica quebrada de subordinadas — revisar/simplificar.
2. Tesouraria: V017 (lancamento +status/conta/par/movimento_interno/estorno; conta_financeira; fechamento multiestado ABERTA/ENVIADA/EM_CONFERENCIA/DEVOLVIDA/HOMOLOGADA com migração ABERTO→ABERTA, PRESTADO→ENVIADA, APROVADO→HOMOLOGADA), repasses pareados, ciclo completo.
3. Módulo `secretaria` novo: solicitações (custódia/etapas/trilha; transferência origem→aceite destino encerrando vínculos+participações+nomeações; indicação 3 níveis), documentos (tipo_documental seed, numeração tipo/unidade/ano, segunda via, bloqueio por solicitação).
4. Pessoas: movimento_rol, forma_admissao/data_admissao/foto, dedup, aniversariantes (privacidade dia/mês), update.
5. Módulo `ebd` novo: salas (grupo tipo SALA_EBD), chamada+registros+visitante avulso, recesso, faltas consecutivas derivadas, pedido revistas trimestral com snapshot.
6. Escalas: trilha, substituição com motivo/memória, publicação em lote, conflito por dia.
7. Avisos: audiência departamento/grupos/liderança/regentes, resolução de destinatários individuais por nomeações/participações.
8. Módulo `acolhimento` novo: pessoa_acolhida, passagens, contatos, encaminhamentos a coletivos.
9. Módulo `batismo` novo: pipeline candidatos, edições, reconciliação (vínculo→membro+certificado via secretaria).
10. Módulo `relatorios` novo: emissão registrada, circulação enviado/em-conferencia/recebido/devolvido, cobertura.
11. Fixtures devseed expandidas + smoke-jornada + ITs por módulo.

## Convenções vitais

- Erros: ErroDominio.de(CodigoErro.X) — nunca strings soltas; catálogo testado por CatalogoErrosTest (PT-BR, termina com ponto).
- Autorização nos application services via Autorizacao; MFA para privilegiados; auditoria transacional para sucesso, independente para negação.
- Módulos novos: registrar em ArquiteturaModulosTest.MODULOS; grafo acíclico — portas invertidas no api de quem consome.
- Dependências atuais seguras: nomeacoes→pessoas/estrutura/identidade; grupos→nomeacoes; secretaria→pessoas/grupos/nomeacoes; ebd→grupos/nomeacoes; batismo→secretaria; relatorios→pessoas/tesouraria; acolhimento→pessoas/grupos.
- Fixtures: SEDE=...0101, NORTE=...0102, SUL=...0103, SETORIAL=...0104; tokens dev:<uid>::mfa (secretaria/lider/membro/tesoureiro/administracao/dirigente/secretaria-setorial).
- Dinheiro em centavos (long). Jackson 3 (tools.jackson). ddl-auto validate — toda coluna/tabela nova exige migration.

---

## Atualização — continuação (mesma sessão, fase final)

### Concluído nesta etapa
- **JornadaProcessualIT verde** (4/4): transferência com custódia, documentos numerados + segunda via, EBD (recesso bloqueia chamada, pedido congela), batismo ponta a ponta.
- **Correção de teste**: a prova de custódia usava a secretaria local que tem concessão nas duas unidades — a negativa passou a usar `dev:secretaria-setorial` (sem concessão na unidade da custódia).
- **Smoke expandido** (`scripts/smoke-jornada.sh`): capabilities efetivas, lançamento/conciliação/envio com trava 409, repasse pareado, duplicidade de solicitação, segunda via de documento, recesso×chamada, inscrição batismal. Idempotente em re-execução.
- **Devseed enriquecido**: sala EBD fictícia (grupo `...0702` tipo SALA_EBD dep ENSINO), participação e nomeação PROFESSOR_EBD (`...0902`).
- **Fix JornadaEscalaIT (6 falhas)**: regressão da refatoração — `exigirGestorDoGrupo` virou secretaria-only e escalas usavam o mesmo check. Criado `exigirGestorDeEscalasDoGrupo` (secretaria/admin OU líder vigente por nomeação) aplicado em criar/publicar escala. Gestão de vínculos permanece secretarial.
- **ContratoOpenapiTest**: yaml atualizado — removidos `/prestacao` e `/aprovacao` (obsoletos), documentados 54 endpoints novos (tesouraria multiestado, repasses, conciliação/estorno, solicitações completas, documentos, EBD, batismo, acolhimento, relatórios, nomeações, cargos, dissolução, aniversariantes).

### Verificação completa — SUÍTE VERDE (build success)
- Todos os ITs verdes: Fase4TesourariaHierarquiaIT, JornadaEscalaIT (9/9), JornadaProcessualIT (4/4), ContratoOpenapiTest, AcessoContasIT (18/18), MotorErrosIT, AutorizacaoEscopoIT, Fase2/Fase3, TesourariaConcorrenciaIT, ArchUnit, AdaptabilidadeMinisterial.
- Fio transferência→encerramentos CONFIRMADO: `SolicitacoesApplicationService.aplicarEfeitosDaConclusao` chama efetivarMudancaDeVinculo + encerrarParticipacoes + encerrarNomeacoes na mesma transação do aceite.

### Avisos dirigidos (Onda 4c) — implementado nesta etapa
- V021: colunas `grupo_id`/`departamento` em aviso; audiência estendida com GRUPO/DEPARTAMENTO.
- Resolução dinâmica por participação vigente (nunca lista congelada): nova porta `GruposOperacoes.coletivosVigentesDaPessoa`; GRUPO exige coletivo da unidade do aviso; DEPARTAMENTO filtra coletivos vigentes do membro no departamento.
- `publicarAvisoDirigido` no service; controller aceita grupoId/departamento e resposta expõe destino.
- Verificação da suíte com V021 em andamento ao fim desta janela — checar primeiro.

### Pendências remanescentes (escopo original da revisão)
- **Escalas completas (Onda 4a)**: evento vinculado, trilha de atribuição/substituição, publicação em lote, alerta de conflito data/horário — NÃO implementado. É o último gap grande.
- Schemas detalhados de request/response no OpenAPI (paths cobertos; bodies genéricos em vários endpoints novos).
- OpenAPI: documentar novos campos de aviso (grupoId/departamento) — o path já existe, então o contrato passa, mas os campos do body não estão no schema.
