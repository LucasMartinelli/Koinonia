# SPEC-F22 — Acolhimento e integração de visitantes

> **Camada:** especificação funcional<br>
> **Status:** rascunho<br>
> **Módulo/funcionalidades:** M07 — F22; relaciona-se com F03, F09, F10, F13, F18<br>
> **Responsável:** a definir<br>
> **Última atualização:** 2026-12-05<br>
> **Origem:** [Concepção funcional consolidada](../../02-produto/concepcao-funcional-consolidada.md) (F22), pesquisa de práticas de recepção e consolidação em igrejas (resoluções do 4º Fórum de Evangelismo da CGADB, processo de consolidação da IEADAM, DEIADPA, jornada de visitantes em softwares de igreja), operação real da AD Belém (Departamento/Projeto Acolher) e decisões de desenho tomadas em sessão de ideação em 2026-12-05.

## 1. Objetivo da fatia

Transformar o acolhimento de visitantes de uma prática informal — papel, memória e boa vontade — em um acompanhamento com dono e continuidade, **sem burocratizar o relacionamento**. O sistema serve a equipe de recepção como uma secretária fiel: guarda quem visitou, lembra quem espera contato, preserva o histórico das conversas e viabiliza o encaminhamento da pessoa ao líder da área certa. Não fiscaliza voluntário, não pontua engajamento, não mede espiritualidade.

O problema real que esta fatia ataca é o **esquecimento**: visitantes anotados em papel que ninguém mais encontra, contatos que dependem da memória de um recepcionista, dados que morrem em planilha antes de virar relacionamento. A tradição assembleiana documenta que o primeiro contato em até 48h é o que diferencia igreja que retém de igreja que perde — o sistema existe para que esse contato aconteça, não para medir quem falhou.

**Princípio de responsabilidade única:** cada pessoa acompanhada tem um único dono por vez. A recepção é dona desde o registro até o líder da área aceitar o encaminhamento; a partir do aceite, o acompanhamento é do líder e a recepção sai de cena, vendo apenas a situação consolidada.

## 2. Usuários e permissões

| Papel de software | Pode ver | Pode fazer | Escopo/limite |
|---|---|---|---|
| Integrante da equipe de recepção | Pessoas em acompanhamento pela recepção da própria Igreja | Registrar visita, registrar contatos e desfechos, marcar entrega de kit, propor encaminhamento | Somente a unidade da designação |
| Coordenador da recepção (liderança do coletivo) | O mesmo que o integrante + situação consolidada dos encaminhamentos | O mesmo + redirecionar encaminhamento devolvido, arquivar acompanhamento sem resposta, disparar aviso de evento aos que aceitaram | Somente a unidade da designação |
| `LIDER` de grupo/departamento | Encaminhamentos dirigidos ao seu grupo, com resumo da linha do tempo | Aceitar ou devolver encaminhamento; confirmar integração | Somente encaminhamentos ao seu coletivo |
| `DIRIGENTE`/pastor local | Indicadores agregados e anônimos do acolhimento | — | Não vê conteúdo de conversas nem fila nominal como rotina |

Quem não pode acessar: tesouraria nunca acessa acolhimento; nenhum nível superior (Sede Setorial, Sede do Ministério) acompanha visitantes nominalmente — indicadores, quando houver, sobem apenas agregados (mesma regra de desenho do M07: não existe acesso hierárquico amplo por padrão).

**Regra de separação fundamental:** integrar a equipe de recepção é vínculo de participação em coletivo (F09) com escala de serviço (F10); a designação para a equipe é o que habilita o registro de visitas — não é um dado cadastral nem um cargo. Quem sai da equipe perde o acesso operacional ao acolhimento sem perder mais nada.

## 3. Escopo

### Dentro do escopo

- registro rápido de visita durante ou após o culto, feito pelo integrante da recepção no app — nome, contato e como a pessoa chegou bastam;
- deduplicação leve por telefone: visitante que retorna e é anotado de novo é reconhecido e unido ao registro existente, sem bloquear o fluxo do culto e sem reprimenda;
- marca de novo convertido (aceitou Jesus no apelo) como dimensão paralela do registro;
- fila de acompanhamento ordenada por quem espera há mais tempo, com o primeiro contato (48h) em destaque;
- registro de cada contato em uma frase com desfecho padronizado — a linha do tempo da pessoa é essa sequência de conversas;
- mensagem sugerida editável e abertura direta do WhatsApp da pessoa — o envio é sempre humano;
- desfechos que encerram o acompanhamento de forma respeitosa: pedido para não contatar (imediato) e sem resposta reiterada (decisão do coordenador);
- encaminhamento ao líder da área com sugestão pelo perfil da pessoa, aceite/devolução pelo líder e confirmação de integração;
- kit de boas-vindas (todo visitante) e kit de novo convertido: registro de entrega, sem controle de estoque nesta fatia;
- opt-in de avisos de eventos no registro e disparo segmentado pelo coordenador — na primeira fatia, envio assistido em massa (texto pronto para transmitir pelos canais que a igreja já usa); automação por canal externo depende de infraestrutura de mensageria que a plataforma ainda não tem.

### Fora do escopo

- autocadastro do visitante por QR code ou link público (caminho avaliado e postergado — o registro é da equipe);
- marcação de presença/retorno em culto — retorno e ausência são o que a pessoa relata no contato, nunca observação sistemática;
- envio automático de mensagens ao visitante (depende de provedor de mensageria; avisos nesta fatia são assistidos);
- trilha de discipulado e preparação para batismo do novo convertido (F13) — esta fatia apenas o torna visível a quem conduz a preparação;
- controle de estoque e impressão de kits;
- transição do visitante integrado para o cadastro formal de pessoas e rol (F03/F04) — o acolhimento é pré-cadastral;
- indicadores individuais por recepcionista ou qualquer painel estilo funil de vendas.

### Núcleo x adaptação ministerial

- **Núcleo reutilizável:** registro leve, deduplicação por contato, fila por espera, linha do tempo de contatos, encaminhamento com aceite, marcas de kit e opt-in.
- **Configuração da instância AD Belém:** nome da equipe (Acolher), regras de sugestão de encaminhamento por faixa/perfil para os coletivos reais (crianças, adolescentes/CREIO, jovens/UMADEB, senhoras/Círculo de Oração, homens), composição dos dois níveis de kit, prazo de referência do primeiro contato (48h).
- **Pode variar por ministério:** existência e nomes dos coletivos de destino, composição dos kits, cadência de referência do follow-up.

## 4. Conceitos e dados

| Conceito/dado | Descrição | Sensível? | Fonte oficial |
|---|---|---|---:|
| Pessoa acolhida | Registro leve de quem visitou: nome, telefone, como chegou, data da primeira visita; **não é cadastro de rol nem vínculo** (F03) — é um contato consentido pré-cadastral | Sim | Registro da recepção |
| Novo convertido | Marca paralela da pessoa que aceitou Jesus no apelo; adiciona kit completo e visibilidade à preparação para batismo | Sim | Registro da recepção no culto |
| Contato registrado | Uma conversa real em uma frase: data, autor, canal, resumo e desfecho padronizado; a sequência forma a linha do tempo | Sim | Integrante da recepção |
| Desfecho | Classificação do resultado do contato: conversou com interesse, pretende vir, relatou que veio, sem resposta, pediu para não contatar, contato inválido | Não | Catálogo desta spec |
| Encaminhamento | Entrega da pessoa ao líder de um coletivo, com aceite/devolução e confirmação posterior de integração; transfere o dono do acompanhamento | Sim | Recepção e líder de área |
| Kit | Conjunto entregue fisicamente: boas-vindas (cartinha + programação) para todo visitante; completo (com livrete de primeiros passos) para novo convertido; o sistema registra a entrega | Não | Configuração ministerial |
| Opt-in de avisos | Consentimento da pessoa em receber avisos de eventos; condição para qualquer disparo, assistido ou automático | Sim | Pergunta da recepção no registro |
| Como chegou | Origem da visita: convite de alguém (com nome opcional de quem convidou), passou em frente, redes sociais, evento, outra | Não | Relato da própria pessoa |

**Decisão de modelagem — por que registro leve e não vínculo de pessoa:** o visitante consente contato pastoral, não cadastro institucional; muitos nunca retornam; um membro de outra igreja em visita não pode gerar pessoa duplicada no cadastro. O acolhimento é um caderno de contatos consentidos. Quando a pessoa se integra de fato, o caminho de cadastro formal é o de F03 — e poderá ser pré-preenchido a partir do acolhimento, integração tratada em revisão futura desta spec.

## 5. Fluxo principal

**No culto — registrar:**

1. O integrante da recepção abre o acolhimento e toca em registrar visita. O formulário cabe em vinte segundos: nome, telefone, como chegou; opcionalmente quem convidou, faixa etária percebida e observação livre.
2. Se a pessoa aceitou Jesus no apelo, um único campo a marca como novo convertido. Se ela aceita receber avisos, registra-se o opt-in.
3. Ao gravar, o sistema verifica telefone já registrado na mesma unidade: se houver correspondência, a visita é unida ao registro existente como nova passagem — nunca duplica, nunca bloqueia o fluxo.
4. A pessoa entra na fila de acompanhamento com o primeiro contato em referência de 48h; se for novo convertido, entra também na lista de entrega do kit completo e fica visível a quem conduz a preparação para batismo.

**Durante a semana — acompanhar:**

5. A fila mostra quem espera contato, ordenada por espera maior — o sistema não cobra nem aponta atraso; apenas mantém a ordem honesta para ninguém ser esquecido.
6. O integrante abre a pessoa, vê a linha do tempo e a mensagem sugerida editável; um toque abre o WhatsApp dela com o texto preenchido. O envio é humano, pelo canal que a equipe usar.
7. Após o contato, registra em uma frase o que houve e escolhe o desfecho. Desfechos de encerramento agem na hora: pedido para não contatar encerra o acompanhamento e retira a pessoa da fila e dos avisos; sem resposta reiterada mantém a pessoa no fundo da fila até decisão do coordenador.
8. Quando a pessoa firma — voltou algumas vezes, demonstra interesse — o integrante toca em encaminhar. O sistema sugere o coletivo pelo perfil (faixa etária e, quando aplicável, o coletivo de senhoras ou homens); a escolha final é sempre humana.

**Na integração — entregar:**

9. O líder do coletivo recebe o encaminhamento com o resumo da linha do tempo e pode aceitar ou devolver com uma frase de motivo. Devolvido, volta ao coordenador da recepção para redirecionar.
10. No aceite, o dono do acompanhamento passa a ser o líder; a recepção vê apenas a situação consolidada. Quando a pessoa está de fato participando, o líder confirma a integração — o marco final desta fatia.

Resultado esperado: nenhum visitante depende da memória de um voluntário para ser acolhido; todo visitante que demonstra interesse chega ao líder da área certa com histórico; a recepção mede seu trabalho por pessoas cuidadas, não por tarefas vencidas.

## 6. Fluxos alternativos e exceções

| Cenário | Comportamento esperado |
|---|---|
| Visita sem telefone ou contato inválido | Registro permitido (nem todos informam); a fila sinaliza que o contato é limitado e a pessoa só pode ser acompanhada presencialmente |
| Mesmo telefone registrado de novo | União automática ao registro existente como nova passagem, preservando a linha do tempo |
| Pessoa pede para não ser contatada | Encerramento imediato e respeitoso; registro mínimo retido apenas para não importunar de novo; remoção de qualquer lista de avisos |
| Integrante registra encaminhamento para coletivo inexistente na unidade | Sugestões limitadas aos coletivos reais da unidade; sem coletivo adequado, encaminha à liderança local (dirigente) |
| Líder devolve encaminhamento | Retorna ao coordenador da recepção com o motivo; redirecionamento a outro coletivo ou arquivamento do encaminhamento mantendo o acompanhamento na recepção |
| Líder não responde ao encaminhamento | Permanece pendente visível ao coordenador; nenhum escalonamento automático nem cobrança — a conversa entre lideranças é humana |
| Pessoa integrada para de frequentar depois | Fora do território do acolhimento: quem acompanha ausência de integrado é a estrutura normal da igreja (grupo, EBD), nunca a recepção |
| Dois integrantes registram contato simultâneo | Ambos gravados na linha do tempo em ordem de registro; não há edição concorrente nesta fatia |
| Operador sem designação na equipe | Não vê a fila nem os registros; a rota responde com orientação de quem procurar (capabilityGuard, como nos demais módulos) |

## 7. Estados da interface

- fila vazia — orienta o primeiro registro e celebra discretamente quando tudo está em dia, sem gamificação;
- registro rápido em formulário único, pensado para uso em pé, com pouca luz e pressa;
- ficha da pessoa com linha do tempo crescente e ações no topo (contatar, encaminhar, entregar kit);
- fila com destaque de primeiro contato pendente (referência de 48h) — destaque informativo, nunca punitivo;
- encaminhamentos com pendência visível ao líder e ao coordenador;
- permissão insuficiente — sem dados, com orientação;
- simulação de erro/vazio/lento conforme o harness do protótipo.

## 8. Regras de validação

| Campo/ação | Regra | Mensagem/comportamento |
|---|---|---|
| Nome | Obrigatório; como a pessoa se apresentou basta — não exigir nome completo formal | "Como a pessoa se apresenta?" |
| Telefone | Opcional, mas necessário para deduplicação e contato a distância; formato validado quando presente | "Sem o telefone, só conseguimos acompanhar quando ela vier de novo." |
| Como chegou | Obrigatório, seleção em catálogo curto; "convite" oferece nome livre de quem convidou | Seleção, nunca texto livre na categoria |
| Encaminhar sem coletivo escolhido | Bloqueado | Escolha sempre humana, mesmo com sugestão |
| Devolver encaminhamento sem motivo | Bloqueado — o motivo orienta o redirecionamento | "Conte em uma frase por que não é o momento/lugar certo." |
| Confirmar integração | Só pelo líder que aceitou o encaminhamento | Confirmação única, revertível apenas desfazendo com registro |
| Aviso de evento | Somente para quem tem opt-in vigente; texto editável antes do disparo assistido | Lista sempre visível antes do envio |

## 9. Notificações, auditoria e privacidade

- **Notificações geradas:** encaminhamento novo para o líder do coletivo; devolução para o coordenador da recepção. Nenhuma notificação automática ao visitante nesta fatia.
- **Eventos auditados:** visita registrada, registros unidos por telefone, contato registrado, encaminhamento proposto/aceito/devolvido, integração confirmada, entrega de kit, encerramento por pedido da pessoa, arquivamento pelo coordenador, disparo de aviso segmentado.
- **Dados proibidos em logs:** conteúdo dos resumos de contato além do necessário à correlação do evento; telefone completo.
- **Retenção e LGPD:** o pedido para não contatar é irrevogável enquanto vigente — o sistema retém o mínimo necessário para honrá-lo (telefone mascarado) e remove a pessoa de qualquer disparo. Acompanhamentos arquivados não aparecem na fila nem em contagens operacionais.
- **Guarda do M07 honrada:** nada de ausência convertida em juízo espiritual, pontuação de fé ou inferência de situação familiar; indicadores de liderança são sempre agregados e anônimos.

## 10. Métricas

| Métrica | Como medir | Por quê |
|---|---|---|
| Primeiro contato na referência | Pessoas contatadas dentro do prazo de referência × total registrado | A prática documentada que mais pesa na retenção |
| Visitantes que relatam retorno | Desfechos "relatou que veio" na linha do tempo | Sinal de que o acolhimento vira segunda visita |
| Encaminhamentos aceitos | Aceites × propostos, e tempo até aceite | Saúde do encaixe entre recepção e coletivos |
| Integrações confirmadas | Marcos finais por período | O resultado que importa — medido agregado, nunca por recepcionista |
| Pedidos de não contatar | Volume e proporção | Termômetro de excesso ou falta de tato no follow-up |

## 11. Critérios de aceite

- [ ] Dado um culto com visitantes, quando o integrante registra uma visita, então nome, telefone e como chegou bastam para gravar em menos de um minuto.
- [ ] Dado um telefone já registrado, quando nova visita é lançada com ele, então o sistema une ao registro existente sem criar duplicidade nem bloquear o fluxo.
- [ ] Dada uma pessoa recém-registrada, quando a fila é aberta, então ela aparece com o primeiro contato em destaque de referência de 48h.
- [ ] Dado um contato realizado, quando o integrante registra o desfecho "pediu para não contatar", então a pessoa sai imediatamente da fila e de qualquer lista de avisos.
- [ ] Dado um encaminhamento proposto, quando o líder aceita, então a recepção não pode mais registrar contatos — apenas acompanhar a situação consolidada.
- [ ] Dado um encaminhamento devolvido, quando o coordenador abre a fila, então ele pode redirecionar a outro coletivo com o motivo visível.
- [ ] Dado um novo convertido, quando o registro é gravado, então ele consta na lista de entrega do kit completo e visível à preparação para batismo, além do acompanhamento normal.
- [ ] Dado o disparo de aviso de evento, quando o coordenador revisa a lista, então só constam pessoas com opt-in vigente e o texto é editável antes do envio assistido.
- [ ] Nenhuma tela apresenta ranking de recepcionista, contagem de contatos por voluntário ou painel estilo funil de conversão nominal.

## 12. Dependências

- [SPEC-F09](spec-f09-coletivos-e-vinculos.md) — a equipe de recepção é um coletivo com vínculos de participação; os coletivos de destino do encaminhamento e suas lideranças vêm das nomeações tipadas;
- F10 — escala de serviço da recepção nos cultos (quem está de plantão registra);
- F03/F04 — caminho de cadastro formal quando a integração amadurece (fora desta fatia);
- F13 — preparação para batismo e discipulado, destino paralelo do novo convertido;
- F18 — avisos segmentados como infraestrutura futura do disparo automático (hoje assistido);
- configuração ministerial: catálogo de coletivos de destino, regras de sugestão por perfil, composição dos kits.

## 13. Perguntas abertas

| Pergunta | Quem responde | Bloqueia implementação? |
|---|---|---:|
| Quem convidou merece algum tratamento (membro que mais traz visitantes)? | Liderança local | Não — decisão inicial é não medir, para não criar competição |
| Homens adultos sem coletivo próprio na unidade vão para onde? | Liderança local | Não — encaminhamento ao dirigente é o caminho padrão |
| O kit digital (página viva de boas-vindas, evolução do site do Projeto Acolher) entra nesta fatia ou na de comunicação? | Produto | Não — nesta fatia basta o registro de entrega do kit físico |
| Recepção pode reabrir acompanhamento arquivado se a pessoa voltar por conta própria? | Coordenadores de recepção | Não — proposta: sim, nova visita registra nova passagem e reativa |
| Visita de membro de outra igreja do ministério merece marca distinta? | Secretarias | Não — o acolhimento não distingue; se integrar, o caminho formal de transferência é o de F07 |
