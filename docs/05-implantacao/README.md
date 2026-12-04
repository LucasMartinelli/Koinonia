# Implantação, piloto e adoção

> **Camada:** implantação  
> **Tipo:** guia e índice  
> **Status:** roteiro do piloto e expansão em validação

Esta pasta deve concentrar os documentos necessários para transformar specs em uso real. Para este projeto, implantação é parte do produto: importar dados, treinar pessoas, conviver com sistemas existentes e sustentar a adoção são tão importantes quanto escrever software.

## Documentos esperados

| Documento | Quando criar | Conteúdo |
|---|---|---|
| [Plano de descoberta operacional](plano-de-discovery-operacional.md) | Antes do piloto | Roteiro disponível para entrevistas, demonstrações, validação das entregas entre unidades e identificação dos sistemas em produção |
| `diagnostico-sistemas-existentes.md` | Antes de decidir construir/integrar | ADBELEMSP, sistemas de secretaria/tesouraria, exportações, contratos e fonte oficial por domínio |
| [Roadmap de implantação e piloto](./plano-piloto.md) | Para acordar com o setor e o patrocinador | Cinco igrejas em 90 dias, treinamento, continuidade, critérios de avanço, capacidade e expansão em ondas |
| `plano-importacao.md` | Antes de importar dados | Origem, mapeamento, validação, deduplicação, amostra e responsáveis |
| `plano-treinamento.md` | Antes da primeira onda | Trilhas por papel, materiais, atendimento assistido e suporte |
| `pacote-adaptacao-ministerio.md` | Antes de replicar para outra instância | Tema, vocabulário, hierarquia, modelos, integrações, recursos habilitados e diferenças que exigem extensão |
| `runbook-operacao.md` | Antes de produção | Incidentes, backup/restauração, suporte, rotinas e contatos |

## Critérios mínimos para iniciar um piloto

- [ ] unidades participantes identificadas;
- [ ] responsáveis locais nomeados;
- [ ] rotina administrativa ponta a ponta escolhida;
- [ ] dados de origem autorizados e amostrados;
- [ ] matriz inicial de acesso validada;
- [ ] treinamento mínimo por papel preparado;
- [ ] critérios de sucesso e de parada definidos;
- [ ] processo de rollback/convivência documentado;
- [ ] pacote de configuração ministerial revisado, incluindo tema, hierarquia, modelos, integrações e recursos habilitados;
- [ ] trilha mínima controlada das capacidades adjacentes com responsável, limite, métrica e decisão esperada — sem transformar experimentos em compromisso de produto completo.

## Princípio

Não medir implantação apenas por “sistema entregue”. Medir por **rotinas reais concluídas**, qualidade dos dados, adoção recorrente e redução verificável de retrabalho.

Replicação dentro da AD Belém não é o mesmo que adaptação a outro ministério. Para expansão futura, medir também quanto da configuração pode mudar sem alteração de código. Um segundo ministério deve exigir nova instância, contrato, autoridade e pacote de adaptação — não recadastramento na árvore do Belém nem compartilhamento presumido de dados.
