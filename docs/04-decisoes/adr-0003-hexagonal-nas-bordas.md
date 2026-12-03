# ADR-0003 — Hexagonal pragmático nas bordas, sem Clean Architecture completa

> **Status:** aceito como direção técnica  
> **Data:** 2026-12-02  
> **Participantes:** engenharia  
> **Documentos relacionados:** [ADR-0002](adr-0002-backend-unico-monolito-modular.md) · [Arquitetura do MVP](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md) · [Plano de implementação](../plans/2026-12-02-plano-implementacao-plataforma.md)

## 1. Contexto

Definido o monólito modular ([ADR-0002](adr-0002-backend-unico-monolito-modular.md)), era preciso decidir o estilo de arquitetura interna de cada módulo: Clean Architecture completa (camadas concêntricas rígidas, modelo de domínio separado do modelo de persistência), arquitetura hexagonal (ports & adapters), ou a estrutura convencional de aplicações Spring.

Dois fatos pesam na decisão. Primeiro, existem substituibilidades reais já documentadas na spec: Keycloak é alternativa concreta ao Firebase se a residência de dados nos EUA for recusada; o storage e o provedor de e-mail são detalhes de infraestrutura; a configuração ministerial precisa de um ponto de extensão estável para não virar hardcode da AD Belém. Segundo, o piloto tem equipe enxuta e precisa provar valor em semanas, não pagar imposto de mapeamento em cada operação de cadastro.

## 2. Decisão

Adotar **hexagonal apenas nas bordas com substituibilidade real**, com as seguintes disciplinas:

1. **Entidades JPA carregam os invariantes do domínio** (modelo rico), sem uma hierarquia separada de "objetos de domínio puros" nem mappers entre modelos.
2. **Ports & adapters somente onde há substituição concreta:** `IdentityProviderPort` (Firebase hoje, Keycloak possível), `ArquivoStoragePort` (R2/S3), `NotificacaoPort` (e-mail, futuro push/WhatsApp) e `ConfigMinisterialPort` (pacote da instância).
3. **Fronteiras entre módulos por pacotes:** cada módulo expõe apenas seu pacote `api` (interfaces de operações e eventos); o pacote `internal` é inacessível aos demais módulos, verificado por testes ArchUnit na CI.
4. **Autorização no application service**, não apenas no controller — o worker executa operações de domínio sem HTTP e precisa do mesmo controle de escopo.
5. Comunicação entre módulos: síncrona via interfaces do pacote `api` quando precisa compartilhar a transação; assíncrona via eventos para efeitos colaterais.

## 3. Alternativas consideradas

| Alternativa | Benefícios | Custos/riscos | Motivo da escolha/rejeição |
|---|---|---|---|
| **A. Hexagonal nas bordas, entidades JPA ricas** | Inversão de dependência onde há substituibilidade real; zero imposto de mapeamento onde não há | Disciplina depende de testes de arquitetura, não do compilador | Escolhida. Melhor equilíbrio entre proteção real e custo do piloto |
| **B. Clean Architecture completa** | Domínio totalmente isolado de frameworks; troca de ORM teoricamente barata | Duplicação de modelos e mappers em todas as operações; briga com os idiomas do Spring Data; custo alto por endpoint em projeto com dezenas deles | Rejeitada. A troca de ORM não é uma substituibilidade real do projeto; o custo é certo e o benefício é hipotético |
| **C. Estrutura convencional Spring em camadas horizontais** (controllers/services/repositories globais) | Zero cerimônia inicial; familiar a qualquer dev Spring | Fronteiras de domínio se dissolvem com o tempo; autorização tende a ficar no controller; substituibilidade vira refactor | Rejeitada. O histórico de sistemas assim é de acoplamento crescente — exatamente o risco que o multi-ministério não pode correr |

## 4. Consequências

### Positivas

- Os pontos de substituição documentados (identidade, storage, notificação, configuração ministerial) são interfaces explícitas desde o primeiro dia — trocar Firebase por Keycloak não reescreve domínio.
- O teste de adaptabilidade ministerial vira um segundo adapter de `ConfigMinisterialPort` carregado nos testes.
- Invariantes vivem junto aos dados que protegem, verificáveis em testes de unidade sem Spring.

### Negativas/trade-offs

- Entidades JPA ricas carregam anotações de persistência no mesmo tipo que carrega regra — acoplamento aceito conscientemente.
- Nada impede um application service inchado de virar "god class" além de revisão e disciplina.
- Se um domínio desenvolver máquina de estado complexa (candidato: rotinas de `secretaria-documentos`), pode valer modelo de domínio separado **naquele módulo** — decisão local, não global.

### O que precisa ser monitorado

- Anemia: se as entidades virarem sacos de getters e a regra migrar para os services, a decisão perde o sentido — revisar.
- Application services com mais responsabilidades do que orquestração de transação, autorização e caso de uso.

## 5. Reversibilidade

Reversível por módulo: nada impede adotar modelo de domínio separado dentro de um único módulo se a complexidade justificar, sem afetar os demais — as fronteiras `api`/`internal` já isolam a decisão.

## 6. Validação e revisão

- Os testes ArchUnit devem falhar quando alguém violar as fronteiras (o teste do teste faz parte da Fase 0).
- Revisitar quando `secretaria-documentos` for implementado (Fase 5), avaliando se a máquina de estados das rotinas merece modelo separado.

## 7. Links e evidências

- [Plano de implementação — anatomia dos módulos e ports/adapters](../plans/2026-12-02-plano-implementacao-plataforma.md)
- [Spec de alto nível — identidade e autorização](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md)
