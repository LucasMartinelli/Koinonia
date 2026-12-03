# SPEC TÉCNICA — Nome do tema

> **Camada:** especificação técnica  
> **Status:** rascunho | em validação | aprovado para piloto | vigente | obsoleto  
> **Specs funcionais relacionadas:** links  
> **Responsável:** a definir  
> **Última atualização:** AAAA-MM-DD

## 1. Contexto e requisitos

Resuma o problema técnico e os requisitos funcionais/não funcionais que precisam ser atendidos.

## 2. Escopo técnico

### Dentro

- 

### Fora

- 

## 3. Arquitetura proposta

Descreva componentes, limites e fluxo de dados. Inclua diagrama se necessário. Separe explicitamente núcleo, pacote de configuração ministerial e deployment/instância. Identifique o que é hard-coded propositalmente no piloto e o custo de removê-lo.

```text
[componente] → [serviço] → [armazenamento]
```

## 4. Modelo de dados

| Entidade | Campos essenciais | Relacionamentos | Sensível? | Retenção |
|---|---|---|---:|---|
| | | | | |

## 5. Integrações e contratos

| Sistema/serviço | Direção | Dados | Frequência | Falha esperada |
|---|---|---|---|---|
| | | | | |

## 6. Segurança e privacidade

- autenticação/autorização;
- isolamento por ministério/instância, unidade e escopo;
- dados sensíveis e minimização;
- criptografia/proteção de arquivos;
- auditoria;
- revisão de acesso;
- riscos específicos.

## 7. Migração, coexistência e reversão

- origem dos dados;
- validação e deduplicação;
- convivência temporária;
- fonte oficial por domínio;
- rollback/reversão;
- dados que não serão migrados.

## 8. Falhas e estados operacionais

| Falha | Impacto | Comportamento esperado |
|---|---|---|
| Integração indisponível | | |
| Fila atrasada | | |
| Conflito de dados | | |
| Restauração de backup | | |

## 9. Testes

- testes unitários relevantes;
- testes de integração;
- testes de permissão/isolamento;
- testes de migração;
- dados fictícios necessários;
- critérios de aceitação técnica.

## 10. Observabilidade e operação

- logs permitidos/proibidos;
- métricas e alertas;
- backup/restauração;
- runbooks necessários;
- limites de custo/capacidade.

## 11. Rollout

- ambientes;
- instância/ministério-alvo e compatibilidade da configuração;
- feature flags ou migração por ondas;
- critérios de entrada/saída;
- monitoramento após lançamento.

## 12. Alternativas consideradas

| Alternativa | Vantagens | Riscos | Por que não foi escolhida |
|---|---|---|---|
| | | | |

## 13. Decisões e perguntas abertas

| Item | Tipo | Responsável | Bloqueio? |
|---|---|---|---:|
| | ADR/pergunta | | |
