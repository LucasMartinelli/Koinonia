# SPEC-F03 — Cadastro de pessoas reutilizável por nível

> **Camada:** especificação funcional<br>
> **Status:** rascunho<br>
> **Módulo/funcionalidades:** M02 — F03 (primeira fatia: cadastro e vínculo); relaciona-se com F02, F04, F07, F33<br>
> **Responsável:** a definir<br>
> **Última atualização:** 2026-12-05<br>
> **Origem:** [Concepção funcional consolidada](../../02-produto/concepcao-funcional-consolidada.md) (F03), [SPEC-F02](spec-f02-papeis-e-acessos.md), [auditoria dos fluxos da Igreja local](../../05-implantacao/auditoria-fluxos-igreja-local-2026-12-05.md) — achados 4 e 8

## 1. Objetivo da fatia

Um único fluxo de cadastro de pessoas, reutilizado por todos os níveis administrativos — Igreja local, Sede Setorial e Sede do Ministério — no qual **o que muda é o escopo autorizado do operador, nunca a lógica do fluxo**. A secretaria da igreja cadastra na própria igreja; a secretaria setorial cadastra em qualquer unidade do seu escopo; a experiência, as validações e a deduplicação são as mesmas.

Esta fatia cobre o cadastro inicial e o vínculo. Famílias, responsáveis legais, importação assistida e histórico de movimentações completam F03/F04/F33 em specs próprias ou revisões desta.

## 2. Usuários e permissões

| Papel de software | Pode ver | Pode fazer | Escopo/limite |
|---|---|---|---|
| `SECRETARIA` em Igreja | Pessoas com vínculo na própria Igreja | Cadastrar pessoa e vínculo; editar dados cadastrais da própria unidade; iniciar pré-habilitação | Somente a unidade da concessão |
| `DIRIGENTE` em Igreja | O mesmo que `SECRETARIA` local | O mesmo que `SECRETARIA` local | Somente a unidade da concessão |
| `SECRETARIA`/`DIRIGENTE` em Sede Setorial ou Sede do Ministério | Pessoas das unidades alcançadas pela abrangência, conforme a operação (D-0007) | Cadastrar em qualquer unidade dentro do escopo da concessão | Unidade da concessão e subordinadas vigentes quando a abrangência for ampla |
| `LIDER`, `TESOUREIRO`, membro | — | — | **Não cadastram pessoas** |

Quem não pode acessar: operador sem concessão vigente na unidade de destino do cadastro; operador de uma Igreja não cadastra em outra Igreja por cooperação ou proximidade; tesouraria nunca cadastra pessoas.

**Regra de separação fundamental:** categoria de vínculo e função eclesiástica são dados cadastrais; papel de software é concessão de acesso. O cadastro **nunca** concede acesso, e nenhum campo de texto livre pode insinuar que concede. "Cargo" como texto livre é proibido — vide achado 8 da auditoria.

## 3. Escopo

### Dentro do escopo

- wizard único de cadastro parametrizado pelo escopo do operador;
- seleção de unidade restrita às unidades autorizadas;
- dados mínimos: nome, categoria de vínculo, início de vigência, contatos opcionais;
- CPF opcional no cadastro, obrigatório apenas para pré-habilitação de acesso;
- deduplicação orientada antes da gravação;
- tratamento dos três resultados de busca: novo cadastro, cadastro existente na unidade, cadastro existente fora da unidade;
- ações posteriores encadeadas: salvar, pré-habilitar acesso, completar depois.

### Fora do escopo

- famílias e responsáveis legais;
- importação em lote e revisão assistida (F33);
- movimentações de rol — entrada por batismo, transferência, disciplina (F04/F07);
- cadastro completo de funções eclesiásticas e nomeações (F30);
- autocadastro pelo membro com correção assistida.

### Núcleo x adaptação ministerial

- **Núcleo reutilizável:** o fluxo em etapas, a deduplicação, a separação pessoa/vínculo/acesso, os estados e a auditoria.
- **Configuração da instância AD Belém:** categorias de vínculo homologadas (membro, congregado, candidato a batismo…), campos mínimos exigidos, vocabulário.
- **Pode variar por ministério:** categorias, campos adicionais exigidos, regras de maioridade e responsáveis.

## 4. Conceitos e dados

| Conceito/dado | Descrição | Sensível? | Fonte oficial |
|---|---|---:|---|
| Pessoa | Identidade cadastral única na organização; nunca duplicada por transferência | Sim | Cadastro da secretaria |
| Vínculo | Relação pessoa ↔ unidade com categoria, situação e vigência; uma pessoa pode ter histórico em várias unidades | Sim | Cadastro da secretaria |
| Categoria de vínculo | Classificação homologada pelo ministério (membro, congregado, candidato a batismo…) | Não | Pacote ministerial |
| CPF | Identificador cadastral para deduplicação e acesso; opcional no cadastro, exigido na pré-habilitação | Sim | Titular |
| Função eclesiástica | Ofício reconhecido institucionalmente (presbítero, diácono…) — dimensão de F30, não desta fatia | Não | Autoridade nomeadora |
| Papel de software | Concessão de acesso ao sistema — dimensão de F02, nunca preenchida no cadastro | Sim | Matriz de delegação |

## 5. Fluxo principal

1. O operador abre o cadastro a partir de Pessoas. O sistema apresenta o seletor de unidade restrito ao escopo autorizado; quando o escopo é uma única unidade (Igreja local), a unidade vem fixa e visível, sem etapa de seleção.
2. O operador informa os dados mínimos: nome completo, categoria de vínculo, início de vigência; telefone, e-mail e data de nascimento são opcionais conforme configuração ministerial.
3. Antes de gravar, o sistema executa deduplicação orientada: CPF exato (quando informado) e candidatos por nome + data de nascimento/telefone dentro da organização.
4. O sistema apresenta o resultado:
   - **sem correspondência** — confirmação de novo cadastro;
   - **correspondência na mesma unidade** — impede duplicar e oferece abrir o cadastro existente;
   - **correspondência em outra unidade** — não expõe a ficha; orienta o caminho correto (transferência ou revisão autorizada), conforme SPEC-F02 e F07.
5. Gravado o cadastro, a tela de sucesso oferece as ações encadeadas: pré-habilitar acesso (se o operador tiver delegação), cadastrar outra pessoa ou abrir o cadastro.

Resultado esperado: pessoa única na organização, com vínculo vigente na unidade correta, sem acesso ao sistema, auditada.

## 6. Fluxos alternativos e exceções

| Cenário | Comportamento esperado |
|---|---|
| Dados incompletos | Campos mínimos faltantes bloqueiam a gravação com mensagem específica por campo |
| Usuário sem permissão na unidade escolhida | Unidade nem aparece no seletor; tentativa direta pela API retorna negação auditada |
| Duplicidade provável (homônimo) | Lista de candidatos com dados mínimos de distinção; nunca fundir automaticamente; operador decide abrir existente ou confirmar novo com ciência registrada |
| CPF já cadastrado em outra unidade | Não expõe ficha nem dados; informa que o cadastro existe fora do escopo e orienta transferência/revisão autorizada |
| CPF já cadastrado na mesma unidade | Impede novo cadastro; oferece abrir o existente |
| Cadastro de criança ou pessoa sem CPF | Permitido; CPF permanece opcional e só será exigido se houver pré-habilitação futura |
| Unidade mudou de situação durante o processo | Revalidar na gravação; unidade inativa recusa cadastro com mensagem clara |
| Operação cancelada | Nada é gravado; rascunho não persiste entre sessões no recorte inicial |

## 7. Estados da interface

- carregando busca de duplicidades (com cancelamento);
- vazio — unidade sem pessoas orienta o primeiro cadastro;
- resultado de deduplicação com candidatos;
- erro de validação por campo;
- sucesso com ações encadeadas;
- permissão insuficiente — sem formulário, com orientação de quem procurar;
- somente leitura — operador com acesso de consulta mas não de escrita (quando houver essa distinção).

## 8. Regras de validação

| Campo/ação | Regra | Mensagem/comportamento |
|---|---|---|
| Nome | Mínimo de caracteres e ao menos duas partes | "Informe o nome completo." |
| Categoria de vínculo | Obrigatória; restrita às categorias homologadas do pacote ministerial | Seleção, nunca texto livre |
| Início de vigência | Obrigatório; não futuro além do configurado | "Confira a data de início do vínculo." |
| CPF | Quando informado, validação de dígitos; unicidade por organização | "Confira os números digitados — este CPF não é válido." |
| Unidade | Sempre dentro do escopo da concessão; revalidada no servidor na gravação | Negação auditada |
| Telefone/e-mail | Opcionais; formato validado quando presentes | Mensagem por campo |

## 9. Notificações, auditoria e privacidade

- **Notificações geradas:** nenhuma no cadastro simples; a pré-habilitação tem seu próprio fluxo (SPEC-F02).
- **Eventos auditados:** pessoa criada, vínculo criado, cadastro negado por escopo, duplicidade confirmada com ciência, deduplicação com correspondência ignorada.
- **Dados proibidos em logs:** CPF completo, conteúdo de contatos além do necessário à correlação do evento.
- **Retenção:** cadastro nunca é apagado por transferência ou encerramento; vínculos encerram com vigência, preservando histórico (mesma regra da [SPEC-F02](spec-f02-papeis-e-acessos.md)).

## 10. Métricas

| Métrica | Como medir | Por quê |
|---|---|---|
| Duplicidades evitadas | Correspondências apresentadas × novos cadastros confirmados com ciência | Mede o valor da deduplicação |
| Tempo de cadastro | Início do wizard até gravação | Recepção precisa ser rápida |
| Cadastros incompletos | Cadastros sem dados mínimos além do exigido | Qualidade do rol, alimenta relatório operacional (SPEC-F26) |
| Negações por escopo | Eventos auditados | Detecta uso indevido ou escopo mal configurado |

## 11. Critérios de aceite

- [ ] Dado que a secretaria da Igreja X inicia o cadastro, quando a unidade é selecionada, então só a Igreja X está disponível.
- [ ] Dado que a secretaria da Sede Setorial inicia o cadastro, quando a unidade é selecionada, então todas as unidades do seu escopo — e nenhuma outra — estão disponíveis, com o mesmo fluxo da secretaria local.
- [ ] Dado um nome e data de nascimento já cadastrados na organização, quando o operador tenta gravar, então o sistema apresenta o candidato antes de criar duplicidade.
- [ ] Dado um CPF vinculado a outra unidade, quando a secretaria local tenta cadastrar, então o sistema não expõe a ficha e orienta o caminho de transferência ou revisão autorizada.
- [ ] Dado um cadastro concluído, quando a pessoa é gravada, então ela não possui acesso ao sistema nem papel de software.
- [ ] Dado qualquer tentativa de cadastro fora do escopo pela API, quando o servidor processa, então a negação é auditada em transação independente.
- [ ] O formulário não possui campo "cargo" em texto livre nem qualquer campo que conceda acesso.

## 12. Dependências

- [SPEC-F02](spec-f02-papeis-e-acessos.md) — escopo, delegação e pré-habilitação;
- estrutura de unidades e pacote ministerial (categorias homologadas) — F01;
- decisões pendentes: D-0007 (matriz de dados sensíveis), D-0030 (escopo exato × hierárquico de leitura — o cadastro hierárquico exige leitura coerente);
- futura spec de transferência (F07) para o caminho de CPF em outra unidade.

## 13. Perguntas abertas

| Pergunta | Quem responde | Bloqueia implementação? |
|---|---|---:|
| Quais campos além do mínimo a AD Belém exige na recepção (data de nascimento? telefone?) | Secretarias locais e setoriais | Sim — define validações |
| Homônimo confirmado como pessoa distinta exige aprovação adicional ou ciência registrada basta? | Secretaria principal | Não — pode começar com ciência registrada |
| Cadastro pela secretaria setorial na igreja subordinada gera notificação/ciência para a secretaria local? | Secretarias | Não |
