# Arquitetura de alto nível do Koinonia

**Status** — Em validação · **Atualização** — 2026-12-05 · **Responsável técnico** — a definir

O backoffice Angular e o app de membros Flutter terão código de interface, build e publicação próprios. Flutter Web é uma opção para o canal de membros. Ambos consomem uma API REST que concentra as regras de cadastro, acesso e movimentação entre igrejas. **O Cloudflare hospeda o backoffice e o site público. Uma VPS com Docker Compose hospeda a API, o processamento em segundo plano e o PostgreSQL no piloto.** Para identidade, a recomendação é **Firebase Authentication com Identity Platform**, condicionada à aceitação institucional do processamento dos dados de autenticação nos EUA.

A AD Belém é a primeira **instância ministerial**. A arquitetura deve permanecer utilizável por outros ministérios independentes das Assembleias de Deus, que podem adotar instâncias próprias com hierarquia, regras, integrações e identidade visual semelhantes em estrutura, mas não idênticas. Portanto, o piloto não exige multi-tenancy compartilhado; exige fronteiras explícitas entre núcleo, configuração ministerial e deployment.

A primeira jornada atravessa essa arquitetura inteira. A secretaria cadastra a pessoa no painel, o líder publica uma escala e o membro a confirma pelo celular. A secretaria vê a resposta assim que a transação termina, mesmo que o e-mail demore a chegar. O piloto cobre um setor e três a cinco igrejas, incluindo a Sede Setorial. [PRD](../../02-produto/prd-plataforma-integrada.md) · [Concepção funcional](../../02-produto/concepcao-funcional-consolidada.md)

## Stack escolhida para a proposta

| Camada | Escolha | Motivo para o Koinonia |
|---|---|---|
| Backoffice e páginas públicas | **Angular + TypeScript**, Angular Router, Reactive Forms e **PrimeNG com adapter próprio de tokens**, em shell único e modular | Cadastros, aprovações e importações exigem formulários extensos, tabelas densas, navegação por teclado e diálogos consistentes. Angular fornece convenções para manter essas telas entre módulos e equipes; permissões e contexto adaptam a navegação sem criar apps separados por perfil. A licença PrimeUI precisa estar regularizada antes do uso/publicação. |
| App de membros e líderes | **Flutter + Dart** | Android e iOS são os alvos do app de agenda, escalas, grupos e avisos. Avaliar Flutter Web como canal adicional. O app e o backoffice seguem o mesmo contrato de API e os mesmos tokens de design. |
| Hospedagem web | **Cloudflare Workers Static Assets** | O Angular tem uma publicação própria. Se o Flutter Web for adotado, o build web do app terá outra publicação. Os builds web são independentes dos releases Java. |
| API | **Java 25 LTS (Eclipse Temurin), Spring Boot 4.x, Spring MVC e Spring Security** | Spring atende os comandos transacionais da secretaria, valida a identidade pelo Firebase Admin SDK para Java e oferece métricas operacionais. O processo HTTP pode ganhar réplicas independentes dos jobs. |
| Persistência | **PostgreSQL 18, Hibernate ORM, Spring Data JPA e Flyway** | Hibernate mapeia entidades, Spring Data JPA organiza os repositórios e Flyway aplica as migrações SQL. Vínculos, permissões e movimentações entre igrejas exigem integridade relacional. |
| Identidade e arquivos | **Firebase Authentication com Identity Platform** para login/MFA e **Cloudflare R2 privado** para documentos e importações | O Google opera o login do painel e do app. A API aplica as permissões institucionais. Anexos ficam acessíveis a qualquer réplica autorizada da aplicação. |
| Assíncrono | **Worker Spring Boot** com fila persistente no PostgreSQL | Importações, notificações e exportações têm concorrência e limites próprios. A confirmação da escala e o trabalho de notificação podem ser gravados na mesma transação. |

**Interfaces e identidade visual.** O backoffice usa PrimeNG para formulários, tabelas, diálogos e navegação operacional. O app Flutter compartilha código entre Android e iOS e pode gerar um build web. Validar autenticação, acessibilidade e os fluxos de membros no navegador antes de adotar esse canal. Mapear os tokens do Koinonia para o preset do PrimeNG por um adapter central e para o tema Flutter pelos artefatos gerados. Os componentes devem consumir aliases semânticos; valores e assets `--adb-*` pertencem ao tema Belém e não podem ser referenciados diretamente fora do pacote desse ministério. A licença PrimeUI é um gate de implementação/publicação e está registrada no [ADR-0004](../../04-decisoes/adr-0004-primeng-adapter-tokens.md). [PrimeNG](https://primeng.org/) · [Build web do Flutter](https://docs.flutter.dev/platform-integration/web/building) · [Design system do Koinonia](../../../design-system/README.md)

**Por que começar na JVM.** Spring Boot é o framework. Para executar a API e o worker continuamente na VPS, a escolha é a JVM HotSpot do Temurin. GraalVM Native Image é outra forma de empacotar esses mesmos serviços. Se a memória por réplica ou o tempo de inicialização limitarem a operação, comparar as duas opções com a mesma carga, medindo memória, latência após aquecimento, vazão, tempo de build e compatibilidade das bibliotecas. [Suporte do Temurin](https://adoptium.net/support/) · [Requisitos do Spring Boot](https://docs.spring.io/spring-boot/system-requirements.html) · [GraalVM Native Image com Spring](https://docs.spring.io/spring-boot/reference/packaging/native-image/introducing-graalvm-native-images.html)

## Backoffice: aplicação única, modular e mock-first

O backoffice do Koinonia será **uma única aplicação Angular modular**. Não haverá aplicações distintas para secretaria, tesouraria, setor ou pastorado dentro da gestão eclesiástica. Essas áreas serão módulos e rotas do mesmo shell de gestão, com navegação, home e ações derivadas das concessões do usuário e do contexto selecionado. A decisão está registrada no [ADR-0001](../../04-decisoes/adr-0001-backoffice-unico-modular.md).

A construção começa por um **backoffice navegável 100% mockado**. O mock usa dados fictícios e um seletor de perfil/contexto exclusivamente para demonstração, permitindo validar vários papéis antes de integrar Firebase, API e PostgreSQL. Mesmo mockado, o frontend deve usar contratos/repositórios desacoplados para que a implementação futura troque os adaptadores de dados sem reescrever as telas. A camada visual usa PrimeNG com adapter próprio de tokens, conforme [ADR-0004](../../04-decisoes/adr-0004-primeng-adapter-tokens.md). O plano detalhado está em [spec técnica do backoffice mockado](./spec-tecnica-backoffice-mockado.md).

A separação proposta é por audiência e fronteira de confiança — painel de gestão, app de membros, portal público e operação do fornecedor — não por departamento interno da igreja. Tesouraria exige permissões mais restritas, MFA/step-up e auditoria quando real, mas não precisa ser outro aplicativo para ser isolada.

## Adaptação entre ministérios

**Fronteira de produto.** O núcleo cobre conceitos recorrentes das Assembleias de Deus: pessoas, unidades, vínculos, papéis, departamentos, agenda, grupos, documentos, avisos e auditoria. Um ministério é a organização cliente raiz de uma instância. No piloto há apenas a AD Belém; ainda assim, nomes, brasões, níveis hierárquicos, modelos documentais ou integrações específicas não podem virar constantes dos clientes ou da API.

**Pacote de adaptação.** Cada instância recebe configuração versionada com:

- **identidade e tema:** nome exibido, assets autorizados, aliases semânticos de cor/tipografia, domínios e ícones;
- **estrutura institucional:** tipos de unidade, vínculos, departamentos, papéis iniciais e escopos homologados;
- **processos:** modelos documentais, etapas e aprovadores, mensagens institucionais e recursos habilitados;
- **integrações:** projeto Firebase, provedores de e-mail, storage, sistemas legados e chaves de ambiente. Segredos ficam fora do repositório.

**Instâncias e forks.** A estratégia inicial é um ministério por instância/banco, permitindo autoridade, contrato, backup e operação independentes. A semelhança das regras deve ser atendida por configuração ou composição de módulos. Fork do repositório é último recurso para divergência estrutural; quando ocorrer, deve manter contratos e migrações compatíveis com o núcleo para facilitar reconvergência. Não compartilhar dados entre ministérios apenas por pertencerem ao mesmo segmento.

**Teste de adaptabilidade.** Manter uma segunda configuração fictícia nos testes para provar que tema, vocabulário e hierarquia podem mudar sem alterar componentes nem regras centrais. A verificação automatizada deve impedir referências diretas a `AD Belém`, ADBELEMSP, `--adb-*` ou domínios específicos fora do pacote da instância e dos documentos históricos. A escolha operacional definitiva entre configuração por instância, extensão e fork depende da decisão D-0011.

## O que roda em cada lugar

```mermaid
flowchart LR
    web["Navegador da secretaria ou visitante"] --> site["Cloudflare · site e painel Angular"]
    mov["Navegador do membro · opcional"] -.-> membro["Cloudflare · Flutter Web"]
    web --> borda["Cloudflare · API"]
    mov -.-> borda
    nativo["App Flutter no Android ou iOS"] --> borda
    subgraph vps["VPS do piloto · Docker Compose"]
        conn["cloudflared"] --> api["api · Spring Boot"]
        api --> db[("db · PostgreSQL")]
        job["worker · Spring Boot"] --> db
    end
    borda -->|Tunnel| conn
    api --> arquivos[("R2 privado")]
    job --> arquivos
    job --> mail["E-mail transacional"]
    web --> idp["Firebase Authentication com Identity Platform"]
    mov -.-> idp
    nativo --> idp
    api -->|Admin SDK| idp
```

Os nomes abaixo indicam subdomínios de um mesmo domínio institucional, a cadastrar por ambiente. O domínio pertence à instância. Uma futura instância de outro ministério deve receber domínio, projeto Firebase, banco, bucket/credenciais e configuração próprios; não se presume DNS, login ou dados compartilhados.

| Destino | Quem publica e o que entrega |
|---|---|
| `painel.<domínio>` | Workers Static Assets entrega o Angular. A rota de gestão exige sessão para consultar dados. As páginas para visitantes consultam apenas a projeção pública de igrejas, horários e eventos aprovados. |
| `membros.<domínio>` | Se adotado, o build Flutter Web será publicado separadamente em Workers Static Assets. Os apps instalados usam a API por HTTPS. A distribuição nas lojas depende da decisão D-0009. |
| `api.<domínio>` | Cloudflare Tunnel encaminha para `api` na rede do Compose. O navegador e o aplicativo chamam esse endereço. A VPS executa validação, autorização, transações e consultas. |
| Firebase Authentication | Os clientes usam o projeto Firebase do ambiente para autenticar. A API valida as credenciais emitidas para esse projeto. O acesso administrativo ao projeto pertence à equipe responsável. |
| Rede privada do Compose | `db` persiste dados em volume cifrado. `worker` reserva trabalhos e contata R2/e-mail. `cloudflared` abre a conexão de saída. O job Flyway executa uma vez por release do esquema da aplicação. |

Configurar fallback para a página inicial nos projetos SPA, cache longo para assets com hash e revalidação do HTML de entrada. No host da API, configurar bypass do cache da borda e `no-store` nas respostas sensíveis. Os builds dos clientes contêm endereços públicos de configuração. Credenciais de banco, túnel, Firebase Admin e R2 ficam no ambiente dos serviços que os utilizam. [Cloudflare Static Assets](https://developers.cloudflare.com/workers/static-assets/) · [Roteamento de SPA](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) · [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/)

## Contrato entre os clientes e a API

Manter uma especificação **OpenAPI** versionada para `/api/v1`. Gerar do mesmo contrato o cliente TypeScript para o Angular e o cliente Dart para o Flutter. Publicar erros de validação por campo, paginação nas listagens e identificadores estáveis. A API entrega apenas campos autorizados ao contexto. O contrato para visitantes expõe uma lista explícita de campos publicados. Tipos de unidade, categorias documentais e vocabulário não devem ser enumerações fixas da AD Belém; devem vir de dados/configuração da instância ou ser explicitamente versionados quando fizerem parte do núcleo.

Por exemplo, `PUT /api/v1/escalas/{escalaId}/atribuicoes/{id}/resposta` registra a resposta do participante autenticado. Repetir a mesma confirmação mantém uma resposta. Se o líder substituiu o participante ou alterou o horário desde a leitura, a API revalida acesso e versão e o app pede atualização. A transação registra a resposta, a auditoria e o trabalho pendente. O worker reserva o trabalho com prazo de expiração e retenta falhas transitórias com a mesma chave. A caixa de avisos permanece a referência se o e-mail falhar ou for entregue duas vezes.

**Compatibilidade entre releases.** Adicionar campos opcionais e endpoints antes de publicar os consumidores. A CI verifica mudanças incompatíveis no OpenAPI e executa a jornada com o cliente anterior. Manter endpoints usados pelas versões móveis em circulação até encerrar sua janela de suporte. Isso permite reverter um deploy web ou liberar a API durante a análise do app pelas lojas.

## Costuras para capacidades adjacentes

A jornada crítica do piloto não muda: cadastro→escala→confirmação→pendência continua soberana. Ao mesmo tempo, os contratos não devem presumir que comunicação direta, mídia, pagamentos, conteúdo licenciado, IA e offline serão inexistentes. A arquitetura inicial precisa admitir as costuras abaixo sem implementar produtos completos:

- **Notificações multicanal.** Caixa de avisos persistente como referência, e-mail/push/WhatsApp como canais substituíveis, opt-in e preferência por pessoa, template/versionamento, chave de idempotência, estado de entrega e correlação com o recurso de origem. O primeiro uso pode ser fallback de link ou sandbox; chat geral fica fora.
- **Conteúdo externo e licenciado.** Transmissões, pregações, Bíblia, Harpa e materiais oficiais devem ser representados por metadados — provedor, fonte, licença/autorização, autoria, audiência, validade e restrição de exibição — antes de qualquer catálogo amplo. Nada de copiar obra protegida para o R2 como se fosse conteúdo próprio.
- **Pagamentos e contabilidade.** Quando entrarem, começam em sandbox. Contratos precisam tratar valores em centavos, moeda, idempotência, webhook, conciliação, estado de pagamento e exportação contábil. Nenhum dinheiro real sem homologação institucional.
- **Offline essencial.** Cache de conteúdo público, rascunho seguro, retomada explícita e política de conflito por rotina. Ações críticas, como confirmar escala, só são confirmadas após resposta do servidor.
- **IA assistiva.** Se experimentada, fica atrás de feature flag, provedor configurável, minimização de dados, bloqueio de dados sensíveis, citação de fontes, revisão humana e auditoria de uso. Não decide fé, disciplina, contribuições nem atendimento pastoral.
- **Interações e compartilhamento.** Mensagens contextuais, comentários, reações e kits compartilhados precisam nascer vinculados a recurso, audiência, autoria, moderação, retenção e trilha de auditoria. Isso prepara colaboração sem abrir rede social ou marketplace.

A implementação detalhada dessas costuras ocorre na Trilha P do [plano de implementação](../../plans/2026-12-02-plano-implementacao-plataforma.md) e nas decisões D-0024 a D-0029. O critério de saída da Fase 1 permanece restrito à jornada crítica.

## Identidade e autorização

**Escolha para o piloto.** Recomendo Firebase Authentication com o upgrade para Identity Platform. A equipe ganha autenticação gerenciada para web, Android e iOS e elimina um serviço crítico para atualizar, monitorar e restaurar na VPS. Começar com e-mail e senha e exigir segundo fator por aplicativo autenticador (TOTP) para perfis privilegiados. TOTP requer e-mail verificado e primeiro fator compatível. Validar a recuperação de acesso após perda do autenticador com os operadores da secretaria. [Recursos do Identity Platform](https://docs.cloud.google.com/identity-platform/docs/product-comparison) · [Requisitos para TOTP](https://firebase.google.com/docs/auth/web/totp-mfa)

**Quando escolher Keycloak.** O Google informa que o Firebase Authentication processa dados de autenticação exclusivamente nos EUA. Se a instituição exigir processamento em região sob seu controle, ou quiser operar o provedor central de SSO de outros sistemas, recomendo Keycloak em infraestrutura aprovada. Validar essas condições e o custo dos métodos de entrada antes de cadastrar pessoas reais. Na tabela por uso consultada em dezembro de 2026, e-mail/social têm faixa gratuita até 50 mil usuários ativos mensais. Federação com um provedor externo por SAML/OIDC tem faixa própria de 50 ativos mensais por projeto. SMS tem cobrança por mensagem. [Local de processamento](https://firebase.google.com/support/privacy#data_storage_and_processing_locations) · [Preços do Identity Platform](https://cloud.google.com/identity-platform/pricing) · [Administração do Keycloak](https://www.keycloak.org/docs/latest/server_admin/)

- **Web.** O backoffice Angular usa o SDK Firebase com persistência de login em memória. Se o Flutter Web for adotado, validar o mesmo fluxo de sessão no navegador. A API troca um ID token de login recente por cookie de sessão Firebase no host da API, com `Secure`, `HttpOnly` e `SameSite=Lax`. O cliente encerra a sessão local do SDK após a troca. Proteger a troca e as mutações contra CSRF, permitir credenciais CORS apenas nas origens web autorizadas e verificar o cookie no servidor. [Sessões web no Admin SDK](https://firebase.google.com/docs/auth/admin/manage-cookies)
- **App instalado.** O app Flutter integra o Firebase Authentication via FlutterFire e envia o **ID token Firebase** à API via HTTPS. O Admin SDK para Java verifica assinatura, emissor, projeto e validade. Homologar login, TOTP, renovação e recuperação em Android e iOS com a versão de FlutterFire adotada. [Firebase no Flutter](https://firebase.google.com/docs/flutter/setup) · [Verificação de ID tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens)
- **Permissões institucionais.** Associar o projeto Firebase e o UID verificados a uma conta com UUID interno. Essa conta se vincula à pessoa e às suas concessões no PostgreSQL. A secretaria pode cadastrar uma pessoa antes de ela ter login. Para ações privilegiadas, a API verifica revogação e evidência de segundo fator naquela sessão. Para cada recurso, confere organização, unidade, departamento, ação e vigência, inclusive em exportações e jobs. `organização` representa o ministério raiz da instância. Mesmo havendo uma única organização no piloto, unidades, concessões, documentos e jobs precisam carregar ou herdar essa fronteira; isso facilita exportação, isolamento e eventual evolução multi-ministério sem presumir multi-tenancy compartilhado. Encerrar uma concessão impede novas ações naquele escopo mesmo com o login válido. Suporte recebe concessão individual, temporária e auditável (D-0007). [Dados do token](https://firebase.google.com/docs/reference/admin/node/firebase-admin.auth.decodedidtoken) · [Revogação de sessões](https://firebase.google.com/docs/auth/admin/manage-sessions)
- **Portabilidade.** Papéis, filiação religiosa e histórico ficam no PostgreSQL. O provedor recebe os atributos mínimos para o login. Uma futura migração pode preservar o UUID interno e associá-lo a outra identidade após verificação. Testar exportação das contas, compatibilidade de hashes e procedimento de nova matrícula em MFA. [Exportação e importação de contas](https://firebase.google.com/docs/auth/import-export-users-cli)
- **Privacidade.** Registrar ator, contexto, referência, horário e resultado de ações críticas. Omitir conteúdo de fichas, documentos, tokens e motivos pastorais dos logs. Pactuar finalidade, retenção e descarte de arquivos, exportações, dados de responsáveis e cópias. Cache local do app web fica limitado aos assets. Uma ação crítica só aparece como concluída depois da confirmação do servidor.

## Domínios e integridade dos dados

| Domínio | Responsabilidade no piloto |
|---|---|
| Estrutura e acesso · F01/F02 | Organização, unidades, departamentos, contas e concessões. A Sede Setorial também atua como igreja local usando o mesmo cadastro. A interface explicita o contexto selecionado. A autonomia dos campos depende de D-0001/D-0002. |
| Pessoas e implantação · F03/F33 | Cadastro mínimo de pessoa, família/responsável, vínculo com vigência e identificador externo. A pessoa pode existir antes da conta. Importação CSV passa por prévia, conferência de homônimos e aprovação de amostra. Chaves de origem estáveis evitam duplicação no reprocessamento. |
| Grupos e escalas · F09/F10 | Participações, nomeações, atribuições e respostas. Começar com uma ou duas equipes por unidade. Cargo eclesiástico e permissão de software têm registros distintos. |
| Agenda, descoberta e avisos · F14/F15/F18/F19 | Evento, grade recorrente configurável, exceções/remanejamento, séries temáticas e visibilidade conforme SPEC-F14; avisos segmentados e ciência. Uma publicação pública pode ser retirada pela unidade responsável. |
| Capacidades adjacentes · Trilha P | Somente costuras, spikes e experimentos mínimos de comunicação multicanal, conteúdo licenciado, offline essencial, pagamentos em sandbox, interação contextual e IA assistiva. Não são produtos completos nem alteram o critério de homologação do núcleo. |
| Secretaria e indicadores · D-0003/D-0010, F26/F34 | Uma rotina homologada ponta a ponta. Se a escolhida for transferência, a deliberação e a alteração de vínculos são atômicas e preservam o histórico. Indicadores setoriais mostram pendências, cobertura e atualização. |

Cada domínio tem serviços e repositórios próprios. As transações que cruzam cadastro, vínculo e auditoria permanecem dentro da API. PostgreSQL garante chaves estrangeiras, unicidade por atribuição e integridade entre registros da mesma organização. O esquema do produto evolui com Flyway e Hibernate em modo de validação. [Migrações SQL com Spring Boot](https://docs.spring.io/spring-boot/how-to/data-initialization.html) · [Ciclo de suporte do PostgreSQL](https://www.postgresql.org/support/versioning/)

O esquema deve separar dados operacionais de configuração ministerial. Configurações versionadas podem residir em banco ou artefatos de deploy, mas precisam ter dono, validação, auditoria e rollback. Migrações do núcleo não devem depender de dados específicos da AD Belém.

### Relações interigrejas e critérios para adotar um banco de grafos

PostgreSQL atende às relações conhecidas do piloto. Dar significado, direção e vigência a cada relação preserva o histórico e permite percorrê-la em consultas futuras.

| Pergunta da operação | Representação e consulta |
|---|---|
| A qual setor uma igreja estava ligada na data da transferência? | `relacao_unidade` registra organização, origem, destino, tipo e intervalo de vigência. Filtrar pela data. Uma consulta recursiva permite subir vários níveis da estrutura homologada. |
| Quais igrejas cooperaram num evento e qual equipe cada uma enviou? | `evento_unidade` registra o papel de cada igreja, como anfitriã ou colaboradora. Participações relacionam grupos e equipes ao evento. São relações muitos-para-muitos com chaves estrangeiras. |
| Uma coordenadora pode consultar fichas da igreja com quem organizou um evento? | A API exige concessão vigente para o recurso e a ação. Uma parceria permite consultar a colaboração dentro do escopo autorizado. Abrir as fichas requer permissão própria. |

Indexar as relações por organização, tipo, origem e destino conforme a direção das consultas. Validar ciclos na subordinação, que exige hierarquia coerente. Ciclos de cooperação podem ser legítimos. Para uma leitura hierárquica frequente, medir o SQL recursivo e avaliar uma tabela de ancestrais e descendentes. [Consultas recursivas no PostgreSQL](https://www.postgresql.org/docs/18/queries-with.html)

**Um motivo concreto para testar Neo4j.** A funcionalidade futura F42 prevê kits adaptados e reutilizados por outras igrejas. Se a curadoria retirar uma arte, pode precisar responder *quais versões derivam dela, por quais cadeias de adaptação e em quais eventos ou igrejas foram usadas?* O número de etapas varia e identificar cada caminho pode ser parte da resposta. Uma investigação semelhante faria sentido para encontrar caminhos alternativos em uma rede de cooperação entre setores. [Catálogo funcional, fluxo 7.4](../../02-produto/concepcao-funcional-consolidada.md#74-kit-produzido-por-uma-igreja-e-utilizado-por-outra) · [Caminhos de comprimento variável no Neo4j](https://neo4j.com/docs/cypher-manual/current/patterns/variable-length-paths/)

Abrir uma prova de conceito quando houver uma dessas consultas em uso recorrente e o SQL indexado, em volume representativo, ultrapassar a meta de tempo de resposta ou exigir manutenção desproporcional. Comparar exatidão dos caminhos, latência p95, custo e atraso de atualização. Se Neo4j trouxer ganho suficiente, começar com uma **cópia de leitura reconstruível** alimentada pelo worker a partir de eventos gravados na mesma transação do PostgreSQL. Usar IDs estáveis, tratar repetições, expirações e exclusões e revalidar a visibilidade dos resultados na API. Cadastro, decisões de acesso e transferências continuam transacionais no PostgreSQL.

### Arquivos e sistemas existentes

**Arquivos privados.** Gravar no R2 sob chave imutável por versão. O banco guarda organização, recurso, tamanho, hash e regra de retenção. A API verifica o escopo antes de liberar conteúdo e só marca o arquivo como disponível após validar a gravação. Reconciliar uploads incompletos. O bucket permanece privado, com credenciais limitadas por serviço. [API S3 do Cloudflare R2](https://developers.cloudflare.com/r2/api/s3/api/)

**Coexistência com o ADBELEMSP.** Confirmar com as secretarias a fonte oficial por domínio antes de habilitar escrita com dados reais (D-0004). Para dados mantidos pelo legado, importar a cópia autorizada com proveniência e tratar divergências na origem. A reversão de um lote preserva alterações legítimas posteriores para conciliação. A decisão de distribuir o app Flutter nas lojas, integrá-lo ao ADBELEMSP ou oferecer o canal Flutter Web depende da cobertura e das autorizações verificadas em D-0009. [Log de decisões](../../04-decisoes/decision-log.md)

## Artefatos a gerar

| Diretório sugerido | Resultado distribuído |
|---|---|
| `projects/admin/` | Build Angular com painel e rotas públicas, PrimeNG tematizado pelos tokens do Koinonia e configuração de Workers Static Assets. |
| `projects/mobile/` | Projeto Flutter para Android e iOS, com AAB e pacote iOS assinado após homologação da distribuição. Build Flutter Web e configuração Cloudflare própria se o canal for adotado. |
| `packages/config-ministerio/` | Pacotes versionados por instância: metadados do ministério, hierarquia inicial, vocabulário, modelos documentais, recursos habilitados e referências de assets/tema. O pacote da AD Belém é o primeiro; nomes e valores específicos não entram nos módulos centrais. |
| `contracts/openapi/` e `packages/api-client/` | Contrato versionado, clientes TypeScript e Dart gerados e verificação de compatibilidade. O design system existente fornece os tokens aos dois frontends. |
| `projects/backend/api/` e `projects/backend/worker/` | Duas aplicações Spring Boot, cada uma com JAR, imagem OCI, healthcheck e pipeline. Compartilham os módulos de domínio em `projects/backend/modules/`, sem duplicar regras. Dependências gerenciadas pelo BOM do Spring Boot e Maven Wrapper. |
| `db/migrations/` e fixtures | SQL Flyway, permissões por papel técnico, índices, carga fictícia de duas unidades, segunda configuração ministerial fictícia e matriz de acesso para testes. |
| `infra/` e `ops/` | Compose com `api`, `worker`, `db` e `cloudflared`. Manifestos Cloudflare, configuração do projeto Firebase por ambiente, exemplos de variáveis sem segredos e runbooks de deploy, recuperação e suporte. |

## Operação e crescimento

**Release.** Fixar versões compatíveis de Angular, PrimeNG, `@primeuix/themes` e TypeScript para o backoffice, e de Flutter, Dart e FlutterFire para o app. Validar as combinações nos dispositivos do piloto e controlar a vigência da licença PrimeUI junto às dependências do backoffice. Atualizar dependências por ciclo de suporte. A CI compila cada artefato, testa a API com PostgreSQL real via Testcontainers e valida login e escala no navegador com Playwright. Para releases nativos, testar também o retorno do login e a confirmação de escala em Android e iOS. Aplicar mudanças de banco compatíveis antes da API. Publicar web, worker e mobile de modo independente, mantendo compatibilidade com o formato dos jobs pendentes. Versionar os pacotes de configuração ministerial junto aos releases que os consomem e tratar rollback de configuração e código como uma operação coordenada quando houver dependência entre eles. [Política de versões do Angular](https://angular.dev/reference/releases) · [Plataformas suportadas pelo Flutter](https://docs.flutter.dev/reference/supported-platforms)

**Perda da VPS.** O Cloudflare pode continuar servindo os arquivos web durante a queda. O provedor gerenciado pode continuar autenticando durante a queda. A emissão do cookie pela API e as operações de negócio dependem da recuperação da origem. Usar pgBackRest com cópia de base e arquivamento de WAL para armazenamento cifrado fora da VPS, cobrindo os dados do produto e os vínculos com as identidades externas. Manter cópia independente dos objetos R2 com manifesto de chaves e hashes. Só declarar recuperável um ponto cujo conjunto de objetos referenciados esteja conferido. Preservar as chaves e configurações necessárias em custódia externa ao host. [Guia de backup e restauração do pgBackRest](https://pgbackrest.org/user-guide.html)

Como hipótese para negociar com a secretaria, admitir até 24 horas de perda (RPO) e quatro horas para retomada (RTO). Medir em restauração isolada, com entregas de e-mail suspensas, verificando login/MFA, escopos, respostas às escalas, auditoria e anexos. Alertar por indisponibilidade externa da API/login, latência, saturação de CPU/memória, conexões do banco, idade da fila e idade do último ponto recuperável.

| Sinal observado | Próxima mudança de infraestrutura |
|---|---|
| Importações ou e-mails atrasam, e a API continua saudável | Aumentar a capacidade do worker ou separá-lo em outro host. Ajustar concorrência ao orçamento de conexões do banco. |
| O tempo de resposta HTTP piora com CPU da API saturada e banco saudável | Adicionar réplicas da API atrás de balanceamento. Cookies e tokens verificáveis por qualquer réplica, arquivos no R2 e transações idempotentes permitem atender o mesmo usuário em réplicas diferentes. |
| O banco limita a vazão | Medir consultas e índices, corrigir paginação e dimensionar o pool. Mover PostgreSQL para host dedicado ou serviço gerenciado quando I/O, memória ou recuperação exigirem. |
| Uma interrupção de host excede a tolerância operacional acordada | Distribuir as réplicas da API entre hosts, balancear origens e adotar PostgreSQL com failover ensaiado. Medir a recuperação do conjunto antes de ampliar o piloto. |

## Parecer e primeira entrega

A especificação inicial acerta ao preservar uma fonte oficial por domínio, o controle de acesso no servidor e a consistência das movimentações. Esta proposta concretiza as decisões de tecnologia com frontends autônomos no Cloudflare, API Java, identidade gerenciada, processamento assíncrono implantado separadamente e separação entre núcleo e configuração ministerial. A VPS inicial reduz a infraestrutura a operar e concentra o risco de indisponibilidade da origem. [Especificação inicial](./spec-tecnica-arquitetura-e-stack.md)

A primeira entrega técnica deve provar a jornada **cadastro no painel → escala publicada → confirmação no app → pendência atualizada** com duas igrejas fictícias. Os critérios são uma única resposta após repetição, isolamento entre unidades e funcionamento durante uma falha no e-mail. Antes de operar com dados reais, completar a rotina escolhida, ensaiar importação e restauração, homologar os acessos e medir o tempo de atendimento como linha de base do piloto. [Guia de implantação](../../05-implantacao/README.md)
