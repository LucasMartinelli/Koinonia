# SPEC-F09 — Coletivos e vínculos: grupos congregacionais, salas e participação

> **Camada:** especificação funcional
> **Status:** rascunho
> **Módulo/funcionalidades:** M03 — F09 (base também consumida por F10, F11 e M14)
> **Responsável:** a definir
> **Última atualização:** 2026-12-05
> **Origem:** auditoria dos fluxos da Igreja local (`docs/05-implantacao/auditoria-fluxos-igreja-local-2026-12-05.md`), levantamento de domínio com o usuário (grupos congregacionais, EBD)

## 1. Objetivo da fatia

Definir o modelo estrutural de **coletivos** da igreja local — grupos congregacionais, corais, círculos e salas de ensino — e o de **vínculo de pessoa com coletivo**, peça sem a qual escalas, substituições, conflitos de horário, chamadas e comunicação dirigida não se sustentam. Hoje o protótipo tem apenas contagem de participantes: não existe membro de coisa nenhuma. Esta spec é a dependência destravadora de M03, F11 e do recorte de frequência.

## 2. Usuários e permissões

| Papel | Pode ver | Pode fazer | Escopo/limite |
|---|---|---|---|
| Pastor/dirigente local | Todos os coletivos, vínculos e lideranças da igreja | **Instituir e desligar líderes e regentes — ato exclusivamente pastoral**; emitir comunicados dirigidos | Própria igreja |
| Secretaria local | Todos os coletivos e vínculos da igreja | Criar/configurar coletivos; gerir vínculos **de participantes** (incluir/desligar membros e matriculados) — **nunca** instituir liderança ou regência | Própria igreja |
| Líder de grupo | Seu grupo, seus vínculos e sua estrutura | Confirmar escala, substituir, avisar ao grupo; **não** gerencia vínculo de outros grupos | Apenas coletivos que lidera |
| Superintendente de EBD | Todas as salas da EBD local | Ver SPEC-F11 | Departamento de ensino da própria igreja |
| Professor | Sua sala e seus matriculados | Ver SPEC-F11 | Salas em que ensina |
| Tesoureiro local | Nada além de nomes de coletivos, se aplicável a lançamentos | — | Sem acesso a vínculos |
| Membro | Coletivos de que participa | Própria presença/confirmação | App de membros |

Quem **não** acessa: líder de um grupo não vê vínculos de outro grupo (validado na auditoria); tesouraria não tem superfície de vínculos; nível superior não abre composição individual sem justificativa — consolidação é agregada.

## 3. Escopo

### Dentro do escopo (nível Igreja local — que é toda unidade)

> Pelo princípio estrutural da concepção (§2.2): **toda sede é antes uma igreja local** — Sede Setorial e Sede do Ministério também têm seus próprios coletivos. Esta spec vale para qualquer unidade; o que é exclusivo dos níveis superiores (coordenação de departamentos sobre várias igrejas) está fora do escopo abaixo.


- Catálogo de tipos de coletivos e suas variações por igreja.
- Estrutura de liderança de cada coletivo: 1 a 3 líderes e, nos coletivos que cantam, 1 a 3 regentes.
- **Vínculo de participação** em grupo e **vínculo de matrícula** em sala — entidades distintas.
- Elegibilidade por perfil (faixa etária, estado civil, função ministerial) como regra de orientação.
- Composição variável por igreja: ausência de um coletivo não é erro nem pendência.

### Fora do escopo

- Coordenações setoriais/ministeriais de departamentos (nível superior — rodada da Sede Setorial).
- Escalas, substituições e conflitos (F10 — consome este modelo).
- Organização de congressos e eventos de grupo (spec própria, a abrir).
- Caixa de coletivo — decisão pendente D-0033.

### Núcleo x adaptação ministerial

- **Núcleo reutilizável:** coletivo com tipo, liderança plural, vínculos tipados; composição livre por unidade.
- **Configuração AD Belém:** catálogo de tipos (senhoras, homens, jovens, adolescentes, crianças, coral, círculo de oração…); vocabulário de liderança (líder/coordenador/conselheiro); regras de elegibilidade.
- **Pode variar em outro ministério:** todo o catálogo, o vocabulário e as faixas etárias. Nada disso pode estar hard-coded — no piloto, a configuração nasce seedada como AD Belém, mas lida como configuração.

## 4. Conceitos e dados

| Conceito/dado | Descrição | Sensível? | Fonte oficial |
|---|---|---:|---|
| Coletivo | Grupo congregacional, coral, círculo, sala de ensino ou similar, de uma unidade | Não | Cadastro da igreja |
| Tipo de coletivo | Classificação configurável (musical, ensino, oração, social…) | Não | Configuração ministerial |
| Liderança de coletivo | 1 a 3 líderes; também chamados coordenadores ou conselheiros conforme o tipo | Não | Nomeação local |
| Regência | 1 a 3 regentes nos coletivos que cantam; vazio nos demais | Não | Nomeação local |
| Vínculo de participação | Pessoa × grupo, com função (participante, regente) e período | Parcial | Registro local |
| Vínculo de matrícula | Pessoa × sala, com data, situação e histórico próprio — **independente** da participação em grupo | Parcial | Registro local |
| Elegibilidade | Regras de perfil por tipo: jovens (18+, solteiros), adolescentes (13–17), crianças (<13), homens (em geral obreiros casados) | Sim — usa dados pessoais | Configuração ministerial |

Decisões de modelagem centrais:

1. **Sala não é grupo.** As populações se sobrepõem mas são independentes — matricular-se na sala das senhoras não exige participar do grupo de senhoras, nem vice-versa. Modelar como vínculos distintos sobre coletivos distintos; a correspondência de nome ("das senhoras") é coincidência organizacional, não relação estrutural obrigatória. Pode existir vínculo-sombra sugerido ("matricular em lote os participantes do grupo?") como conveniência, nunca como imposição.
2. **Liderança e regência não são vínculos comuns** — são nomeações organizacionais sobre o coletivo, com papel, período e autor de nomeação; a mesma pessoa pode acumular líder e regente (observado nos fixtures: Patrícia em crianças). **Instituir líderes é papel do pastor** (confirmação do usuário, 2026-12-05): a secretaria registra participantes e pode dar suporte cadastral, mas a nomeação/desligamento de líder ou regente — inclusive em formato "o pastor mandou registrar" — pressupõe a decisão pastoral explícita e auditável, não a iniciativa administrativa. Na implementação, isso vira capability separada (`grupos:nomear`, só pastoral) distinta da gestão de vínculos comuns (`grupos:gerenciar`).

   **A instituição segue a cadeia do departamento, não é monopólio do pastor** (complemento do usuário, 2026-12-05): dentro da EBD, é a **superintendência** quem institui e destitui professores e cria/dissolve salas — ver SPEC-F11. Regra geral: cada liderança institui as funções do seu próprio âmbito; o pastor institui as lideranças; a secretaria registra. Na modelagem de capabilities, isso significa escopo de nomeação por departamento/coletivo, não capability única global.
3. **Participante não é contagem.** Toda funcionalidade que hoje usa `participantes: number` deve migrar para contagem derivada do vínculo.

## 5. Fluxo principal — montagem de um coletivo na igreja local

1. Secretaria local (ou pastor) cria o coletivo escolhendo tipo configurado e nome — ex.: "Grupo de jovens".
2. Define a estrutura: nomeia 1–3 líderes e, se o tipo canta, 1–3 regentes, sempre entre pessoas com vínculo ativo na igreja.
3. Inclui participantes/matriculados individualmente ou por ações em lote assistidas (com deduplicação e aviso de inelegibilidade não bloqueante).
4. O coletivo passa a existir para escalas, agenda departamental, avisos dirigidos e relatórios operacionais.

Resultado esperado: coletivo com estrutura real, composição rastreável e pronto para os consumidores (F10, F11, M14).

## 6. Fluxos alternativos e exceções

| Cenário | Comportamento esperado |
|---|---|
| Igreja sem determinado tipo | Normal — não exibir como pendência nem erro de cadastro |
| Pessoa inelegível incluída (ex.: casado em jovens) | Aviso de elegibilidade com decisão registrada; não bloquear — a regra orienta, a igreja decide |
| Pessoa transferida de igreja | Vínculos de coletivos encerram com a transferência; histórico preservado; destino não herda vínculos automaticamente |
| Líder desligado sem substituto | Coletivo permanece operacional com alerta de liderança incompleta (mínimo 1) |
| Mesma pessoa em vários coletivos | Permitido e comum — base para o alerta de conflito de horário de F10 |

## 7. Critérios de aceite

1. É possível representar a Igreja Esperança sem grupo de homens e sem coral sem que a UI trate como lacuna.
2. Um líder de jovens não vê a composição do grupo de senhoras da própria igreja.
3. A sala das senhoras pode conter uma irmã que não participa do grupo de senhoras, e o sistema não "corrige" isso.
4. Substituir um vocal em escala (F10) oferece preferencialmente participantes do mesmo coletivo — não qualquer membro ativo.
5. Transferência de membro encerra seus vínculos de coletivo na origem sem apagar histórico.
6. O vocabulário de liderança exibido (líder/coordenador/conselheiro) segue a configuração do tipo, não texto fixo.

## 8. Dependências e impactos

- **Desbloqueia:** F10 (escalas com candidatos corretos e conflito por pessoa), F11 (matrícula/chamada), M14 (avisos dirigidos a participantes reais), SPEC-F26 (relatórios de composição/frequência).
- **Consome:** SPEC-F03 (pessoas e vínculo com unidade), SPEC-F02 (concessão `LIDER` com âmbito — ver pendência abaixo).
- **Impacto no mock:** substituir `GroupItem.participantes: number` por vínculos; `lideres`/`regentes` viram nomeações tipadas.
- **Pendência de spec cruzada:** o âmbito da concessão `LIDER` (departamento inteiro × coletivo específico) — o superintendente de EBD é o caso concreto: lidera o departamento de ensino, não uma sala. SPEC-F02 precisa incorporar a qualificação de âmbito.
