# SPEC-FXX — Nome da funcionalidade ou fatia

> **Camada:** especificação funcional  
> **Status:** rascunho | em validação | aprovado para piloto | vigente | obsoleto  
> **Módulo/funcionalidades:** MXX — FXX, FYY  
> **Responsável:** a definir  
> **Última atualização:** AAAA-MM-DD  
> **Origem:** links para PRD, catálogo, pesquisa ou decisão

## 1. Objetivo da fatia

Descreva em 2–4 frases o resultado que o usuário precisa alcançar e por que isso importa.

## 2. Usuários e permissões

| Papel | Pode ver | Pode fazer | Escopo/limite |
|---|---|---|---|
| Ex.: secretaria local | | | |
| Ex.: coordenação setorial | | | |
| Ex.: membro | | | |

Incluir explicitamente quem **não** pode acessar.

## 3. Escopo

### Dentro do escopo

- 

### Fora do escopo

- 

### Núcleo x adaptação ministerial

- O que pertence ao núcleo reutilizável?
- O que é configuração da instância AD Belém?
- O que pode variar em outro ministério ou por unidade?
- Existe alguma regra hard-coded propositalmente no piloto? Como será removida?

## 4. Conceitos e dados

| Conceito/dado | Descrição | Sensível? | Fonte oficial |
|---|---|---:|---|
| | | | |

## 5. Fluxo principal

1. 
2. 
3. 

Resultado esperado:

## 6. Fluxos alternativos e exceções

| Cenário | Comportamento esperado |
|---|---|
| Dados incompletos | |
| Usuário sem permissão | |
| Registro duplicado | |
| Unidade/papel mudou durante o processo | |
| Internet indisponível | |
| Operação cancelada/revertida | |

## 7. Estados da interface

Descrever ou referenciar protótipo:

- carregando;
- vazio;
- preenchido;
- erro;
- sucesso;
- somente leitura;
- permissão insuficiente;
- indisponível/offline.

## 8. Regras de validação

| Campo/ação | Regra | Mensagem/comportamento |
|---|---|---|
| | | |

## 9. Notificações, auditoria e privacidade

- Notificações geradas:
- Eventos auditados:
- Dados que não devem aparecer em logs/notificações:
- Retenção/eliminação relevante:

## 10. Métricas

| Métrica | Como medir | Por quê |
|---|---|---|
| | | |

## 11. Critérios de aceite

Use cenários verificáveis. Exemplo:

- [ ] Dado que ..., quando ..., então ...
- [ ] Um usuário sem escopo não consegue acessar ...
- [ ] O estado vazio orienta ...
- [ ] O evento crítico gera registro de auditoria sem expor ...

## 12. Dependências

- Specs relacionadas:
- Integrações:
- Decisões pendentes:
- Dados/materiais necessários:

## 13. Perguntas abertas

| Pergunta | Quem responde | Bloqueia implementação? |
|---|---|---:|
| | | |
