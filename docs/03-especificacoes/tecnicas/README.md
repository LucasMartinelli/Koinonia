# Specs técnicas

Para entender como construir e operar o piloto, consulte a [arquitetura de alto nível do MVP](./spec-tecnica-arquitetura-alto-nivel-mvp.md). Ela descreve o backoffice Angular único e modular, o app Flutter com Flutter Web em avaliação, a hospedagem web no Cloudflare e a operação da API Spring Boot e do PostgreSQL em Docker Compose na VPS.

A primeira fatia de construção é o [backoffice navegável 100% mockado](./spec-tecnica-backoffice-mockado.md), que valida vários perfis, contexto institucional e fluxos prioritários sem API real. A [especificação inicial de arquitetura e stack](./spec-tecnica-arquitetura-e-stack.md) registra as alternativas consideradas e as decisões pendentes.

Temas a detalhar nas próximas specs:

1. identidade, autenticação e permissões;
2. modelo de dados institucional e vínculos de pessoas;
3. importação/migração e coexistência com sistemas existentes;
4. notificações e integrações transacionais;
5. auditoria, privacidade, backups e observabilidade;
6. configuração ministerial, temas e estratégia de instância, extensão ou fork.

Use o [template de spec técnica](../../99-templates/template-spec-tecnica.md).
