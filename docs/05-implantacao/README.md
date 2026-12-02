# Implantação, piloto e adoção

> **Camada:** implantação  
> **Tipo:** guia e índice  
> **Status:** estrutura inicial — plano detalhado ainda não criado

Esta pasta deve concentrar os documentos necessários para transformar specs em uso real. Para este projeto, implantação é parte do produto: importar dados, treinar pessoas, conviver com sistemas existentes e sustentar a adoção são tão importantes quanto escrever software.

## Documentos esperados

| Documento | Quando criar | Conteúdo |
|---|---|---|
| `plano-de-discovery-operacional.md` | Antes do piloto | Entrevistas, observação de rotinas, amostra de unidades e artefatos a coletar |
| `diagnostico-sistemas-existentes.md` | Antes de decidir construir/integrar | ADBELEMSP, sistemas de secretaria/tesouraria, exportações, contratos e fonte oficial por domínio |
| `plano-piloto.md` | Após aprovação do recorte | Unidades, participantes, cronograma, critérios de entrada/saída, riscos e rollback |
| `plano-importacao.md` | Antes de importar dados | Origem, mapeamento, validação, deduplicação, amostra e responsáveis |
| `plano-treinamento.md` | Antes da primeira onda | Trilhas por papel, materiais, atendimento assistido e suporte |
| `runbook-operacao.md` | Antes de produção | Incidentes, backup/restauração, suporte, rotinas e contatos |

## Critérios mínimos para iniciar um piloto

- [ ] unidades participantes identificadas;
- [ ] responsáveis locais nomeados;
- [ ] rotina administrativa ponta a ponta escolhida;
- [ ] dados de origem autorizados e amostrados;
- [ ] matriz inicial de acesso validada;
- [ ] treinamento mínimo por papel preparado;
- [ ] critérios de sucesso e de parada definidos;
- [ ] processo de rollback/convivência documentado.

## Princípio

Não medir implantação apenas por “sistema entregue”. Medir por **rotinas reais concluídas**, qualidade dos dados, adoção recorrente e redução verificável de retrabalho.
