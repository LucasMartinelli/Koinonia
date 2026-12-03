# ADR-0002 — Backend único em monólito modular para todos os clientes

> **Status:** aceito como direção técnica  
> **Data:** 2026-12-02  
> **Participantes:** engenharia; validação institucional de escopo permanece pendente  
> **Documentos relacionados:** [ADR-0001](adr-0001-backoffice-unico-modular.md) · [Arquitetura do MVP](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md) · [Plano de implementação](../plans/2026-12-02-plano-implementacao-plataforma.md)

## 1. Contexto

O Koinonia tem dois clientes privados com necessidades diferentes — o backoffice web das secretarias e o app de membros — além de páginas públicas para visitantes. Era preciso decidir se cada cliente teria um backend próprio (padrão BFF) ou se todos consumiriam o mesmo backend. A spec de alto nível já presumia uma API única, mas sem registrar a decisão e suas consequências.

Restrições relevantes: equipe enxuta no piloto; operação em uma VPS única; a regra de autorização por organização/unidade/departamento/vigência é a parte mais crítica do sistema; rotinas como a transferência de membro exigem transações atômicas cruzando cadastro, vínculo, auditoria e fila de trabalho.

## 2. Decisão

Adotar **um único backend em monólito modular**, implantado como dois processos — `api` (HTTP) e `worker` (jobs) — compartilhando um jar de módulos de domínio. App, backoffice e páginas públicas consomem o mesmo contrato `/api/v1`. A diferenciação entre os clientes acontece por **superfícies de uso** dentro da API — `/api/v1/publico` para visitantes, `/api/v1/me` para o membro autenticado e os recursos de gestão para operadores com concessão — e por projeções específicas de caso de uso, nunca por serviços separados por cliente.

## 3. Alternativas consideradas

| Alternativa | Benefícios | Custos/riscos | Motivo da escolha/rejeição |
|---|---|---|---|
| **A. Backend único, monólito modular** | Autorização implementada uma única vez; transações atômicas naturais; operação mínima na VPS; um contrato versionado | Exige disciplina de fronteiras internas verificada em teste | Escolhida. O que diferencia os clientes é granularidade de caso de uso, não regra de negócio |
| **B. Um backend por cliente (BFF)** | Payloads sob medida; releases independentes por cliente | Duplica a autorização — o código mais arriscado; quebra atomicidade das rotinas; dobra operação e pipelines; sincronização de contratos entre BFFs | Rejeitada. O problema real (payloads diferentes) se resolve com projeções; o custo é alto demais para o piloto |
| **C. Microserviços por domínio** | Escala e deploy independentes | Complexidade distribuída prematura, transações entre serviços, observabilidade e custo muito além do piloto | Rejeitada. Restrição explícita da spec: evitar microserviços prematuros |

## 4. Consequências

### Positivas

- A autorização institucional existe em um único lugar e é exercitada por todos os clientes.
- Confirmação de escala, auditoria e fila de notificação gravam na mesma transação, sem coordenação distribuída.
- Uma pipeline de contrato, uma especificação OpenAPI, clientes TS/Dart gerados da mesma fonte.
- Versões antigas do app nas lojas são atendidas por expand/contract na mesma API.

### Negativas/trade-offs

- A modularidade interna não é garantida pelo build: depende de testes de arquitetura (ArchUnit) permanentes na CI — ver [ADR-0003](adr-0003-hexagonal-nas-bordas.md).
- Um endpoint de leitura pesada pode afetar os demais; mitigação: réplicas da API, projeções e, se necessário, CQRS leve dentro do monólito antes de separar serviço.
- Se um dia houver times independentes por cliente com ciclos de release conflitantes, a extração de um BFF ou serviço exigirá trabalho — reduzido pelo fato de os módulos já não dependerem dos controllers.

### O que precisa ser monitorado

- Violações de fronteira entre módulos (os testes de arquitetura falham — não contornar).
- Tempo de resposta e saturação por tipo de tráfego (app × backoffice); o inventário de crescimento da spec define os gatilhos de mudança.

## 5. Reversibilidade

Reversível com custo moderado: como a fronteira entre os módulos é por pacotes com interfaces públicas explícitas, extrair um módulo para serviço próprio não exige reescrita do domínio — exige substituir chamadas síncronas internas por integração. A decisão contrária (começar separado e juntar depois) seria praticamente irreversível.

## 6. Validação e revisão

- A primeira jornada técnica (cadastro → escala → confirmação → pendência) deve funcionar ponta a ponta sobre a API única.
- Revisitar se: times independentes por cliente existirem; tráfego de um cliente degradar o outro mesmo após réplicas e projeções; ou um domínio exigir ciclo de release próprio.

## 7. Links e evidências

- [Plano de implementação — decisões estruturais](../plans/2026-12-02-plano-implementacao-plataforma.md)
- [Spec de alto nível — contrato entre clientes e API](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md)
