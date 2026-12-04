# Roadmap de implantação do Koinonia na AD Belém

**Em validação · 3 de dezembro de 2026 · Proposta para os três sócios e o patrocinador institucional**

**Começar com um setor, cinco igrejas e 90 dias.** Escolher a Sede Setorial e quatro igrejas vinculadas a ela. Entram primeiro a sede e uma igreja. As outras três entram depois de a primeira dupla concluir uma semana de uso assistido. Ao fim do piloto, a decisão é contratar e preparar **até 50 igrejas no total até o sexto mês**. Reservaria a entrada de um segundo setor para essa primeira expansão, ainda com os sócios acompanhando a implantação.

O núcleo do piloto continua sendo cadastro→escala→confirmação→pendência e uma rotina administrativa. Em paralelo, uma **trilha mínima controlada** avalia notificações/WhatsApp, transmissão por integração, offline essencial, pagamentos e exportação para a contabilidade em sandbox, referências licenciadas à Bíblia/Harpa, interação contextual/compartilhamento curado e IA assistiva — sem abrir chat geral, rede social ou marketplace. Essa trilha não vira produto completo nem pode atrasar ativações; serve para não repetir a omissão inicial dessas capacidades.

## Onde começar e quem convidar

O setor oferece uma secretaria de referência e permite observar uma entrega entre duas igrejas. Uma única igreja serviria para testar a tela, mas deixaria sem resposta quem aprova uma solicitação entre unidades. A palavra “regional” precisa vir acompanhada do órgão e da lista de igrejas que ela representa. Em 2024, a regional central da juventude reunia 23 setores. Em 2026, a sede ministerial descreveu o próprio setor de Osasco com 70 igrejas. São exemplos de abrangência, e a escolha do setor piloto permanece aberta. [Publicação da UMADEB](https://ad.org.br/vem-ai-mais-um-pre-encontro-da-umadeb/) · [Publicação sobre Osasco](https://ad.org.br/transicao-pastoral-no-setor-de-osasco-sp/) · [Perfil institucional, seção 5](../01-ideacao-e-pesquisa/perfil-institucional-ad-belem.md)

Escolher o setor em que o dirigente consiga designar uma secretaria responsável, reunir as cinco equipes para treinamento e demonstrar o processo atual no ADBELEMSP ou no sistema de secretaria. Pedir também que a sede ministerial indique quem autoriza o tratamento dos dados e quem tem orçamento para contratar a onda seguinte. É possível que sejam pessoas diferentes.

| Participante | Por que incluí-lo |
|---|---|
| Sede Setorial, contada uma vez | Opera como igreja local e recebe trabalho das demais. Permite testar ambos os papéis. |
| Igreja com secretaria disponível semanalmente | Forma a primeira dupla com a sede. A equipe consegue comunicar e corrigir um problema na mesma semana. |
| Igreja pequena, atendida por voluntários | Mostra se o treinamento cabe na rotina de quem abre a secretaria só em alguns dias. |
| Igreja com maior volume de grupos ou escalas | Testa substituições, avisos a públicos diferentes e o trabalho do líder no celular. |
| Igreja com conectividade ou familiaridade digital mais limitada | Revela quanto apoio presencial e qual alternativa de atendimento serão necessários. |

Convidar um responsável e um substituto por igreja, um líder por grupo participante e os membros de um ou dois grupos por unidade. O primeiro convite aos membros tem uma finalidade concreta, como confirmar a escala do próximo domingo. Definir com a secretaria uma rotina administrativa que tenha frequência suficiente para medir antes e depois. Uma carta entre igrejas é candidata se o diagnóstico confirmar que o fluxo atual precisa melhorar. [Escopo do piloto no PRD](../02-produto/prd-plataforma-integrada.md) · [Roteiro de descoberta](./plano-de-discovery-operacional.md)

## Os primeiros 90 dias

O dia 1 é a reunião de abertura com patrocinador, setor, cinco unidades identificadas e disponibilidade dos três sócios. O prazo inclui preparação e uso assistido. A data do primeiro uso real depende de integrar o painel e o canal do membro à API e homologar a jornada com a igreja. Os protótipos usam dados fictícios. Uma janela de desenvolvimento maior desloca as datas seguintes e exige rever o caixa antes de prolongar o piloto. [Backoffice](../../projects/admin/README.md) · [App de membros](../../projects/mobile/README.md)

| Quando | Igrejas em uso real | Trabalho e entrega da etapa |
|---|---:|---|
| Semanas 1–2 | 0 | Observar a secretaria e um culto ou ensaio. Cronometrar casos da rotina atual, registrar pendências e definir qual sistema prevalece para cada dado. Confirmar participantes, calendário e critério de aceite com o setor. Levantar como WhatsApp, transmissões, materiais, contribuições e conexão instável são usados hoje, sem capturar dados sensíveis. |
| Semanas 3–5 | 0 | Integrar e ensaiar com dados fictícios o ciclo publicar escala → confirmar no celular → consultar pendências no painel e a rotina administrativa escolhida, incluindo correção. Treinar os responsáveis da primeira dupla. TI e secretaria assinam a liberação para uso real após os testes descritos abaixo. Em paralelo, preparar experimentos controlados de aviso transacional, transmissão incorporada, retomada com conexão instável e conteúdo licenciado. |
| Semanas 6–7 | 2 | Ativar sede e primeira igreja em dia útil, antes de uma semana típica. Acompanhar a primeira tarefa e o primeiro domingo. Rever dúvidas, corrigir acessos e conferir os registros com a secretaria de destino. |
| Semanas 8–11 | 5 | Incorporar as três restantes. O responsável local conduz o treinamento com um sócio observando. Medir quatro semanas de uso, tempo da rotina, minutos de suporte e capacidade de resolver dúvidas no setor. Observar também entrega/utilidade do aviso transacional, acesso à transmissão/conteúdo, falhas de conexão e reações aos experimentos controlados. |
| Semana 12 até o dia 90 | 5 | Apresentar resultados por igreja, horas e custos aos responsáveis. A tesouraria identifica o pagador e aprova o próximo lote ou registra a condição para nova avaliação. Entregar à igreja o relatório e o procedimento de continuidade mesmo se o piloto terminar aqui. |

### Como colocar cada igreja em uso

1. **Na semana anterior**, combinar com a secretaria o que entra no lote, a fonte oficial e quem pode consultar e alterar cada registro. Em homologação, usar uma cópia sintética para testar origem/destino, isolamento entre unidades, revogação de acesso, exportação e restauração de backup. A secretaria confere contagens e homônimos. Antes de qualquer dado real, exigir autorização da instituição, ambiente operacional separado e login individual com os perfis homologados.
2. **Na ativação**, importar só o conjunto autorizado e registrar o identificador do lote, totais de origem, registros aceitos e pendências. A secretaria resolve divergências antes de liberar convites. Fazer uma sessão prática de 45–60 minutos com titular e substituto. Cada um executa sua tarefa, incluindo uma correção. O líder publica a primeira escala ou agenda e convida o grupo a responder.
3. **Na primeira semana**, a igreja mantém um canal conhecido para quem precisar de ajuda. O setor recebe dúvidas dos membros e encaminha ao Koinonia falhas de produto, acesso ou dados. Um sócio acompanha o primeiro evento na janela previamente combinada. Rever chamados no dia útil seguinte e após sete dias. Registrar atendimento recorrente separado das horas de ativação.
4. **Se houver falha de acesso, perda de registro ou divergência relevante**, suspender novas ativações. A equipe técnica bloqueia o fluxo afetado, preserva a trilha e o lote de importação. A secretaria retoma a rotina no sistema de referência combinado, registra pendências em uma lista controlada e confere o que ocorreu desde a última conciliação. Retomar após correção testada e aceite da secretaria e da TI. Escolher a fonte de escrita de cada rotina evita lançar a mesma decisão duas vezes.

### O que autoriza a expansão

Os números abaixo são **metas propostas**, a calibrar após observar a linha de base nas semanas 1–2. Registrar o número de casos e o período da medição junto ao percentual. A secretaria setorial apresenta os resultados, o sócio responsável pela operação apresenta custos e o patrocinador decide se contrata.

| Evidência | Critério proposto ao dia 90 |
|---|---|
| Uso recorrente | Pelo menos quatro das cinco igrejas concluem a rotina semanal combinada em cada uma das quatro semanas finais de medição. Identificar a barreira enfrentada pela quinta e quem vai resolvê-la. |
| Ganho para a secretaria e para o membro | Buscar redução de 20% no tempo mediano de trabalho da secretaria na mesma rotina e medir quantos convidados conseguem confirmar a escala pelo celular. Mostrar casos comparáveis antes e depois, inclusive reaberturas. Se a amostra for insuficiente, acompanhar mais um ciclo. |
| Dados e continuidade | Todas as linhas importadas conciliadas como aceitas ou pendentes, responsáveis treinados, restauração ensaiada e nenhum incidente crítico aberto de acesso indevido ou perda de dados. |
| Custo e suporte | Medir horas de implantação por nova igreja e minutos de suporte recorrente por unidade. Comparar com as hipóteses de duas horas por ativação e 15 minutos mensais por igreja estabilizada. Se o custo recorrente for maior, recalcular preço, atendimento setorial ou ritmo da onda antes de contratar. |
| Compra efetiva | Pagador, lista de unidades, valor mínimo, regra de aceite, data da primeira fatura, caixa disponível e responsáveis pelo suporte registrados. A tesouraria e os sócios aprovam o mesmo cronograma. |
| Capacidades adjacentes | Cada experimento da trilha mínima termina com decisão registrada — continuar, integrar, adiar ou descartar —, custo recorrente estimado, risco e responsável. Nenhum experimento bloqueia a expansão se o núcleo estiver homologado; nenhum vira produto completo por ter sido demonstrado. |

Se um problema for localizado, repetir a rotina na igreja afetada por duas semanas e voltar à decisão. Se a jornada integrada ou a segurança dos dados ainda impedir uso real, manter a validação em homologação e replanejar o prazo. Encerrar o piloto ao dia 90 se o patrocinador não assumir a extensão e o custo adicional.

## Expansão em ondas

As quantidades são **igrejas acumuladas em uso**, contando a Sede Setorial uma única vez. As janelas contam desde o início do piloto. A previsão depende de contrato, capacidade do setor para treinar novos responsáveis e caixa aprovado a cada onda.

| Janela | Total proposto | Como conduzir a onda |
|---|---:|---|
| Mês 4 | 15 | Ampliar no setor inicial em duas turmas de cinco novas igrejas. O multiplicador do setor conduz a segunda turma e os sócios medem a autonomia adquirida. |
| Meses 5–6 | 30 e depois 50 | Abrir um segundo setor com sede e duas igrejas, testar diferenças de permissões e rotinas e completar o lote com unidades aprovadas dos dois setores. Se a primeira jurisdição for pequena, antecipar essa entrada para atingir 15. |
| Meses 7–9 | 100–150 | Abrir um setor por vez até que seu multiplicador consiga ativar uma turma. Confrontar faturado, recebido, chamados e uso real por setor antes de repetir. |
| Meses 10–12 | 250 | Padronizar importação e formação de substitutos. Rever o contrato pela margem e pelo custo observado de implantar as próximas 250. |
| Meses 13–18 | 500 | Financiar os lotes antes de contratar suporte adicional. Testar um campo com administração própria em grupo pequeno, caso seu responsável aprove dados, regras e orçamento. |
| Meses 19–24 | 1.000 | Distribuir a formação entre setores e provar capacidade de atendimento nos domingos, nos fechamentos e nas ausências dos responsáveis locais. |
| Meses 25–36 | Até 2.000 | Com volume contratado e retenção comprovada, ampliar por lotes mensais. Reavaliar capacidade de infraestrutura, suporte e financiamento a cada 250 igrejas. |

**O que os três sócios conseguem sustentar.** Uma divisão inicial possível é um sócio cuidar de produto, integração e continuidade, outro de dados, treinamento e suporte, e o terceiro do patrocinador, orçamento e contratos. Os nomes e as horas de cada um precisam ser pactuados antes do dia 1. Na igreja, a secretaria setorial assume a primeira linha de atendimento e cada igreja mantém titular e substituto. Fazer uma reunião operacional curta por semana com o setor e uma revisão mensal de uso, gastos e implantação com a tesouraria.

Para passar de 1.000 a 2.000 igrejas em doze meses, a rede precisa ativar em média **84 novas por mês**. Com duas horas por ativação, são cerca de **168 horas mensais de implantação**. Já na chegada a 2.000, o suporte a 15 minutos por unidade soma **500 horas/mês**. Reservar pessoas diferentes ou horas explícitas para os dois trabalhos antes de comprometer a data com a sede. Se os setores não formarem multiplicadores, adotar o ritmo medido nas últimas turmas.

**Quando começa a cobrança.** As cinco igrejas iniciais participam do piloto de 90 dias. No mês 4, as unidades que continuam contam uma vez no primeiro lote comercial. Um mínimo contratual de 50 igrejas a R$ 100 produziria R$ 5 mil/mês a partir do aceite nas condições acordadas. Se a sede pagar conforme as ativações e houver 15, 30 e 50 unidades faturadas por meses completos, a receita bruta dos meses 4–6 soma **R$ 9.500**, ante R$ 15 mil no orçamento que assume 50 desde o mês 4. A diferença bruta de **R$ 5.500** pede revisão de caixa, impostos e custos de cada mês. Se o piloto atrasar ou houver cobrança proporcional, a entrada será menor. A tesouraria precisa escolher a regra antes de os sócios assumirem despesas de expansão. Com pró-labore de R$ 10 mil por sócio e o restante da equipe orçada, até a base de 500 igrejas ainda consome R$ 9.220 mensais antes das novas ativações. Financiar esse intervalo ou ajustar a remuneração e o ritmo é parte da decisão de crescer. [Modelo de negócio e capital de giro](../02-produto/modelo-de-negocio.md)

**Quando incluir outras funções.** A trilha mínima controlada já produz evidência durante o piloto, mas não equivale a inclusão de módulo. Primeiro, repetir o mesmo núcleo em um segundo setor e demonstrar que a implantação funciona sem a condução diária dos sócios. Depois, escolher um módulo adicional pela demanda medida e pelas decisões D-0024 a D-0029. Por exemplo, a tesouraria pode testar um fechamento em paralelo numa única unidade, conciliar com o resultado oficial e decidir sobre adoção separadamente; pagamentos só saem de sandbox após homologação da tesouraria e do contador. O calendário de expansão acima pressupõe replicar o núcleo validado. Cada novo módulo recebe objetivo, responsável e aceite próprios. [Escopo e ondas do produto](../02-produto/prd-plataforma-integrada.md)
