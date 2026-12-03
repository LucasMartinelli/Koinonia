# Especificações do Koinonia

> **Camada:** especificação  
> **Tipo:** guia e índice  
> **Status:** vigente para organização inicial

Esta pasta transforma o PRD e o catálogo funcional em documentos implementáveis. O PRD define **o que entra no piloto**; as specs definem **como cada fatia deve se comportar e como será implementada**.

## 1. Separação entre specs

| Pasta | Conteúdo | Pergunta respondida |
|---|---|---|
| `funcionais/` | Fluxos, regras, permissões, estados, erros e critérios de aceite | “O que o sistema deve fazer?” |
| `tecnicas/` | Arquitetura, dados, integrações, segurança, migração, testes e operação | “Como vamos construir e operar?” |

Uma spec funcional não deve depender de uma tecnologia específica. Uma spec técnica não deve redefinir o escopo do produto. Ambas devem separar o comportamento do núcleo da configuração da instância ministerial: quando uma regra for específica da AD Belém ou puder variar em outro ministério, isso precisa estar explícito.

## 2. Quando criar uma spec

Criar uma spec quando uma funcionalidade:

- entra no piloto ou em uma onda de implementação;
- possui regra de permissão sensível;
- depende de integração, migração ou dados compartilhados;
- tem fluxo com exceções relevantes;
- gera impacto em mais de um papel ou unidade.

Não é necessário criar 43 specs de uma vez. O catálogo já documenta o universo completo. Specs devem nascer por fatia implementável.

## 3. Convenção de nomes

Use o ID da funcionalidade quando houver:

```text
funcionais/spec-f01-estrutura-institucional.md
funcionais/spec-f02-papeis-e-acessos.md
funcionais/spec-f03-membros-e-familias.md
funcionais/spec-f07-transferencia-entre-congregacoes.md

tecnicas/spec-tecnica-identidade-e-permissoes.md
tecnicas/spec-tecnica-importacao-e-migracao.md
tecnicas/spec-tecnica-notificacoes.md
```

Quando uma spec cobrir uma fatia com várias funcionalidades, usar um nome de fatia e listar os IDs no cabeçalho:

```text
funcionais/spec-piloto-agenda-avisos-e-grupos.md
```

## 4. Prioridade inicial recomendada

| Ordem | Spec/fatia | Funcionalidades relacionadas | Por quê |
|---:|---|---|---|
| 0 | [Backoffice navegável 100% mockado](./tecnicas/spec-tecnica-backoffice-mockado.md) | Transversal, em profundidade seletiva | Validar shell único, navegação, contexto e vários perfis antes da API |
| 1 | Núcleo institucional e permissões | F01, F02 | Tudo depende de unidades, papéis e escopo |
| 2 | Cadastro mínimo e importação | F03, F33 | Sem dados confiáveis não há piloto |
| 3 | Grupos e escalas | F09, F10 | Valor recorrente para líderes e membros |
| 4 | Agenda, avisos e experiência móvel | F14, F15, F18, F19 | Utilidade semanal e participação |
| 5 | Rotina administrativa ponta a ponta | F06/F07/F08 ou outra | Prova valor real para secretaria |
| 6 | Indicadores básicos e governança | F26 | Acompanhar cobertura, uso e pendências |

A ordem pode mudar após o diagnóstico do ADBELEMSP e da rotina real das secretarias.

## 5. Conteúdo mínimo de uma spec funcional

- contexto e objetivo da fatia;
- vínculo com módulo/funcionalidade (`Mxx`, `Fxx`);
- usuários, papéis e permissões;
- escopo e fora de escopo;
- conceitos e dados manipulados;
- fluxo principal e alternativas;
- estados vazios, erro, carregamento e indisponibilidade;
- regras de validação e exceções;
- auditoria, notificações e privacidade;
- métricas;
- critérios de aceite verificáveis;
- perguntas abertas.

Use o [template de spec funcional](../99-templates/template-spec-funcional.md).

## 6. Conteúdo mínimo de uma spec técnica

- requisitos que a solução precisa atender;
- arquitetura proposta e limites de módulos;
- separação entre núcleo, configuração ministerial e deployment;
- modelo de dados e retenção;
- contratos/APIs e integrações;
- segurança, permissões e privacidade;
- migração, reversão e coexistência;
- testes, observabilidade e rollout;
- alternativas consideradas e trade-offs.

Use o [template de spec técnica](../99-templates/template-spec-tecnica.md).

## 7. Regra de prontidão

Uma funcionalidade só deve ser considerada pronta para implementação quando:

1. a spec funcional estiver em status **em validação** ou superior;
2. permissões e dados sensíveis estiverem explícitos;
3. critérios de aceite forem verificáveis;
4. dependências de integração/migração tiverem uma spec técnica ou ADR;
5. houver dados fictícios para testes e demonstrações;
6. as particularidades ministeriais estiverem classificadas como núcleo, configuração da instância ou exceção local.
