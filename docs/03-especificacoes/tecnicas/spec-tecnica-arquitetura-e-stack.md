SPEC TÉCNICA — ARQUITETURA E STACK INICIAL

Camada: especificação técnica
Status: rascunho
Responsável: a definir
Última atualização: 2026-12-03
Documentos relacionados:
- docs/02-produto/prd-plataforma-integrada.md
- docs/02-produto/concepcao-funcional-consolidada.md
- docs/04-decisoes/decision-log.md


1. OBJETIVO DESTE DOCUMENTO

Este documento registra a arquitetura proposta para o Koinonia e as opções de stack para backend, frontend, mobile, banco de dados, infraestrutura e integrações.

Ele responde:
- quais são os principais artefatos do sistema;
- quais tecnologias estão sendo consideradas;
- quais decisões ainda dependem de validação;
- quais decisões precisam virar ADR.

Este documento não é uma decisão final de stack.


2. CONTEXTO E RESTRIÇÕES

O produto precisa atender:

- painel administrativo web para secretarias, tesourarias e liderança;
- experiência móvel para membros, líderes, professores e pregadores;
- portal público para visitantes;
- múltiplas igrejas, setores e níveis de coordenação;
- permissões por papel, unidade e departamento;
- dados sensíveis religiosos e eventualmente dados de crianças;
- importação/migração de sistemas existentes;
- possível coexistência ou integração com o ADBELEMSP;
- adaptação futura a outros ministérios independentes das Assembleias de Deus, cada um com instância, hierarquia, identidade e regras próprias;
- operação simples, com baixo custo e complexidade controlada.

Restrições importantes:

- evitar microserviços prematuros;
- não hard-codar AD Belém, ADBELEMSP, brasão, hierarquia ou documentos no núcleo;
- evitar duplicar cadastros mestres;
- não pressupor API pública do ADBELEMSP;
- usar dados fictícios em desenvolvimento e demonstrações;
- proteger dados sensíveis por padrão.


3. VISÃO MACRO DA ARQUITETURA

Arquitetura inicial recomendada:

[Cliente Web Admin]
        |
[Cliente Mobile/Flutter]
        |
[Portal Público]
        |
        v
[API Backend / Aplicação Principal]
        |
        +--> [Configuração ministerial e tema da instância]
        +--> [Banco de dados transacional]
        +--> [Storage de arquivos]
        +--> [Serviço de autenticação]
        +--> [Serviço de e-mail/notificações]
        +--> [Integrações externas]
        +--> [Logs, métricas e auditoria]

A tendência inicial é um monólito modular ou uma aplicação modular simples, com módulos bem separados internamente.

Desde a concepção, separar núcleo de produto, configuração ministerial e deployment. O núcleo implementa capacidades comuns; o pacote da instância define identidade visual, vocabulário, tipos de unidade, hierarquia, documentos, integrações e recursos habilitados. Um ministério por instância/banco é suficiente no início; multi-tenancy compartilhado é evolução, não pré-requisito. Fork apenas para divergência que não caiba em configuração ou extensão estável.

A separação em microserviços só deve ser considerada se houver necessidade operacional comprovada.


4. PRINCIPAIS ARTEFATOS

4.1 Backend / API

Responsabilidades:
- autenticação e autorização;
- regras de negócio;
- gestão de igrejas, setores, pessoas e vínculos;
- documentos e solicitações;
- agenda, grupos, escalas e avisos;
- auditoria;
- integrações;
- importação de dados.

Tecnologia proposta:
- a definir

Opções em análise:
- Node.js/TypeScript
- Python
- Go
- outra: ______

Critérios de escolha:
- produtividade;
- contratação/manutenção;
- ecossistema;
- suporte a permissões complexas;
- facilidade de testes;
- custo operacional.


4.2 Frontend administrativo

Responsabilidades:
- painel web para secretaria;
- painel para setor/administração;
- gestão de cadastros, documentos, agenda e relatórios;
- operações administrativas complexas.

Tecnologia proposta:
- a definir

Opções em análise:
- React
- Next.js
- Vue/Nuxt
- outra: ______

Critérios:
- velocidade de desenvolvimento;
- ecossistema de componentes;
- acessibilidade;
- facilidade de manutenção;
- integração com design system.


4.3 Experiência mobile / membros

Responsabilidades:
- agenda;
- avisos;
- grupos;
- escalas;
- inscrições;
- solicitações;
- perfil do membro.

A arquitetura de alto nível adota Flutter para Android e iOS. A adoção do Flutter Web, a distribuição nas lojas e a integração com o ADBELEMSP seguem em análise na D-0009. [Arquitetura de alto nível](./spec-tecnica-arquitetura-alto-nivel-mvp.md)


4.4 Portal público

Responsabilidades:
- localização de igrejas;
- horários;
- eventos públicos;
- transmissões/conteúdo público;
- landing/FAQ quando aprovado.

Tecnologia proposta:
- a definir

Critérios:
- SEO;
- velocidade;
- baixo custo;
- acessibilidade;
- atualização simples.


4.5 Banco de dados

Responsabilidades:
- dados institucionais;
- pessoas, usuários e vínculos;
- papéis e permissões;
- agenda e eventos;
- documentos e solicitações;
- auditoria;
- dados financeiros em fase posterior.

Tecnologia proposta:
- a definir

Opções em análise:
- PostgreSQL
- MySQL
- SQLite apenas para casos específicos/local-first, se aplicável
- outra: ______

Critérios:
- integridade relacional;
- suporte a JSON quando necessário;
- maturidade;
- backups;
- custo;
- facilidade de migração;
- ecossistema.

Decisão importante:
- o banco precisa representar bem múltiplas unidades, vínculos temporais e permissões por escopo.


4.6 Storage de arquivos

Responsabilidades:
- documentos gerados;
- anexos;
- materiais;
- imagens;
- arquivos de importação.

Tecnologia proposta:
- a definir

Critérios:
- controle de acesso;
- custo;
- versionamento quando necessário;
- retenção e exclusão.


4.7 Autenticação e autorização

Responsabilidades:
- login individual;
- autenticação reforçada para perfis privilegiados;
- sessões seguras;
- permissões por papel, unidade, departamento e contexto.

Decisão pendente:
- autenticação própria ou serviço gerenciado.

Critérios:
- segurança;
- custo;
- simplicidade;
- recuperação de conta;
- suporte a múltiplos perfis.


4.8 Notificações

Responsabilidades:
- avisos segmentados;
- e-mails transacionais;
- notificações push quando aplicável;
- confirmações e lembretes.

Tecnologia proposta:
- a definir

Observação:
- WhatsApp oficial não deve ser assumido como canal garantido do piloto. Ainda assim, o contrato de notificações precisa nascer multicanal — caixa de avisos, e-mail, push quando aplicável, fallback de link e WhatsApp em experimento controlado — com opt-in, template, chave de idempotência, preferência de canal, falha rastreável e referência persistente. Isso evita que a eventual homologação do WhatsApp exija reescrita da jornada.


4.9 Infraestrutura e deploy

Responsabilidades:
- hospedagem da API;
- hospedagem do frontend;
- banco de dados;
- storage;
- domínios;
- SSL;
- backups;
- monitoramento.

Opções em análise:
- Cloudflare
- AWS
- Google Cloud/Firebase
- VPS tradicional
- outra: ______

Critérios:
- custo previsível;
- simplicidade operacional;
- observabilidade;
- backup;
- escalabilidade;
- experiência da equipe.


5. MODELO DE MÓDULOS INTERNOS

Módulos prováveis:

- identidade e acessos;
- estrutura institucional;
- pessoas e vínculos;
- secretaria e documentos;
- grupos e departamentos;
- agenda e eventos;
- comunicação e avisos;
- ensino/EBD;
- importação e migração;
- relatórios;
- auditoria e privacidade;
- configuração ministerial e identidade da instância;
- administração da plataforma.

Cada módulo deve ter limites claros, mesmo dentro de uma aplicação única.


6. MODELO DE DADOS INICIAL

Entidades centrais prováveis:

- Ministério/organização raiz da instância
- Pessoa
- Usuário
- Unidade institucional
- Vínculo eclesiástico
- Participação
- Função
- Permissão
- Grupo/departamento
- Evento/agenda
- Aviso/comunicação
- Documento/solicitação
- Log de auditoria

Regras importantes:

- pessoa não é sinônimo de usuário;
- uma pessoa pode ter vários vínculos;
- função eclesiástica não é sinônimo de permissão de software;
- vínculos e nomeações precisam ter vigência;
- dados sensíveis devem ser minimizados e separados quando necessário.


7. INTEGRAÇÕES

Integrações potenciais:

- CSV/PDF para importação e exportação;
- e-mail transacional;
- calendário;
- notificações multicanal, incluindo fallback de link e experimento controlado de WhatsApp;
- provedores externos de vídeo/transmissão e conteúdo público incorporável;
- fontes licenciadas de Bíblia, Harpa e materiais editoriais;
- mapas/rotas;
- pagamentos inicialmente em sandbox e exportação contábil validada com tesouraria/contador;
- serviços de IA assistiva sob feature flag, dados minimizados e revisão humana;
- ADBELEMSP ou sistemas existentes, se houver API/autorização.

Cada integração deve registrar:

- sistema;
- ministério/instância a que pertence;
- responsável;
- dados trocados;
- licença, autorização e restrições de redistribuição quando houver conteúdo;
- direção do fluxo;
- frequência;
- comportamento em falha;
- quem é a fonte oficial do dado.

Para evitar retrofit, as seguintes costuras conceituais devem ser consideradas desde a arquitetura inicial, ainda que seus adapters permaneçam desativados ou em sandbox:

- `NotificacaoPort` multicanal, com caixa de avisos como referência persistente;
- `ConteudoLicenciadoPort` ou equivalente, com provedor, fonte, licença, autoria, audiência, validade e restrições de exibição;
- `PagamentoContribuicaoPort` e `ExportacaoContabilPort`, com valores em centavos, idempotência, conciliação e homologação antes de dinheiro real;
- `IAAssistivaPort` desabilitada por padrão, com provedor configurável, logs mínimos, citação de fontes e bloqueio de dados sensíveis;
- política explícita de offline por rotina, com cache público, rascunho seguro, retomada, versão/concorrência e proibição de confirmar localmente ações que exigem consistência imediata;
- contratos de interação contextual e compartilhamento curado, vinculados a recurso, audiência, autoria, moderação e retenção, antes de qualquer chat geral, rede social ou marketplace.


8. SEGURANÇA, PRIVACIDADE E AUDITORIA

Requisitos:

- permissões verificadas no backend;
- isolamento por ministério/instância, unidade e escopo;
- autenticação reforçada para administradores;
- logs de auditoria sem conteúdo sensível desnecessário;
- criptografia em trânsito e repouso;
- backup testado;
- política de retenção;
- exportação e eliminação conforme obrigações;
- dados fictícios em ambientes de teste e demonstração.


9. OBSERVABILIDADE E OPERAÇÃO

Definir:

- logs de aplicação;
- métricas;
- alertas;
- rastreamento de erros;
- monitoramento de jobs/filas;
- backup e restauração;
- runbooks de incidentes.

Logs não devem conter:
- pedidos pastorais;
- dados financeiros individuais;
- dados sensíveis de membros;
- conteúdo completo de documentos.


10. CRITÉRIOS DE ESCOLHA DA STACK

A stack deve ser escolhida considerando:

1. simplicidade operacional;
2. velocidade para validar o piloto;
3. segurança e permissões;
4. facilidade de manutenção;
5. custo;
6. disponibilidade de conhecimento na equipe;
7. ecossistema;
8. capacidade de evoluir sem reescrita completa;
9. adaptabilidade a outros ministérios sem fork desnecessário.


11. DECISÕES PENDENTES

| ID | Decisão | Status | ADR necessário? |
|----|---------|--------|-----------------|
| ARCH-001 | Backend/framework principal | pendente | sim |
| ARCH-002 | Frontend administrativo | pendente | sim |
| ARCH-003 | Flutter Web, distribuição do app Flutter e integração com o ADBELEMSP | pendente | sim |
| ARCH-004 | Banco de dados | pendente | sim |
| ARCH-005 | Infraestrutura/deploy | pendente | sim |
| ARCH-006 | Autenticação própria ou gerenciada | pendente | sim |
| ARCH-007 | Storage e retenção de arquivos | pendente | talvez |
| ARCH-008 | Estratégia de notificações | pendente | talvez |
| ARCH-009 | Modelo de configuração, instância, extensão ou fork entre ministérios | pendente | sim |


12. ADRs RELACIONADOS

Registrar aqui quando forem criados:

- ADR-____ — stack inicial
- ADR-____ — relação com ADBELEMSP
- ADR-____ — estratégia de autenticação e permissões
- ADR-____ — estratégia de migração e fonte oficial de dados
- ADR-____ — estratégia de adaptação entre ministérios e instâncias


13. PERGUNTAS ABERTAS

| Pergunta | Quem responde | Bloqueia arquitetura? |
|----------|---------------|------------------------|
| Existe API ou exportação do ADBELEMSP? | responsável pelo app/secretaria | sim |
| Quem será responsável técnico pela operação? | patrocinador/projeto | sim |
| Há preferência ou restrição de fornecedor de nuvem? | projeto/igreja | sim |
| O app precisa estar nas lojas no piloto? | produto/liderança | sim |
| Quais dados precisam ser migrados no primeiro piloto? | secretaria/implantação | sim |
| Quais rotinas exigem funcionamento offline? | usuários operacionais | sim |
| Quais regras, textos, documentos e integrações variam por ministério? | produto/engenharia/liderança da instância | sim |


14. PRÓXIMO PASSO

1. Preencher as opções de stack com prós e contras.
2. Transformar as decisões críticas em ADRs.
3. Validar a arquitetura contra o escopo do piloto.
4. Criar specs técnicas específicas para identidade/permissões, dados e migração.
