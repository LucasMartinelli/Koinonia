# SPEC TÉCNICA — Identidade, sessão e ciclo de vida de acesso

Documento governante dos métodos de acesso referenciado pela SPEC-F02. Define o contrato
completo entre clientes (app Flutter, backoffice web) e o backend para autenticação,
primeiro acesso, recuperação, MFA e ciclo de vida da conta.

## 1. Arquitetura em uma frase

O Firebase Authentication (Identity Platform) é o provedor de identidade: **login,
senha, reset de senha, MFA e refresh de sessão são responsabilidade do SDK Firebase
no cliente**; o backend valida o ID token a cada requisição e resolve a conta interna
**a cada requisição** — nunca confia em claims cacheadas para autorização.

```
cliente                    Firebase                  backend
   |  signIn*()  ----------->|                          |
   |<--------- ID token -----|                          |
   |------ Authorization: Bearer <idToken> ------------>|
   |                          verifica assinatura+revogação
   |                          resolve conta no banco ───┤ (por requisição)
   |<------------- 200 | erro no envelope único --------|
```

## 2. O que vive onde

| Responsabilidade | Dono |
|---|---|
| Login com e-mail/senha, refresh de ID token | SDK Firebase no cliente |
| Esquecimento de senha (`sendPasswordResetEmail`) | SDK Firebase no cliente |
| Troca de senha (`updatePassword` + reautenticação) | SDK Firebase no cliente |
| Enrollment MFA (TOTP) e step-up | SDK Firebase/Identity Platform no cliente |
| Criação de conta (pré-habilitação), ativação, recuperação | Backend (nunca autocriação) |
| Autorização por papel/escopo, exigência de MFA | Backend, por requisição |
| Suspensão/encerramento de conta | Backend + revogação no provedor |

**Não existe cadastro público nem autoprovisionamento**: um token Firebase válido de
usuário desconhecido é recusado com `CONTA_NAO_HABILITADA` — toda conta nasce de
pré-habilitação ou bootstrap controlado.

## 3. Primeiro acesso (onboarding)

1. Secretaria pré-habilita (CPF + vínculo) e emite código presencial de 8 caracteres
   (`POST /api/v1/contas/{contaId}/codigos-ativacao`, MFA do operador obrigatório).
2. O titular informa CPF + código em `POST /api/v1/publico/ativacoes` — endpoint
   público com resposta neutra (não distingue CPF errado de código errado),
   limite de 5 tentativas por código e rate limit por CPF+origem e por origem.
3. A resposta traz `credencialPrimeiroAcesso` + `tipoCredencial` + `exigeTrocaNoCliente`:
   - produção: `FIREBASE_CUSTOM_TOKEN` → o cliente chama **`signInWithCustomToken`**
     imediatamente — o custom token **não** é bearer nem ID token;
   - dev: `BEARER_DEV` — já utilizável como bearer.
4. O uid do usuário Firebase é sempre o UUID da conta interna — a identidade externa
   nasce determinística, nunca duplicada.

## 4. Membros vs. papéis privilegiados — a bifurcação de credencial

Restrição real do Firebase: **custom token não aciona o fluxo nativo de MFA**.
Por isso o primeiro acesso bifurca:

- **Membro comum / líder sem ação sensível**: pode seguir apenas com a sessão
  persistida no aparelho (refresh token) + desbloqueio local (biometria). Nunca
  precisa criar senha. Toda a segurança de reentrada é a recuperação operada (§6).
- **SECRETARIA, DIRIGENTE, TESOUREIRO, ADMINISTRACAO, SUPORTE**: precisam
  **vincular credencial compatível com MFA** no cliente (`linkWithCredential` com
  e-mail/senha + verificação de e-mail) e concluir enrollment TOTP. O backend só
  reconhece a concessão privilegiada quando o ID token traz
  `firebase.sign_in_second_factor` — caso contrário toda capacidade privilegiada
  falha com `SEGUNDO_FATOR_EXIGIDO` (gatilho para o step-up, §8).

## 5. Senhas: esquecimento e troca

Só existem para quem vinculou e-mail/senha (privilegiados). Ambos os fluxos são
100% Firebase no cliente — o backend não participa, não expõe endpoint e não
precisa de cópia de segurança: reset/troca revogam refresh tokens no próprio
Firebase, e o backend revalida a conta a cada requisição de qualquer forma.

## 6. Recuperação de acesso (troca/perda de aparelho)

O membro sem senha que perde o aparelho **não** tem self-service — por desenho
institucional, a recuperação é operada e auditada:

1. Titular procura a secretaria, que confirma a identidade presencialmente
   (procedimento operacional, não há o que automatizar).
2. Operador emite código na mesma rota do primeiro acesso — o backend deriva a
   finalidade pela situação da conta: ativa → `RECUPERACAO` (auditado como
   `CODIGO_RECUPERACAO_EMITIDO`); códigos anteriores são invalidados.
3. Titular consome o código na mesma rota pública de ativação. O consumo:
   **revoga todas as sessões no provedor ANTES de emitir a nova credencial** —
   o aparelho perdido morre antes da nova sessão nascer — e reemite custom token
   para o mesmo uid (mesmo usuário Firebase, sem duplicação de conta).
   Evento `RECUPERACAO_CONCLUIDA` em auditoria.
4. Falha do provedor na revogação aborta a operação inteira — recuperação pela
   metade deixaria o aparelho comprometido vivo.

Conta suspensa/encerrada não emite código (`SITUACAO_CONTA_INVALIDA`).

## 7. Ciclo de vida da conta

Estados: `PENDENTE_ATIVACAO → ATIVA ⇄ SUSPENSA`, e `ATIVA|SUSPENSA → ENCERRADA`.

| Operação | Efeito | Reversão |
|---|---|---|
| `POST /contas/{id}/suspensao` | login bloqueado na hora (backend revalida por requisição) + sessões revogadas no provedor | `POST /contas/{id}/reativacao` |
| `POST /contas/{id}/reativacao` | volta a autenticar; **não** emite credencial — se o titular não tiver como entrar, emita recuperação em seguida | — |
| `POST /contas/{id}/encerramento` | definitivo, irreversível pela API; sessões revogadas | não existe |

Regras: toda operação exige MFA do operador + escopo hierárquico sobre o titular
(SECRETARIA/DIRIGENTE/ADMINISTRACAO); **ninguém suspende nem encerra a própria
conta** (autoproteção contra lockout do único administrador); conta pendente não
se encerra — simplesmente não se ativa. Suspensão não restringe a revalidação do
backend: mesmo um ID token válido do Firebase recebe `CONTA_INATIVA` porque a
resolução da conta é por requisição.

## 8. Guia de reação do cliente aos códigos de erro

Toda falha chega no envelope `{erro: {codigo, mensagem, campos?, detalhes?, idRequisicao, instante}}`.
A mensagem é PT-BR amigável e exibível diretamente; o **código** orienta o fluxo:

| Código | Reação esperada do cliente |
|---|---|
| `CREDENCIAL_INVALIDA` | sessão morreu (expirou/revogada): limpar sessão local, ir para entrada; membro sem senha orienta recuperação pela secretaria |
| `NAO_AUTENTICADO` | nenhuma sessão: ir para entrada |
| `CONTA_NAO_HABILITADA` | identidade existe mas sem conta: orientar pré-habilitação pela secretaria |
| `CONTA_INATIVA` | conta suspensa/encerrada: orientar contato com secretaria; não insistir |
| `NAO_AUTORIZADO` | exibir mensagem; não oferecer retry |
| `SEGUNDO_FATOR_EXIGIDO` | **step-up**: abrir fluxo MFA do Firebase (enroll TOTP se primeira vez; senão desafio) e repetir a ação |
| `ATIVACAO_INVALIDA` | tela de ativação: mensagem neutra + contador amigável; orientar secretaria após bloqueio |
| `MUITAS_TENTATIVAS` | backoff obrigatório na UI — desabilitar ação por alguns minutos |
| `VALIDACAO` / `ENTRADA_INVALIDA` | exibir `campos` inline nos formulários (chaves são os nomes do contrato JSON) |
| `CONFLITO` / `SITUACAO_CONTA_INVALIDA` | estado mudou em outra sessão: recarregar dados antes de repetir |
| `ERRO_INTERNO` | mensagem amigável + opção de copiar `idRequisicao` para suporte; retry manual apenas |

## 9. Sessão e refresh no cliente

- ID token expira em ~1h; o SDK Firebase renova automaticamente via refresh token.
- A verificação no backend checa revogação (`verifyIdToken(token, true)`): tokens de
  sessões revogadas falham imediatamente, não na expiração.
- Não persistir nada além do que o SDK persiste; não copiar tokens para storage próprio.

## 10. Decisões registradas

- **Sem `disabled` no Firebase**: suspensão/encerramento revogam refresh tokens mas
  não desabilitam o usuário no provedor. O backend é autoritativo por requisição, o
  que já bloqueia tudo; a revogação mata sessões ativas na hora; e evita o modo de
  falha inconsistente "desabilitado no provedor, ativo no banco".
- **Revogação estrita, não best-effort**: falha do provedor aborta suspensão,
  encerramento e recuperação — operação de segurança não completa pela metade.
  A direção do erro é segura: conta permanece como estava e o operador repete.
- **Reemissão invalida códigos anteriores** — nunca existem dois códigos vivos
  para a mesma conta.
