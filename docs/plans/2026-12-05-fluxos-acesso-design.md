# Desenho — fluxos de acesso mockados no admin (SPEC-F02)

> **Data:** 2026-12-05<br>
> **Base:** [spec-f02-papeis-e-acessos.md](../03-especificacoes/funcionais/spec-f02-papeis-e-acessos.md)<br>
> **Status:** validado com o usuário; implementação mockada no `projects/admin`

## Premissa de produto (confirmada)

O titular membro usa o **aplicativo**; o backoffice web é ferramenta de **lideranças** (secretaria, dirigente, tesouraria, coordenadores, líderes). Consequências:

1. A ativação de conta precisa existir no admin mesmo assim — a liderança que só usa o backoffice continua sendo titular que ativa a conta uma vez com CPF + código.
2. Membro sem papel de gestão que chegar ao login do admin recebe orientação neutra de que o autoatendimento é no aplicativo.

## Recorte implementado (tudo mockado, tudo no admin)

### 1. Login (`/entrar`)

- CPF + credencial do dispositivo simulada ("desbloqueio do aparelho"), coerente com o modelo da spec §5.2.5 (sessão no aparelho, sem senha memorizada como padrão).
- Diretório mockado de contas ativas, cada uma vinculada a uma pessoa seedada e a um perfil de demonstração.
- Erros neutros ("CPF não reconhecido ou acesso não liberado"), sem revelar existência de cadastro.
- CPF de conta pendente orienta o primeiro acesso; CPF inexistente tem a mesma resposta neutra.
- Atalho de demonstração recolhido mantém os seletores de nível/perfil para navegação do protótipo (continua declaradamente demonstração, não autenticação).
- Link "Primeiro acesso" leva a `/primeiro-acesso`.

### 2. Ativação / primeiro acesso (`/primeiro-acesso`)

Passos fiéis à §5.2:

1. CPF + código de ativação na mesma etapa; validação neutra (nunca diz qual dos dois errou).
2. Confirmação mínima de identidade com dados parciais mascarados ("é você?").
3. Criação do acesso no dispositivo (simulada): sessão protegida + desbloqueio local.
4. Papel privilegiado (SECRETARIA, DIRIGENTE, TESOUREIRO, ADMINISTRACAO, SUPORTE) → passo obrigatório de configuração da verificação adicional (MFA) antes do uso privilegiado.
5. Conclusão: resumo do que a conta pode fazer + entrada direta no onboarding.

Exceções mockadas: código expirado (orienta reemissão presencial), bloqueio após 5 tentativas inválidas, conta já ativada (orienta login), membro sem papel de gestão (orienta o aplicativo).

### 3. Pré-habilitação pela secretaria (wizard)

Rota `/gestao/pessoas/pre-habilitar` dentro do shell, entrada pelo botão "Pré-habilitar acesso" em Pessoas e pela página de Acessos. Passos fiéis à §5.1:

1. **Unidade** dentro do escopo do operador (igrejas operacionais permitidas).
2. **CPF** com máscara e validação de dígitos; três desfechos:
   - conciliado no escopo → reutiliza a pessoa, sem duplicar;
   - encontrado fora do escopo → orientação neutra de processo autorizado, sem expor ficha;
   - não encontrado → cadastro novo com dados mínimos.
3. **Dados mínimos** (só se novo): nome, categoria de vínculo, início de vigência; telefone opcional.
4. **Confirmação de identidade presencial** (declaratória) + step-up MFA do operador (emitir código é gestão de acesso, §8).
5. **Código emitido**: exibido uma única vez, formato digitável, validade de 72h, instruções de entrega presencial; sem envio por WhatsApp/e-mail; ao sair da tela o código não é mais exibido.

### 4. Gestão de acessos (evolução da página Acessos)

- **Contas de acesso**: listagem com pessoa, CPF mascarado, situação da conta (pendente/ativa), validade do código vigente e ação de reemitir — reemissão invalida códigos anteriores, exige nova confirmação de identidade e step-up MFA, e exibe o novo código uma única vez.
- **Concessão alinhada à matriz de delegação** (§9): papéis de software passam a ser `LIDER`, `SECRETARIA`, `DIRIGENTE`, `TESOUREIRO`, `ADMINISTRACAO`, `SUPORTE` com unidade + abrangência (`SOMENTE_UNIDADE` / `UNIDADE_E_SUBORDINADAS`) — "secretaria local/setorial/principal" deixam de ser papéis separados e viram a mesma capacidade `SECRETARIA` diferenciada por unidade e abrangência. O formulário só oferece o que a matriz permite ao perfil operador:
  - secretaria local → `LIDER` na própria igreja;
  - dirigente local → `LIDER` e `SECRETARIA` na própria igreja;
  - secretaria com abrangência setorial → `LIDER` e `SECRETARIA` local nas unidades do escopo;
  - sede do ministério → tudo, inclusive `SECRETARIA` com abrangência em subordinadas.
- Departamento obrigatório quando a liderança for de departamento; vigência com início/fim; resumo objetivo das capacidades antes de confirmar; step-up MFA sempre.
- **Auditoria** estendida: código emitido/reemitido, ativação concluída, concessão criada/revogada, operação negada — sem CPF completo nem código nos registros.
- CPF mascarado em toda interface (exceto na digitação).

### 5. Onboarding pós-ativação

- Rota `/gestao/bem-vindo` exibida após a ativação: o que o papel pode fazer, próximos passos, situação da verificação adicional.
- Estado de **MFA pendente**: banner no shell quando a conta privilegiada ainda não concluiu a verificação adicional — bloqueia capacidades privilegiadas, não o básico (semente: tesoureiro local sem MFA configurado).

## Sementes do mundo mockado

| Pessoa | Papel no mundo | Conta | Finalidade no protótipo |
|---|---|---|---|
| Cícero Botelho Reis | ADMINISTRACAO · Sede do Ministério | ativa, MFA ok | login administração geral |
| Ana Beatriz Souza (P-0003) | SECRETARIA · sede, abrangência ampla | ativa, MFA ok | login secretaria principal |
| Débora Lins Freire | SECRETARIA · Sede Setorial Norte + subordinadas | ativa, MFA ok | login secretaria setorial |
| Sônia Regina Batista | SECRETARIA · Igreja Esperança | ativa, MFA ok | login secretaria local |
| Pb. Daniel Moraes | DIRIGENTE · Igreja Esperança | ativa, MFA ok | login dirigente |
| João Pedro Santos (P-0002) | TESOUREIRO · Igreja Esperança | ativa, **MFA pendente** | estado de MFA pendente |
| Tiago Henrique Ferreira (P-0008) | LIDER preparado · Igreja Betel | **pendente**, código vigente | ativação com papel de liderança |
| Solange Aparecida Diniz | SECRETARIA preparada · Igreja Betel | **pendente**, código vigente | ativação com MFA obrigatório |
| Marcos Vinícius Teles (P-0010) | membro sem papel de gestão | **pendente**, código vigente | orientação "autoatendimento no app" |
| Luiza Fernandes Costa (P-0005) | membro | **pendente**, código **expirado** | reemissão de código |
| Maria Fernanda Ribeiro (P-0011, homônima) | membro em outra igreja | — | CPF fora do escopo no wizard |

CPFs das sementes são válidos (dígitos verificadores corretos) e mascarados fora da digitação.

## Fora de escopo (alinhado à spec)

Recuperação de conta/troca de aparelho, bootstrap da primeira administração, envio por SMS/WhatsApp, simulação do aplicativo de membros.

## Arquitetura no código

- `core/identity/`: modelos de conta/código, validação e máscara de CPF, `IdentityService` abstrato + `MockIdentityService` com sementes (simula o provedor de identidade no servidor — não é filtrado por escopo de tela; as ações de operador revalidam escopo e MFA em cada método).
- `AppContextService` ganha entrada por conta (`entrarComConta`) preservando a máquina de perfis/capabilities.
- Rotas novas: `/primeiro-acesso` (pública), `/gestao/pessoas/pre-habilitar` (capability `pessoas`), `/gestao/bem-vindo`.
- Testes: unitários da identidade (validação neutra, bloqueio, reemissão, máscara) e e2e das jornadas (login, ativação, pré-habilitação, concessão pela matriz).
