# Log de decisões — Koinonia

> **Status:** em validação  
> **Última atualização:** 2026-12-03

Este log centraliza decisões pendentes e registradas. A existência de uma decisão pendente aqui não significa que ela esteja aprovada. Detalhes de contexto permanecem no [PRD](../02-produto/prd-plataforma-integrada.md) e na [concepção funcional consolidada](../02-produto/concepcao-funcional-consolidada.md).

## Decisões pendentes

| ID | Decisão | Participantes necessários | Evidência necessária | Status | Destino esperado |
|---|---|---|---|---|---|
| D-0001 | Relação operacional entre sede principal, setores, igrejas sede e congregações | Secretaria principal e setorial | Organograma, responsabilidades e exemplos reais | Pendente | Spec F01/F02 |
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

## Decisões registradas

| ID | Decisão | Status | Data | ADR/documento |
|---|---|---|---|---|
| D-0012 | Backoffice web único e modular, com construção inicial 100% mockada e navegação adaptada por permissões/contexto | Aceito como direção técnica para prototipação; validação institucional de escopo permanece pendente | 2026-12-02 | [ADR-0001](adr-0001-backoffice-unico-modular.md) |
| D-0013 | Backend único em monólito modular para todos os clientes, com api e worker como processos compartilhando um jar de módulos | Aceito como direção técnica | 2026-12-02 | [ADR-0002](adr-0002-backend-unico-monolito-modular.md) |
| D-0014 | Hexagonal pragmático nas bordas: ports/adapters só onde há substituibilidade real, entidades JPA com invariantes, fronteiras verificadas por ArchUnit | Aceito como direção técnica | 2026-12-02 | [ADR-0003](adr-0003-hexagonal-nas-bordas.md) |
| D-0015 | PrimeNG com preset Aura e adapter próprio de tokens como biblioteca de UI do backoffice | Aceito como direção técnica para prototipação, condicionado à regularização da licença PrimeUI; fallback documentado é Angular Material + CDK | 2026-12-03 | [ADR-0004](adr-0004-primeng-adapter-tokens.md) |
| D-0016 | Member app Flutter com identidade Premium Mobile Editorial sobre KDS próprio; Forui/Remix adiados até compatibilidade e maturidade | Aceito como direção técnica para o redesign do protótipo | 2026-12-03 | [ADR-0005](adr-0005-mobile-premium-editorial-kds.md) |
