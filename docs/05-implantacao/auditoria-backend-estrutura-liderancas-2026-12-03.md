# Auditoria do backend — estrutura eclesiástica, lideranças e papéis

**Data:** 2026-12-03 · **Escopo:** dossiê `docs/01-ideacao-e-pesquisa/operacao-ad-belem/`, concepção funcional consolidada, spec técnica e decision-log, cruzados com migrations V001–V010, módulos, APIs, autorização e testes de `projects/backend`. **Verificação:** `./mvnw test` verde no início da auditoria (36 testes).

## Veredito

Fundações coerentes com os princípios dos documentos (separação pessoa/conta/vínculo/permissão, vigências, auditoria sem conteúdo sensível, dinheiro em centavos, importação não-destrutiva). Os problemas são de desenho e cobertura, não de regressão, em três blocos: exposição de dados pessoais além do necessário (P0), processos-chave do dossiê inexistentes ou invertidos (P1), governança estrutural/ministerial declarada mas não executada (P2).

## Correções aplicadas nesta rodada (P0)

1. **IDOR em `GET /pessoas/{id}`** — antes qualquer autenticado lia qualquer ficha. Agora exige ser a própria pessoa ou operador (SECRETARIA/ADMINISTRACAO/DIRIGENTE) de unidade onde ela tem ou teve vínculo (`consultarAutorizado` em `PessoasApplicationService`).
2. **Listagem de pessoas da unidade** — papel LIDER removido; líder enxerga participantes dos próprios grupos, não a unidade inteira com contatos.
3. **Responsáveis legais** — leitura restrita ao próprio dependente, responsável legal vigente ou operador da unidade de vínculo.
4. **Ciência de aviso** — passa a exigir que o aviso seja visível para o membro (mesma regra da caixa de avisos).
5. **Provedor dev fail-closed** — `matchIfMissing` removido e `application.yml` passa a default `firebase`; dev/testes/compose já declaravam `dev` explicitamente.
6. **MFA em ações privilegiadas** — `exigirSegundoFator()` agora é invocado em: transferência de membro, encerramento de vínculo, aprovar/executar/reverter importação e aprovação de fechamento de tesouraria.
7. **Testes negativos** — nova suíte `AutorizacaoEscopoIT` cobrindo os cinco cenários acima; ITs existentes atualizados para tokens com `:mfa`.

## Achados abertos — P1 (exigem decisões de desenho, não apenas código)

1. **F30 inexistente** — sem modelo de funções eclesiásticas/nomeações com vigência e autoridade competente; o dossiê inteiro gira em torno de função+unidade+período e acúmulo de encargos. Recomenda-se antecipar o modelo mínimo antes de dados reais.
2. **Tesouraria consolida repasse como receita** — violação direta da regra "consolidação não pode contar repasse interno como nova entrada externa". Faltam: natureza de lançamento/repasse com contrapartida, verbas vinculadas/campanhas, contas/caixas, e política de devolução/correção de fechamento (hoje terminal). Base correta: centavos, trava pós-prestação, aprovação por superior.
3. **Transferência sem processo** — operação administrativa instantânea exigindo papel nas duas unidades (barreira invertida: na prática só a central transfere). F07/F08/fluxo 7.1 pedem solicitação do membro, estados, carta/comprovante e aceite do destino.
4. **Hierarquia sem validação de ciclos** e travessia carregando todas as relações do banco sem filtro de organização — risco de vazamento cross-organização (white-label), loop em ciclo e problema de escala. Spec pede validação de ciclos e sugere CTE recursivo/tabela de ancestrais.
5. **Estrutura sem gestão** — `UnidadesController` só tem GETs; sem tipos homologados, sem responsável por unidade, sem reorganização com vigência. Tensão de modelagem a decidir: `SETORIAL` como tipo de unidade (pacote/fixtures) vs. sede setorial como unidade local com função adicional (glossário); `MINISTERIO` como tipo de unidade vs. departamentos como grupos.
6. **Concessões sem ciclo de vida** — nenhum endpoint para conceder/renovar/revogar/revisar; sem fluxo de vínculo conta↔pessoa; sem resposta para escopo hierárquico de concessões (concessão na sede não alcança congregações — inviável com 73+ setores).
7. **`departamento` da concessão é dado morto** — persistido, nunca verificado. Fazer valer exige catálogo/entidade de departamento (decisão de desenho); `acao` da spec nem existe no modelo.

## Achados abertos — P2

- **ArchUnit cego** para `importacao`, `agenda`, `tesouraria`, `ministerial` como consumidores — e `importacao` já viola a fronteira usando internals de `pessoas` (entidade+repositório).
- **Negações nunca auditadas** — `ResultadoAuditoria.NEGADO` existe e nunca é usado.
- **Cadastro manual sem verificação de homônimos** — a importação sinaliza e nunca funde (excelente), mas `POST /pessoas` cria direto.
- **Linhas de importação expõem payload bruto** a DIRIGENTE e ficam retidas sem política de expurgo (LGPD — candidato a decisão).
- **Pacote ministerial não governa o domínio** — só tesouraria consome `ConfigMinisterialPort`; tipos de unidade/vínculo/grupo aceitam texto livre.

## O que está alinhado (preservar)

- Separação pessoa/conta/vínculo/participação/permissão; família e guarda legal não implicam permissão.
- Importação assistida: homônimos sinalizados e nunca fundidos, aprovação antes da execução, reversão preservando alterações legítimas.
- Vigências de primeira classe em vínculos, concessões, relações e guarda legal; concessões filtradas por vigência na autenticação.
- Agenda pública com whitelist explícita (PUBLICA+PUBLICADO); eventos por referência com cancelamento propagando.
- Dinheiro em centavos, trava pós-prestação, aprovação de fechamento pela unidade superior.

## Priorização recomendada

- **Antes de dados reais:** itens P0 — corrigidos nesta rodada.
- **Antes da homologação com a secretaria:** remodelar transferência como processo com aceite; tesouraria com repasse/contrapartida e correção de fechamento (decisão com a Comissão de Contas); gestão mínima de estrutura com validação de ciclos e filtro de organização; ciclo de vida de concessões + vínculo conta↔pessoa + escopo hierárquico.
- **Em seguida:** modelo mínimo de F30; ArchUnit completo e remoção da dependência interna de importação; validação de tipos/categorias contra o pacote ministerial em todas as escritas.
