# Decisões do projeto

> **Camada:** decisões  
> **Tipo:** guia  
> **Status:** vigente para organização inicial

Esta pasta evita que decisões importantes fiquem perdidas em conversas, apresentações ou comentários de documentos.

## Como usar

- Use [decision-log.md](./decision-log.md) para acompanhar decisões pendentes, responsáveis e evidências necessárias.
- Quando uma decisão estrutural for tomada, crie um ADR a partir do [template](../99-templates/template-adr.md).
- Não apague decisões rejeitadas: registre a alternativa considerada e o motivo da rejeição.

## O que merece ADR

- relação com o ADBELEMSP e outros sistemas existentes;
- distribuição do app Flutter, adoção do Flutter Web, integração ou convivência com o ADBELEMSP;
- arquitetura de identidade, papéis e permissões;
- modelo de instâncias, configuração ministerial, extensão ou fork entre ministérios;
- estratégia de migração/importação;
- armazenamento e retenção de dados sensíveis;
- modelo comercial/contratual que afete o produto;
- decisões irreversíveis ou caras de desfazer.

## ADRs registrados

| ADR | Decisão | Status |
|---|---|---|
| [ADR-0001](./adr-0001-backoffice-unico-modular.md) | Backoffice único e modular, com construção inicial 100% mockada | Aceito como direção técnica para prototipação |
| [ADR-0002](./adr-0002-backend-unico-monolito-modular.md) | Backend único em monólito modular | Aceito como direção técnica |
| [ADR-0003](./adr-0003-hexagonal-nas-bordas.md) | Hexagonal pragmático nas bordas | Aceito como direção técnica |
| [ADR-0004](./adr-0004-primeng-adapter-tokens.md) | PrimeNG com preset Aura e adapter próprio de tokens no backoffice | Aceito como direção técnica, condicionado à licença PrimeUI |
