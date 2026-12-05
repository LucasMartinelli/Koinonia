# SPEC-F02 — Papéis, criação de contas e primeiro acesso

> **Camada:** especificação funcional<br>
> **Status:** rascunho<br>
> **Módulo/funcionalidades:** M01 — F02; complementa F03<br>
> **Responsável:** a definir<br>
> **Última atualização:** 2026-12-05<br>
> **Origem:** [Concepção funcional consolidada](../../02-produto/concepcao-funcional-consolidada.md), [auditoria de estrutura, lideranças e papéis](../../05-implantacao/auditoria-backend-estrutura-liderancas-2026-12-03.md), decisões pendentes D-0007, D-0017, D-0018 e D-0020

## 1. Objetivo da fatia

Permitir que a secretaria cadastre pessoas e habilite seu acesso ao aplicativo sem depender de convites por WhatsApp ou e-mail, usando o CPF como ponto de partida para localizar ou iniciar o cadastro. O mecanismo precisa respeitar a hierarquia administrativa: cada operador só habilita pessoas e concede papéis dentro do escopo que lhe foi delegado.

CPF é tratado como identificador cadastral, nunca como senha. A conta só passa a existir efetivamente como acesso depois de uma ativação com código temporário, conferida pela secretaria ou por autoridade delegada.

## 2. Usuários e permissões

| Papel de software | Pode ver | Pode fazer | Escopo/limite |
|---|---|---|---|
| `SECRETARIA` em Igreja | Dados necessários das pessoas da própria Igreja | Cadastrar pessoa/vínculo, pré-habilitar membro, emitir código de ativação, conceder e revogar `LIDER` | Somente a unidade da concessão. Não concede `SECRETARIA`, `DIRIGENTE`, `TESOUREIRO`, `ADMINISTRACAO` ou `SUPORTE` |
| `DIRIGENTE` em Igreja | Resumo e dados autorizados da própria Igreja | O mesmo que `SECRETARIA`; também concede e revoga `SECRETARIA` local | Somente a unidade da concessão; concessão de secretaria exige MFA recente |
| `SECRETARIA` em Sede Setorial | Dados necessários da Sede Setorial e das Igrejas subordinadas, conforme a operação | Cadastrar e pré-habilitar pessoas; conceder e revogar `LIDER` e `SECRETARIA` local | Unidade da concessão e subordinadas vigentes; não pode criar outra secretaria com abrangência setorial |
| `SECRETARIA` ou `ADMINISTRACAO` na Sede do Ministério | Visão administrativa autorizada no conjunto do ministério | Gerenciar contas, concessões e revisões em qualquer unidade | Conforme concessão explícita; `ADMINISTRACAO` não implica autoridade pastoral nem acesso irrestrito a dados sensíveis |
| `LIDER` | Próprios dados, grupos e participantes autorizados | Usar as capacidades delegadas de liderança | Não cadastra pessoas nem concede acessos |
| Membro | Próprios dados e serviços de autoatendimento | Ativar a própria conta e usar o aplicativo | Não gerencia outras pessoas |

Incluir explicitamente quem **não** pode acessar:

- operador de uma Igreja não pode cadastrar ou habilitar pessoas em outra Igreja por curiosidade, proximidade ou cooperação em evento;
- secretaria local não pode conceder acesso a outra secretaria;
- secretaria de uma Sede Setorial não pode atuar em outro setor;
- nenhum papel concede acesso automático a aconselhamento pastoral, motivos restritos, contribuições individuais ou dados de crianças além do necessário;
- suporte operacional não herda permissões institucionais e só atua por concessão individual, temporária e auditável.

## 3. Escopo

### Dentro do escopo

- cadastro inicial de pessoa pelo ponto de partida do CPF;
- conciliação com cadastro já existente, sem duplicar pessoas;
- criação de uma intenção de acesso/conta pendente de ativação;
- emissão, uso, expiração e reemissão de código presencial de ativação;
- vínculo entre conta ativada e pessoa cadastrada;
- concessão, vigência e revogação dos papéis iniciais `LIDER` e `SECRETARIA`;
- regras de abrangência por unidade e por subordinadas;
- provisionamento controlado da primeira administração da instância;
- exigência diferenciada de MFA para papéis privilegiados e ações sensíveis;
- auditoria funcional dos eventos críticos.

### Fora do escopo

- cadastro completo de membros, famílias e responsáveis legais — pertence à futura SPEC-F03;
- transferência de vínculo entre Igrejas — pertence à futura spec de F07/F08;
- modelo de funções eclesiásticas e nomeações — dependência de F30;
- matriz completa de acesso a todos os módulos e dados sensíveis — depende de D-0007;
- recuperação self-service avançada de conta (a recuperação operada pela secretaria e o ciclo de vida suspenso/encerrado já são suportados — ver spec técnica de identidade);
- implementação do provedor de autenticação, passkeys, senhas ou tokens — objeto da spec técnica de identidade;
- envio automático de convites por WhatsApp ou e-mail.

### Núcleo x adaptação ministerial

- **Núcleo reutilizável:** separação entre pessoa, conta, vínculo e concessão; conta pendente de ativação; código de uso único; escopo por unidade; abrangência em subordinadas; auditoria; MFA para ações privilegiadas.
- **Configuração da instância AD Belém:** vocabulário dos papéis, tipos de unidade, hierarquia entre Igreja, Sede Setorial e Sede do Ministério, política de validade do código e necessidade de MFA por capacidade.
- **Pode variar em outro ministério:** quantidade de níveis hierárquicos, autoridade competente para conceder papéis, exigência ou não de CPF/documento nacional, validade do código e canais excepcionais de verificação.
- **Regra propositalmente restrita no piloto:** o canal canônico de ativação é presencial. SMS pode existir apenas como contingência controlada, desligada por padrão. Se essa restrição precisar ser ampliada, deve haver decisão explícita de produto e privacidade.

## 4. Conceitos e dados

| Conceito/dado | Descrição | Sensível? | Fonte oficial |
|---|---|---:|---|
| Pessoa | Identidade cadastral única, independentemente de login | Sim | Cadastro da secretaria/importação homologada |
| CPF | Identificador usado para localizar, conciliar e iniciar ativação | Sim | Informado pelo titular ou importado de fonte homologada |
| Conta de acesso | Identidade de autenticação vinculada a no máximo uma pessoa | Sim | Criada pelo sistema na pré-habilitação e ativada pelo titular |
| Conta pendente | Representação interna de acesso ainda não ativado; não permite login | Sim | Sistema |
| Vínculo eclesiástico | Relação da pessoa com uma unidade, categoria, situação e vigência | Sim | Secretaria da unidade competente |
| Concessão | Papel de software + unidade + abrangência + departamento opcional + vigência | Sim | Autoridade administrativa competente |
| Abrangência | Define se a concessão vale somente para a unidade ou também para subordinadas vigentes | Não | Sistema/configuração ministerial |
| Código de ativação | Segredo temporário e de uso único para provar ativação assistida | Muito | Gerado pelo sistema |
| MFA | Evidência adicional de autenticação exigida para papéis/ações privilegiadas | Sim | Provedor de identidade/sessão |
| Pessoa com múltiplos papéis | Mesma pessoa pode acumular concessões em unidades ou departamentos diferentes | Não | Composição das concessões vigentes |

## 5. Fluxo principal

### 5.1 Pré-habilitação pela secretaria

1. O operador seleciona uma unidade dentro do seu escopo.
2. O operador informa o CPF da pessoa.
3. O sistema normaliza e valida o CPF.
4. Se houver cadastro conciliável na organização, o sistema usa a pessoa existente como referência interna, sem criar duplicidade. Dados cadastrais só são apresentados quando o operador tem escopo sobre o vínculo; fora do escopo, o sistema orienta o processo autorizado sem expor a ficha.
5. Se não houver cadastro, o operador completa os dados mínimos exigidos pelo cadastro de pessoas, inicialmente nome, categoria de vínculo, unidade e início de vigência. Telefone e demais dados permanecem opcionais conforme SPEC-F03.
6. O sistema cria ou atualiza o vínculo da pessoa com a unidade selecionada.
7. O sistema cria uma conta em estado **pendente de ativação**, sem permitir login.
8. Quando a pessoa estiver presente ou tiver identidade conferida conforme procedimento local, o operador confirma essa verificação e solicita o código de ativação.
9. O sistema exibe o código uma única vez, em formato digitável e, quando útil, QR equivalente. Não há envio automático por WhatsApp ou e-mail.
10. O operador entrega o código ao titular e orienta o primeiro acesso no aplicativo.

Resultado esperado: pessoa cadastrada sem duplicidade, conta pendente vinculada a ela e nenhum acesso liberado antes da ativação.

### 5.2 Ativação pelo titular

1. O titular abre o aplicativo e escolhe a opção de primeiro acesso.
2. O titular informa CPF e código de ativação na mesma etapa.
3. O sistema valida o par sem informar separadamente se o erro foi de CPF ou código.
4. Se o par for válido, o sistema confirma que o código pertence à conta pendente, está dentro da validade e ainda não foi usado.
5. O titular conclui a criação do acesso no aparelho conforme o método homologado na spec técnica de identidade. A experiência padrão deve preservar sessão segura no aparelho pessoal e usar o desbloqueio local disponível; exigir uma credencial memorizada em todo acesso é exceção a justificar.
6. O sistema vincula a identidade autenticada à conta interna, marca a conta como **ativa** e invalida o código imediatamente.
7. O vínculo ativo passa a orientar o autoatendimento de membro; concessões de liderança já preparadas passam a valer conforme vigência, abrangência e exigências adicionais de segurança.
8. Se houver papel privilegiado, o titular precisa concluir o MFA exigido antes de usar capacidades privilegiadas.

Restrição técnica obrigatória quando o provedor for Firebase Authentication/Identity Platform: o *custom token* serve apenas como ponte do primeiro acesso. Ele não deve ser tratado como credencial final de uma conta privilegiada porque o fluxo de MFA nativo do Firebase não é acionado para login por *custom auth*. Para exercer papel privilegiado, o titular precisa vincular um provedor Firebase compatível com MFA — por exemplo e-mail/senha com e-mail verificado ou outro provedor homologado — e concluir o segundo fator. A sessão básica de membro pode continuar orientada à persistência segura no aparelho, mas isso não libera capacidade privilegiada sem evidência de MFA no ID token.

Resultado esperado: a conta passa a pertencer ao titular correto, sem intervenção de senha temporária conhecida pela secretaria; papéis privilegiados dependem de credencial contínua compatível com MFA.

### 5.3 Concessão de papel operacional

1. O operador escolhe uma pessoa dentro do escopo.
2. O operador escolhe papel, unidade, abrangência quando aplicável, departamento quando exigido e vigência.
3. O sistema apresenta um resumo objetivo das capacidades que serão liberadas e das restrições.
4. O operador confirma a concessão ou revogação com MFA recente, mesmo quando o papel concedido for `LIDER`; ações de gestão de acesso são sempre privilegiadas.
5. O sistema registra a concessão e o evento de auditoria.
6. A concessão não altera cargo eclesiástico, categoria de vínculo ou participação em grupo.

Resultado esperado: acesso de software concedido de forma explícita, temporal e auditável, sem confundir função eclesiástica com permissão.

### 5.4 Primeira administração da instância

Não existe cadastro público nem autoatribuição de papéis privilegiados. A primeira conta administrativa é criada em procedimento controlado de implantação, com autorização institucional registrada, MFA obrigatório e revisão posterior. Essa conta inicial habilita a administração da Sede do Ministério; a partir daí, a criação de contas segue a hierarquia desta spec. O procedimento técnico de bootstrap não concede autoridade pastoral nem dispensa a matriz de acesso.

## 6. Fluxos alternativos e exceções

| Cenário | Comportamento esperado |
|---|---|
| CPF inválido | Impedir avanço e orientar correção, sem revelar existência de cadastro |
| CPF já cadastrado na mesma unidade | Reutilizar a pessoa existente; não criar duplicidade; permitir apenas completar dados ou gerar/reemitir código conforme estado da conta |
| CPF cadastrado em outra unidade | Não copiar nem expor ficha. Orientar o fluxo de transferência ou revisão autorizada, mostrando apenas o mínimo necessário |
| CPF de pessoa sem vínculo ativo | Permitir regularização conforme permissão e categoria homologada, preservando histórico |
| Homônimos | Nunca fundir por nome. CPF e demais identificadores homologados orientam a conciliação; divergência exige revisão manual |
| Pessoa sem CPF | Pode existir no cadastro eclesiástico, mas não pode concluir a ativação por este fluxo até que um identificador homologado seja registrado |
| Código expirado | Exigir reemissão por operador autorizado; código anterior permanece inválido |
| Código digitado errado repetidas vezes | Bloquear temporariamente a tentativa e, após limite configurado, invalidar o código |
| Reemissão de código | Invalida todos os códigos anteriores da mesma conta pendente e exige nova confirmação de identidade pelo operador |
| Conta já ativada | Não gerar nova conta. Orientar entrada ou recuperação de acesso; reemissão de acesso é fluxo separado |
| Papel concedido antes da ativação | Fica associado à conta pendente ou à pessoa conforme implementação técnica, mas não libera ação até a conta estar ativa e os requisitos de MFA cumpridos |
| Concessão revogada antes da ativação | A conta pode até ser ativada para autoatendimento, mas não recebe capacidades revogadas |
| Vínculo encerrado ou transferido | Não apagar histórico nem excluir a pessoa. O autoatendimento passa a refletir o vínculo vigente; concessões operacionais não migram automaticamente e devem ser revogadas ou revisadas conforme a matriz de acesso |
| Unidade mudou de setor durante o processo | Vale a hierarquia vigente no momento de cada operação; reorganização não reescreve concessões históricas nem cria acesso retroativo automático |
| Operador perdeu a própria concessão | Não pode concluir novas concessões, emissões ou reemissões, mesmo que a tela ainda esteja aberta; o servidor revalida no momento da ação |
| Internet indisponível | A validação e ativação exigem conexão. O operador pode preparar dados localmente apenas se a estratégia offline futura permitir; nenhum código é validado offline |
| Operação cancelada | Não pode deixar conta parcialmente ativa. Ou a ativação conclui por completo, ou permanece pendente |

## 7. Estados da interface

- **Busca inicial por CPF:** orientar que o CPF serve para localizar/iniciar o cadastro, não como senha.
- **Cadastro encontrado:** indicar situação sem expor dados desnecessários fora do escopo.
- **Cadastro novo:** pedir somente os dados mínimos da etapa, com possibilidade de completar depois.
- **Conta pendente:** mostrar que ainda não há acesso ativo e qual é o próximo passo.
- **Código gerado:** exibir código com validade e orientação de entrega presencial; não exibir novamente depois de fechada a tela.
- **Código indisponível/expirado:** permitir reemissão apenas a quem tem permissão.
- **Ativação em andamento:** não expor nome completo ou dados cadastrais antes da validação do par CPF+código.
- **Ativação concluída:** confirmar ao titular e indicar o que ele pode fazer.
- **Permissão insuficiente:** mensagem neutra, sem sugerir dados de outras unidades.
- **MFA pendente:** bloquear apenas capacidades privilegiadas, não necessariamente o autoatendimento básico.
- **Erro/indisponibilidade:** preservar dados digitados quando seguro e orientar nova tentativa.

## 8. Regras de validação

| Campo/ação | Regra | Mensagem/comportamento |
|---|---|---|
| CPF | Obrigatório para este fluxo de ativação; validar formato e dígitos verificadores | Mensagem de correção sem confirmar existência cadastral |
| CPF na organização | No máximo uma pessoa por CPF na organização, independentemente da situação do vínculo | Divergência vai para revisão manual; nunca fundir automaticamente |
| Nome | Obrigatório apenas quando o CPF iniciar um cadastro novo | Não exigir nome completo igual a documento no primeiro momento, salvo regra da secretaria |
| Categoria de vínculo | Deve pertencer à configuração ministerial vigente | Não aceitar texto livre |
| Unidade | Deve existir, estar ativa e pertencer ao escopo do operador | Recusar operação com erro neutro de permissão |
| Abrangência | `SOMENTE_UNIDADE` é o padrão; `UNIDADE_E_SUBORDINADAS` só pode ser concedida por autoridade competente | Nunca inferir abrangência ampla apenas pelo tipo da unidade |
| Vigência | Início obrigatório; fim obrigatório para concessões temporárias e recomendado para concessões privilegiadas | Não permitir fim anterior ao início |
| Código de ativação | Aleatório, de uso único, com validade configurável; referência inicial de 72 horas; máximo inicial de 5 tentativas | Expirado, consumido ou bloqueado não pode ser reutilizado |
| Tentativas de ativação | Limitar por código, CPF, dispositivo e origem de rede, com resposta neutra e progressiva | Não permitir enumeração de cadastros nem força bruta contra códigos |
| Reemissão | Exige operador autorizado, confirmação de identidade do titular e MFA recente do operador | Códigos anteriores são invalidados |
| Gestão de acessos | Emitir/reemitir código, conceder, renovar ou revogar qualquer papel exige MFA recente do operador | Falha ou ausência de MFA bloqueia a operação no servidor |
| Concessão de `LIDER` | Exige unidade; departamento obrigatório quando a liderança for de departamento/grupo | Não herda automaticamente acesso a toda a Igreja |
| Concessão de `SECRETARIA` | Só por `DIRIGENTE` local, secretaria com abrangência setorial ou administração da Sede do Ministério, conforme matriz desta spec | Exige MFA recente do concedente |
| Papel privilegiado | `SECRETARIA`, `DIRIGENTE`, `TESOUREIRO`, `ADMINISTRACAO` e `SUPORTE` exigem MFA antes do uso privilegiado | Bloquear ação privilegiada até conclusão do MFA |
| Ação sensível de `LIDER` | Visualização de contatos ou alterações que afetem participantes podem exigir MFA conforme matriz de capacidades | Não exigir MFA para simples confirmação de própria escala |

## 9. Hierarquia e delegação

A concessão precisa ser avaliada em três dimensões:

1. **papel**: o que a conta pode fazer;
2. **unidade**: onde pode fazer;
3. **abrangência**: se alcança somente a unidade ou também subordinadas vigentes.

Matriz inicial de delegação:

| Operação | Secretaria local | Dirigente local | Secretaria com abrangência setorial | Sede do Ministério |
|---|---:|---:|---:|---:|
| Cadastrar pessoa/vínculo | própria Igreja | própria Igreja | Sede Setorial e Igrejas subordinadas | ministério |
| Pré-habilitar membro | própria Igreja | própria Igreja | Sede Setorial e Igrejas subordinadas | ministério |
| Emitir/reemitir código | própria Igreja | própria Igreja | Sede Setorial e Igrejas subordinadas | ministério |
| Conceder/revogar `LIDER` | própria Igreja | própria Igreja | Sede Setorial e Igrejas subordinadas | ministério |
| Conceder/revogar `SECRETARIA` local | não | sim, na própria Igreja | sim, nas unidades do seu escopo | sim |
| Conceder `SECRETARIA` com abrangência setorial | não | não | não | sim |
| Conceder `DIRIGENTE` ou `TESOUREIRO` | não | não no recorte inicial | não no recorte inicial | sim, após homologação da matriz |
| Conceder `ADMINISTRACAO` ou `SUPORTE` | não | não | não | somente administração autorizada, individual e temporária no caso de suporte |

Regras adicionais:

- “secretaria local”, “secretaria setorial” e “secretaria principal” não devem nascer como papéis de software separados; são a mesma capacidade `SECRETARIA` com unidade e abrangência diferentes;
- concessão em unidade superior **não significa automaticamente** leitura completa de fichas das subordinadas; a matriz de dados sensíveis define o mínimo por operação;
- para criação de contas, a abrangência em subordinadas é válida porque a operação de secretaria precisa escalar sem criar uma concessão manual por Igreja;
- cada ação deve revalidar papel, unidade, abrangência, vigência e MFA no servidor;
- relatórios agregados não são justificativa para abrir fichas individuais.

## 10. Notificações, auditoria e privacidade

- **Notificações geradas:** nenhuma notificação automática é obrigatória para o primeiro acesso. Pode haver aviso interno na caixa do titular depois da ativação. SMS é contingência operacional desligada por padrão, sujeita a decisão de canal, custo e privacidade.
- **Eventos auditados:** cadastro conciliado, pessoa criada, conta pré-habilitada, código emitido, código reemitido, ativação concluída, ativação bloqueada por tentativas, concessão criada, concessão revogada, concessão expirada, MFA exigido, operação negada.
- **Dados proibidos em logs/notificações:** CPF completo, código de ativação, segredos de MFA, tokens, conteúdo de documentos, motivos pastorais e dados de crianças.
- **Privacidade:** CPF deve ser mascarado na interface sempre que a visualização completa não for indispensável; logs e auditoria usam referências internas. O armazenamento e a indexação segura do CPF são requisito da spec técnica.
- **Retenção/eliminação:** códigos consumidos ou expirados não precisam permanecer em formato utilizável; preservar apenas metadados de auditoria. Tentativas de ativação devem ter retenção limitada e finalidade de segurança.

## 11. Métricas

| Métrica | Como medir | Por quê |
|---|---|---|
| Pré-habilitações por unidade | Contagem por período e operador, sem expor CPF | Avaliar adoção e distribuição do trabalho |
| Taxa de ativação | Contas ativadas / contas pré-habilitadas | Medir se o fluxo presencial é compreendido |
| Tempo até ativação | Intervalo entre emissão do código e ativação | Detectar códigos esquecidos ou dificuldade de uso |
| Reemissões por conta | Quantidade de reemissões antes da ativação | Medir problemas operacionais e risco de uso indevido |
| Bloqueios por tentativas | Códigos bloqueados / tentativas inválidas | Avaliar erro de digitação versus ataque de enumeração |
| Concessões por papel e escopo | Quantidade de concessões ativas por papel/unidade | Revisão de privilégio e cobertura |
| Concessões sem revisão | Concessões privilegiadas além do prazo de revisão | Governança de acesso |
| Contas privilegiadas sem MFA | Total e percentual | Deve tender a zero antes do uso privilegiado |

## 12. Critérios de aceite

- [ ] Dado que uma secretaria local tem escopo apenas na Igreja X, quando tenta pré-habilitar membro na Igreja Y, então a operação é negada no servidor e auditada sem expor dados pessoais.
- [ ] Dado que uma secretaria local atua na Igreja X, quando cadastra um membro dessa Igreja, então o sistema cria ou concilia a pessoa sem duplicidade e mantém a conta pendente até a ativação.
- [ ] Dado que uma secretaria com abrangência setorial atua na Sede Setorial, quando cadastra pessoa em uma Igreja subordinada vigente, então a operação é permitida; ao tentar em outro setor, é negada.
- [ ] Dado que um dirigente local possui MFA válido, quando concede `SECRETARIA` na própria Igreja, então a concessão é registrada com vigência e auditoria.
- [ ] Dado que uma secretaria local não é dirigente, quando tenta conceder `SECRETARIA`, então o sistema nega mesmo que ela possa cadastrar membros e líderes.
- [ ] Dado que uma conta está pendente, quando o titular informa CPF e código válidos, então a ativação é concluída e o código não pode ser reutilizado.
- [ ] Dado que um código expirou ou foi reemitido, quando alguém tenta usá-lo, então a ativação falha com mensagem neutra.
- [ ] Dado que há tentativas inválidas repetidas, quando o limite é atingido, então o código é bloqueado e somente operador autorizado pode reemitir.
- [ ] Dado que um operador sem MFA recente tenta emitir, reemitir código ou conceder acesso, quando confirma a operação, então o servidor exige segundo fator antes de concluir.
- [ ] Dado que uma conta possui concessão privilegiada, quando o titular ainda não concluiu MFA, então não consegue executar ações privilegiadas.
- [ ] Dado que um líder exerce apenas ações básicas de confirmação, quando não envolve dados sensíveis de participantes, então o MFA não é exigido além do definido na matriz de capacidades.
- [ ] Dado que um operador gera código de ativação, quando o evento é auditado, então o registro contém ator, unidade, referência e resultado, mas não CPF completo nem o código.
- [ ] Dado que uma pessoa não tem CPF, quando a secretaria tenta pré-habilitar sua conta por este fluxo, então o sistema orienta completar o identificador homologado antes da ativação, sem impedir o cadastro eclesiástico básico.
- [ ] Dado que o CPF pertence a pessoa vinculada a outra unidade, quando operador sem escopo nessa unidade faz a busca, então o sistema não copia dados nem cria segunda pessoa; orienta o processo autorizado.
- [ ] Dado que a estrutura foi reorganizada, quando uma concessão é avaliada, então o sistema usa a hierarquia vigente na data da operação e não cria acesso retroativo implícito.
- [ ] Dado que ainda não existe administração da instância, quando alguém tenta se autocadastrar como administrador pela interface, então não há caminho público; a primeira conta só pode nascer pelo procedimento controlado de implantação.

## 13. Dependências

- Spec futura de F01 para estrutura institucional, validação de ciclos e representação de Igreja, Sede Setorial e Sede do Ministério.
- Spec futura de F03 para dados mínimos, deduplicação, famílias e responsáveis legais.
- Spec futura de F07/F08 para transferência de vínculo.
- F30 para funções eclesiásticas e autoridade competente das nomeações.
- D-0007 para matriz final de acesso a dados sensíveis.
- D-0017 para modelagem definitiva de Sede Setorial.
- D-0018 para formalização do escopo hierárquico de concessões.
- D-0020 para significado executável de departamento/ação nas concessões.
- D-0024 para qualquer contingência por SMS ou outro canal.
- Spec técnica de identidade e permissões para provedor, sessão, MFA, proteção do CPF, rate limiting e representação da conta pendente.

## 14. Perguntas abertas

| Pergunta | Quem responde | Bloqueia implementação? |
|---|---|---:|
| Como implementar a autenticação contínua orientada a sessão no aparelho com desbloqueio local, respeitando a restrição do Firebase de que custom token é só ponte e não participa do fluxo nativo de MFA: vincular e-mail/senha verificado, provedor social, passkey mediada ou combinação? | Produto, engenharia e segurança | Sim |
| SMS será permitido como contingência no piloto ou ficará fora até decisão de canais e custo? | Produto, secretaria, privacidade e engenharia | Não para o fluxo presencial |
| Quais ações de `LIDER` exigem MFA: editar escala, ver contatos, publicar avisos ou apenas ações administrativas? | Secretaria, lideranças e produto | Sim |
| Concessão de `DIRIGENTE` e `TESOUREIRO` depende de F30 ou pode ter fluxo administrativo provisório na Sede do Ministério? | Administração, pastorado e produto | Sim |
| Qual prazo máximo de vigência/revisão para `SECRETARIA`, `DIRIGENTE`, `TESOUREIRO` e `SUPORTE`? | Responsáveis institucionais e privacidade | Sim |
| A emissão do código exige presença física estrita ou aceita verificação assistida por videochamada/pessoa de confiança em exceções? | Secretaria e privacidade | Sim |
| Como tratar membros que compartilham telefone ou aparelho com familiares? | Produto, secretaria e privacidade | Não para o desenho inicial |
| O código impresso terá validade menor que o código digitado ou ambos seguirão a mesma política? | Produto e segurança | Não |
