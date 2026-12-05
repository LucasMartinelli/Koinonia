# SPEC-F11 — EBD da Igreja local: salas, superintendência, professores e chamada

> **Camada:** especificação funcional
> **Status:** rascunho
> **Módulo/funcionalidades:** M04 — F11 (recorte Igreja local; agregados setoriais/ministeriais fora desta fatia)
> **Responsável:** a definir
> **Última atualização:** 2026-12-05
> **Origem:** levantamento de domínio com o usuário na auditoria da Igreja local (`docs/05-implantacao/auditoria-fluxos-igreja-local-2026-12-05.md`, seção EBD)

## 1. Objetivo da fatia

Sustentar a operação dominical da Escola Bíblica Dominical da igreja local: organização das salas e de seus professores, coordenação pela superintendência, matrícula e controle de frequência dos alunos, ciclo trimestral das revistas CPAD e compartilhamento de materiais. A EBD é o maior coletivo semanal da maioria das igrejas — hoje não há nada no sistema que a represente de verdade.

## 2. Usuários e permissões

| Papel | Pode ver | Pode fazer | Escopo/limite |
|---|---|---|---|
| Superintendente de EBD (1 a 3) | Todas as salas, matriculados, frequência consolidada | **Instituir e destituir professores — autoridade delegada do departamento** (confirmação do usuário, 2026-12-05); criar e dissolver salas; configurar salas; definir recessos; organizar evento de trimestre; consolidar pedido de revistas | EBD da própria igreja |
| Professor (1 a 3 por sala) | Sua sala, matriculados e frequência | Registrar chamada; definir escala interna de quem ensina; compartilhar material com a sala | Salas em que ensina |
| Pastor/dirigente local | Tudo, supervisão | Nomear superintendentes; comunicados dirigidos | Própria igreja |
| Secretaria local | Salas e matrículas | Apoio cadastral de matrículas (mesmo motor de SPEC-F09) — **nunca** instituir/destituir professor nem criar/dissolver sala por iniciativa própria: registra a decisão da superintendência | Própria igreja |
| Aluno/membro | Própria sala, materiais compartilhados | Consultar material e avisos da sala | App de membros |

**Nota — o papel de "secretaria de EBD" e a sua absorção pelo sistema** (input do usuário, 2026-12-05): na prática das igrejas existe quem cuide só dos assuntos de EBD — consolidar relatórios de frequência e de caixa. A consolidação de frequência, porém, é exatamente o que o sistema faz de forma automática e contínua (grade alunos × domingos derivada das chamadas, sem compilação manual). A direção de produto assumida nesta spec: **o trabalho manual da secretaria de EBD é absorvido pelo sistema, e a visão consolidada fica sob gestão direta da superintendência** — o papel deixa de ser operacional e vira, quando muito, delegação de leitura. O caixa de departamento permanece decisão pendente (D-0033); se for formalizado, a mesma lógica vale: consolidação automática sob a superintendência.

Quem **não** acessa: professor não vê frequência de outras salas; tesoureiro local não tem superfície de EBD (caixa de departamento é decisão pendente D-0033); líderes de grupos congregacionais não têm acesso às salas por serem líderes.

## 3. Escopo

### Dentro do escopo (nível Igreja local — que é toda unidade)

> Pelo princípio estrutural da concepção (§2.2): a Sede Setorial e a Sede do Ministério também operam a própria EBD — salas, professores, chamada e ciclo de revistas valem para qualquer unidade. Apenas os agregados setoriais/ministeriais de ensino ficam fora desta fatia.


- Salas de composição livre por igreja — sem catálogo fixo ministerial; a ausência de uma sala não é pendência.
- Superintendência plural (1–3) como liderança do departamento de ensino inteiro, não de uma sala.
- Matrícula por sala com situação e data — vínculo independente da participação em grupos (SPEC-F09).
- Chamada dominical com frequência por aluno e consolidado por sala.
- Escala interna de professores — quem ensina em cada domingo (motor de F10 com recorte de sala).
- Ciclo trimestral: pedido de revistas CPAD, recesso, evento de finalização de trimestre.
- Compartilhamento de materiais do professor com a sala.

### Fora do escopo

- EBO, batismo e ministério infantil (F12, F13 — mesma família, specs próprias).
- Agregados e indicadores setoriais/ministeriais de ensino.
- Integração com a CPAD — o pedido é workflow interno de quantidades e status; integração com a editora é especulação futura.
- Caixa do departamento — D-0033 pendente; afeta compra de revistas e levantamento de fundos.

### Núcleo x adaptação ministerial

- **Núcleo:** salas, matrícula, chamada, escala de professores, ciclo letivo configurável.
- **Configuração AD Belém:** ritmo trimestral alinhado às revistas CPAD; tipos de revista por faixa (adultos, jovens, adolescentes, crianças…).
- **Pode variar:** editora/fornecedor de material, calendário letivo, nomes das faixas. Nada disso hard-coded.

## 4. Conceitos e dados

| Conceito/dado | Descrição | Sensível? | Fonte oficial |
|---|---|---:|---|
| Sala | Coletivo de ensino da igreja, com nome e faixa/etapa livre | Não | Cadastro local |
| Superintendência | 1–3 superintendentes — liderança do departamento de ensino | Não | Nomeação local |
| Professor de sala | 1–3 por sala, com escala interna de domingos | Não | Nomeação da superintendência |
| Matrícula | Vínculo aluno × sala (SPEC-F09), com data e situação | Parcial | Registro local |
| Chamada | Registro de presença por domingo × sala × aluno | Parcial — revela frequência individual | Lançamento do professor |
| Frequência consolidada | Percentuais por sala e por aluno; faltas consecutivas | Sim — cuidado pastoral, recorte de visibilidade | Derivado da chamada |
| Revista/trimestre | Quantidades por tipo de revista, por sala, por trimestre | Não | Pedido da superintendência |
| Material compartilhado | Arquivo/link publicado pelo professor para a sala | Parcial | Professor |

Decisões de modelagem:

1. **Superintendente é liderança de departamento, não de coletivo** — o caso concreto que exige o âmbito na concessão `LIDER` (pendência cruzada registrada em SPEC-F09 §8).
2. **Chamada é ato do professor, não do aluno** — registro dominical simples (presente/ausente), sem justificativa obrigatória; visitantes podem ser registrados como presença avulsa sem matrícula.
3. **Frequência individual é dado de cuidado pastoral** — faltas consecutivas alimentam acompanhamento; a visibilidade desse indicador fora da sala/superintendência/pastor precisa de decisão explícita, não é default.

## 5. Fluxo principal — domingo de EBD

1. No início do trimestre, a superintendência revisa salas, confirma professores por sala e consolida o pedido de revistas pelas matrículas ativas.
2. No domingo, o professor escalado da sala registra a chamada (ou outro professor da sala, em substituição interna).
3. Após a aula, o professor pode compartilhar o material com os matriculados.
4. A superintendência acompanha consolidados: frequência por sala, faltas consecutivas, crescimento/queda de matrículas.
5. No fim do trimestre: evento de finalização, recesso configurado e abertura do ciclo seguinte.

Resultado esperado: chamada feita sem fricção no domingo, consolidados confiáveis para a superintendência e o pedido de revistas dimensionado pelas matrículas reais.

## 6. Fluxos alternativos e exceções

| Cenário | Comportamento esperado |
|---|---|
| Domingo de recesso | Escala e chamada suspensas com aviso prévio; não contam como falta |
| Professor ausente sem substituto | Chamada pode ser registrada por outro professor da sala ou pela superintendência; aula registrada mesmo assim |
| Aluno novo no domingo, sem matrícula | Presença avulsa como visitante; convite à matrícula assistida — nunca cadastro automático implícito |
| Aluno migra de sala (ex.: adolescente completa 18) | Matrícula encerrada na origem e aberta na destino; histórico de frequência permanece na sala de origem |
| Pedido de revistas com matrículas em fluxo | Quantidade editável manualmente com margem; o sistema sugere pelas matrículas, não impõe |

## 7. Critérios de aceite

1. Duas igrejas do mesmo setor têm conjuntos de salas diferentes sem configuração manual de código.
2. O professor registra a chamada completa de uma sala de 20 alunos em menos de um minuto.
3. Um aluno matriculado na sala das senhoras sem participar do grupo de senhoras não gera inconsistência nem sugestão automática de "correção".
4. A superintendência vê faltas consecutivas por aluno; o líder de grupo congregacional não.
5. O pedido de revistas do trimestre parte das matrículas ativas por tipo de revista, com edição manual auditável.
6. Domingo de recesso não derruba indicadores de frequência.

## 8. Dependências e impactos

- **Depende de:** SPEC-F09 (vínculos e coletivos — sem ela esta spec não implementa), SPEC-F02 (âmbito de concessão para superintendência).
- **Alimenta:** SPEC-F26 (relatórios de ensino/frequência), M14 (avisos dirigidos a salas), cuidado pastoral (F21 — faltas consecutivas).
- **Decisões pendentes que a bloqueiam parcialmente:** D-0033 (caixa de departamento — compra de revistas e fundos), visibilidade de frequência individual fora do recorte pastoral (a decidir nesta spec, antes do piloto).
- **No mock atual:** classes de EBD são grupos genéricos com `lideres` fazendo as vezes de professores — divergência conhecida e registrada na auditoria; a correção acompanha a implementação de SPEC-F09.
