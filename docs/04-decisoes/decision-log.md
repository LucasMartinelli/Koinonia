# Log de decisões — Koinonia

> **Status:** em validação  
> **Última atualização:** 2026-12-05

Este log centraliza decisões pendentes e registradas. A existência de uma decisão pendente aqui não significa que ela esteja aprovada. Detalhes de contexto permanecem no [PRD](../02-produto/prd-plataforma-integrada.md) e na [concepção funcional consolidada](../02-produto/concepcao-funcional-consolidada.md).

## Decisões pendentes

| ID | Decisão | Participantes necessários | Evidência necessária | Status | Destino esperado |
|---|---|---|---|---|---|
| D-0001 | Relação operacional entre administração principal, setores, Sedes Setoriais e demais igrejas | Secretaria principal e setorial | Organograma, responsabilidades e exemplos reais | Pendente | Spec F01/F02 |
| D-0002 | Estrutura e autonomia dos campos | Liderança e administração dos campos | Regras de gestão, compartilhamento e contratação | Pendente | PRD/spec institucional |
| D-0003 | Fluxos reais de documentos, cartas e transferências | Secretarias e pastoreado | Modelos, aprovações, exceções e efeitos no cadastro | Pendente | Spec da rotina administrativa |
| D-0004 | Fonte oficial por domínio e relação com sistemas existentes | Secretaria, tesouraria e responsáveis pelo ADBELEMSP | Inventário de sistemas, exportações, integrações e contratos | Pendente | ADR + spec técnica |
| D-0005 | Autoridade e critérios para credenciamento de pregadores | Autoridade ministerial/setorial competente | Critérios, alcance, vigência e revisão | Pendente | Spec futura F38/F39 |
| D-0006 | Política editorial para acervo e materiais | Lideranças e curadores | Responsáveis, critérios de revisão e alcance de publicação | Pendente | Spec futura M13 |
| D-0007 | Matriz final de acesso a dados sensíveis | Responsáveis institucionais e privacidade | Finalidades, bases legais, papéis e exceções | Pendente | Spec técnica de permissões |
| D-0008 | Contratante, modelo comercial e responsabilidades de suporte | Patrocinador e responsáveis pelo contrato | Unidades cobertas, suporte, regras e beneficiários | Pendente | PRD/contrato/ADR se estrutural |
| D-0009 | Adoção do Flutter Web, distribuição nas lojas e relação com o ADBELEMSP para o app Flutter | Produto, engenharia e responsáveis pelo app atual | Capacidades necessárias, APIs, lojas e experiência atual | Pendente | ADR |
| D-0010 | Rotina administrativa escolhida para o piloto | Secretarias, usuários operacionais e patrocinador | Frequência, tempo gasto, retrabalho e adesão | Pendente | PRD + spec funcional |
| D-0011 | Modelo de adaptação para outros ministérios: configuração por instância, extensão ou fork | Produto, engenharia e operação | Inventário de regras variáveis, identidade/tema, hierarquia, integrações e isolamento de dados | Pendente | ADR + spec técnica de configuração ministerial |
| D-0017 | Modelagem de setor/setorial: tipo de unidade vs. unidade local com função adicional (glossário indica a segunda; fixtures e pacote ministerial usam a primeira) | Secretaria principal e setorial, engenharia | Exemplos reais de autonomia da Sede Setorial e da Igreja na Sede do Ministério | Pendente | Spec F01 + migration |
| D-0018 | Escopo hierárquico de concessões: concessão em unidade ancestral deve alcançar subordinadas ou cada unidade exige concessão própria (inviável com 73+ setores) | Secretarias, engenharia | Casos reais de atuação de dirigentes de setor nas igrejas | Pendente | Spec técnica de permissões |
| D-0019 | Política de correção/devolução/reabertura de fechamento de tesouraria após prestação ou aprovação | Comissão de Contas, tesouraria | Ocorrências reais de erro e correção no processo atual | Pendente | Spec F23–F25 |
| D-0020 | Significado executável do campo departamento da concessão (hoje persistido e nunca verificado) e da dimensão ação da spec de permissões | Engenharia, secretarias | Inventário de ações por departamento | Pendente | Spec técnica de permissões |
| D-0024 | Estratégia de canais: WhatsApp oficial, push, e-mail, caixa de avisos e mensagens contextuais | Produto, secretaria, comunicação e engenharia | Experimento P2/P7, opt-in, custo, entrega, moderação e responsabilidade editorial | Pendente | ADR + spec de comunicação |
| D-0025 | Licenciamento e integração de Bíblia, Harpa, transmissões e conteúdo editorial | Liderança, comunicação, jurídico/editorial e produto | Fontes autorizadas, termos de licença, direitos de mídia e custos | Pendente | ADR + specs F20/F41 |
| D-0026 | Provedor de pagamentos, conciliação e formato de exportação contábil | Tesouraria, contador, produto e engenharia | Sandbox P5, webhooks idempotentes, layout aceito e análise de custo/risco | Pendente | ADR + spec M08 |
| D-0027 | Limites éticos, jurídicos e editoriais para IA assistiva | Pastoreado, privacidade, produto e engenharia | Experimento P8 com dados fictícios, fontes citadas, revisão humana e política de dados sensíveis | Pendente | ADR + spec futura F40 |
| D-0028 | Escopo de offline essencial por rotina e política de conflito/confirmação | Produto, engenharia e usuários operacionais | Protótipo P4, métricas de falha/retomada e inventário de ações críticas | Pendente | Spec F35 + decisões de UX |
| D-0029 | Limites de interações sociais e compartilhamento: feed, comentários, kits e eventual marketplace | Produto, comunicação, curadores e privacidade | Protótipo P7, moderação, retenção, utilidade e risco de exposição | Pendente | ADR + specs M06/M13 |
| D-0030 | Granularidade de leitura operacional por módulo: escopo exato × hierárquico (hoje inconsistente — cadastro de pessoas é hierárquico, listagem é exata; lançamento/leitura financeira são exatos, consolidado agrega subárvore); inclui se existe lançamento financeiro "em nome de" igreja subordinada e qual permissão autoriza drill-down | Secretarias, tesourarias, engenharia e privacidade | Casos reais de operação de igrejas sem tesoureiro/secretaria local e necessidades reais de detalhe na revisão de prestações | Pendente | Spec técnica de permissões + revisão das specs F03/F26 |
| D-0031 | Catálogo inicial de relatórios homologados por nível e política de exportação (PDF/CSV), incluindo layout aceito de livro-caixa e prestação de contas | Secretarias, tesourarias, dirigentes e Comissão de Contas | Inventário dos relatórios realmente usados hoje, periodicidade e modelos existentes | Pendente | [SPEC-F26](../03-especificacoes/funcionais/spec-f26-relatorios-por-nivel.md) |
| D-0032 | Quais ações de `LIDER` exigem MFA: editar escala, ver contatos, publicar avisos ou apenas ações administrativas | Secretaria, lideranças, produto e privacidade | Inventário de ações de liderança e sensibilidade dos dados envolvidos | Pendente | SPEC-F02 + spec técnica de permissões |
| D-0033 | Caixa de departamento/grupo (levantamento de fundos, revistas) é formalizado na plataforma ou permanece fora do sistema? Se formalizado: tesoureiro de grupo delegado pode não fazer parte da liderança — como modelar? Relação com a tesouraria oficial da igreja? | Pendente |

## Decisões registradas

| ID | Decisão | Status | Data | ADR/documento |
|---|---|---|---|---|
| D-0012 | Backoffice web único e modular, com construção inicial 100% mockada e navegação adaptada por permissões/contexto | Aceito como direção técnica para prototipação; validação institucional de escopo permanece pendente | 2026-12-02 | [ADR-0001](adr-0001-backoffice-unico-modular.md) |
| D-0013 | Backend único em monólito modular para todos os clientes, com api e worker como processos compartilhando um jar de módulos | Aceito como direção técnica | 2026-12-02 | [ADR-0002](adr-0002-backend-unico-monolito-modular.md) |
| D-0014 | Hexagonal pragmático nas bordas: ports/adapters só onde há substituibilidade real, entidades JPA com invariantes, fronteiras verificadas por ArchUnit | Aceito como direção técnica | 2026-12-02 | [ADR-0003](adr-0003-hexagonal-nas-bordas.md) |
| D-0015 | PrimeNG com preset Aura e adapter próprio de tokens como biblioteca de UI do backoffice | Aceito como direção técnica para prototipação, condicionado à regularização da licença PrimeUI; fallback documentado é Angular Material + CDK | 2026-12-03 | [ADR-0004](adr-0004-primeng-adapter-tokens.md) |
| D-0016 | Member app Flutter com identidade Premium Mobile Editorial sobre KDS próprio; Forui/Remix adiados até compatibilidade e maturidade | Aceito como direção técnica para o redesign do protótipo | 2026-12-03 | [ADR-0005](adr-0005-mobile-premium-editorial-kds.md) |
| D-0021 | Escopo mínimo de leitura de dados pessoais: ficha só pela própria pessoa ou operador da unidade de vínculo; listagem de unidade sem papel LIDER; responsáveis legais só por dependente/responsável/operador; ciência de aviso exige visibilidade | Aceito como direção técnica; matriz final de acesso permanece pendente em D-0007 | 2026-12-03 | [Auditoria backend](../05-implantacao/auditoria-backend-estrutura-liderancas-2026-12-03.md) |
| D-0022 | Ações privilegiadas exigem evidência de segundo fator: transferência de membro, encerramento de vínculo, aprovar/executar/reverter importação e aprovação de fechamento de tesouraria | Aceito como direção técnica | 2026-12-03 | [Auditoria backend](../05-implantacao/auditoria-backend-estrutura-liderancas-2026-12-03.md) |
| D-0023 | Provedor de identidade dev fail-closed: nunca habilitado por omissão; default de configuração é o provedor real | Aceito como direção técnica | 2026-12-03 | [Auditoria backend](../05-implantacao/auditoria-backend-estrutura-liderancas-2026-12-03.md) |
