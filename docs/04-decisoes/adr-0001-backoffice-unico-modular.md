# ADR-0001 — Backoffice único e modular por permissões

> **Status:** aceito como direção técnica para prototipação  
> **Data:** 2026-12-02  
> **Participantes:** produto e engenharia; validação institucional de escopo ainda pendente  
> **Documentos relacionados:** [PRD](../02-produto/prd-plataforma-integrada.md) · [Concepção funcional](../02-produto/concepcao-funcional-consolidada.md) · [Arquitetura do MVP](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md) · [Backoffice mockado](../03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md)

## 1. Contexto

O Koinonia precisa atender secretarias, tesouraria, pastorado, coordenações setoriais, lideranças e administração institucional em diferentes unidades e escopos. A documentação de produto já indicava um painel web administrativo com permissões por papel, escopo, departamento e sensibilidade. Ainda assim, era necessário decidir se essas áreas seriam construídas como aplicações separadas — por exemplo, um app de secretaria e um app financeiro — ou como um único backoffice com navegação adaptada.

A primeira fatia de construção será um **backoffice web navegável 100% mockado**. O objetivo é validar arquitetura de informação, navegação por perfis, contexto institucional, fluxos prioritários e linguagem visual antes de integrar autenticação, API e banco de dados reais. Essa decisão técnica não representa aprovação institucional de escopo nem altera as decisões pendentes sobre matriz final de permissões, rotina do piloto ou relação com sistemas existentes.

## 2. Decisão

Adotar **um único backoffice web modular**. Secretaria, tesouraria, estrutura institucional, agenda, documentos, relatórios e configurações serão módulos dentro do mesmo shell de gestão. Menus, páginas iniciais, ações e rotas visíveis serão derivados das concessões do usuário e do contexto selecionado — organização, unidade, departamento e vigência.

A implementação inicial será 100% mockada, usando dados fictícios, fixtures tipadas e um seletor de perfil/contexto exclusivo para demonstração. A camada de acesso a dados do mock deve preservar contratos e limites que permitam substituí-la pela API real sem reescrever as telas.

## 3. Alternativas consideradas

| Alternativa | Benefícios | Custos/riscos | Motivo da escolha/rejeição |
|---|---|---|---|
| **A. Backoffice único e modular** | Uma sessão, um shell, navegação consistente, contexto compartilhado, menor duplicação de tema/auth/deploy, transições simples entre áreas | Exige disciplina de modularização, lazy loading e autorização por escopo | Escolhida. Melhor equilíbrio entre consistência, custo e validação de permissões |
| **B. Apps separados por perfil** | Menus pequenos, deploys isolados, sensação de foco para cada operador | Duplica shell, login, design system, cliente de API, permissões e pipelines; dificulta usuários com múltiplos papéis e fluxos entre secretaria/financeiro/estrutura | Rejeitada para o núcleo administrativo. A separação aparente não aumenta segurança real e multiplica manutenção |
| **C. Micro-frontends desde o início** | Independência futura de times e releases | Complexidade prematura de orquestração, versionamento, estado compartilhado e deploy | Rejeitada por ora. Pode ser reavaliada se houver times independentes e necessidade real de release separado |
| **D. Protótipo estático em ferramenta de design** | Rápido para apresentar telas | Não valida navegação real, responsividade, estados, dados, permissões aparentes nem componentes reutilizáveis | Rejeitada como entrega principal. Pode complementar explorações visuais, mas não substitui o mock navegável |

## 4. Consequências

### Positivas

- Uma única experiência de gestão para secretaria, tesouraria, estrutura e relatórios.
- Pessoas com múltiplos papéis podem trocar contexto sem trocar de aplicação.
- O modelo de permissões é exercitado desde o mock, antes da implementação da API.
- Tema, vocabulário e recursos habilitáveis por ministério são aplicados em um único shell.
- Menos duplicação de autenticação, navegação, componentes, testes, deploy e observabilidade.
- O mock pode cobrir vários perfis com profundidade seletiva, sem construir backend prematuro.

### Negativas/trade-offs

- O frontend pode crescer demais se as fronteiras dos módulos não forem mantidas.
- Menus e rotas precisam ser dirigidos por capabilities; um enum simples de “perfil” seria insuficiente.
- A sensação de foco de um app pequeno precisa ser reproduzida por home pages, menus e filtros específicos por papel.
- Uma falha no shell pode afetar vários módulos; lazy loading, testes e feature flags precisam reduzir esse risco.
- O seletor de perfil usado no mock precisa ser claramente marcado como ferramenta de demonstração e removido ou restringido quando houver autenticação real.

### O que precisa ser monitorado

- Tamanho do bundle inicial e uso de lazy loading por módulo.
- Clareza do contexto atual: unidade, papel e escopo precisam estar visíveis.
- Complexidade da matriz de permissões mockada e sua aderência à futura API.
- Tendência de telas vazias ou genéricas por tentar atender todos os perfis ao mesmo tempo.
- Feedback de secretaria, tesouraria, pastorado e coordenação durante as sessões de validação.

## 5. Reversibilidade

A decisão é moderadamente reversível. Como o primeiro ciclo é mockado, ainda é barato experimentar navegação, módulos e profundidade. Se futuramente uma área exigir aplicação separada — por exemplo, operação comercial do fornecedor ou um fluxo financeiro com fronteira operacional própria — o módulo poderá ser extraído, desde que contratos, componentes e permissões tenham permanecido desacoplados.

A extração será mais difícil se menus, estado de contexto, fixtures e chamadas de dados forem acoplados diretamente aos componentes. Por isso, o mock já deve usar repositórios/interfaces e fixtures separadas.

## 6. Validação e revisão

A decisão será considerada funcionando se:

- cada perfil mockado reconhecer rapidamente sua home, seus menus e suas próximas ações;
- usuários com múltiplos escopos conseguirem identificar em nome de qual unidade estão agindo;
- secretaria, tesouraria, pastorado e coordenação conseguirem percorrer os fluxos simulados sem depender de explicação técnica;
- a substituição futura dos mocks pela API puder ser descrita por troca de adaptadores/repositórios, não por reescrita das telas.

Revisitar quando:

- a matriz real de acesso for homologada;
- o diagnóstico do ADBELEMSP e dos sistemas atuais alterar a fonte oficial dos domínios;
- a tesouraria sair da fase de mock/validação para operação real;
- houver necessidade comprovada de releases independentes por equipe ou domínio regulatório.

## 7. Links e evidências

- [Concepção funcional — interfaces e papéis](../02-produto/concepcao-funcional-consolidada.md#3-interfaces-onde-cada-trabalho-acontece)
- [PRD — usuários e interfaces](../02-produto/prd-plataforma-integrada.md#5-usuários-e-interfaces)
- [Arquitetura do MVP — identidade e autorização](../03-especificacoes/tecnicas/spec-tecnica-arquitetura-alto-nivel-mvp.md#identidade-e-autorização)
- [Spec técnica e plano do backoffice mockado](../03-especificacoes/tecnicas/spec-tecnica-backoffice-mockado.md)
