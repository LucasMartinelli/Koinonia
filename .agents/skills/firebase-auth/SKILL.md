---
name: firebase-auth
description: Firebase Authentication conventions for the Enkomenda monorepo. Use when working on auth flows, Firebase Admin SDK integration, or auth-related troubleshooting.
argument-hint: <project-or-file>
---

# Firebase Authentication — Enkomenda

## Informações Gerais

| Atributo     | Valor                               |
| ------------ | ----------------------------------- |
| Console      | https://console.firebase.google.com |
| Providers    | Google, Email/Password              |
| SDK Backend  | Firebase Admin SDK (Go)             |
| SDK Frontend | Firebase JS SDK                     |

## Fluxo de Autenticação

### Google Login

```
1. Frontend → Firebase SDK → signInWithPopup(GoogleAuthProvider)
2. Google OAuth → Firebase → ID Token retornado
3. Frontend → API requests com header Authorization: Bearer {idToken}
4. Backend → Firebase Admin SDK → verifyIDToken()
5. Backend → Upsert usuário → Retorna dados do usuário + tenants
```

### Email/Senha

```
1. Cadastro: createUserWithEmailAndPassword() → sendEmailVerification()
2. Login: signInWithEmailAndPassword() (requer email verificado)
3. Forgot Password: sendPasswordResetEmail()
```

**Token**: Firebase ID Token | Header: `Authorization: Bearer {idToken}` | Expira: 1h (auto-refresh)

## Configuração Firebase Console

### Authentication > Sign-in method

| Provider       | Status        | Configuração             |
| -------------- | ------------- | ------------------------ |
| Google         | ✅ Ativado    | Web client ID do projeto |
| Email/Password | ✅ Ativado    | -                        |
| Email link     | ❌ Desativado | -                        |

### Authorized domains

- `localhost`
- `app.enkomenda.com.br`
- `admin.enkomenda.com.br`

## Variáveis de Ambiente

### Backend (.env)

```env
FIREBASE_CREDENTIALS_FILE=./firebase-credentials.json
```

### Frontend (environment.ts)

```typescript
firebase: {
  apiKey: 'AIza...',
  authDomain: 'enkomenda-xxx.firebaseapp.com',
  projectId: 'enkomenda-xxx',
  storageBucket: 'enkomenda-xxx.appspot.com',
  messagingSenderId: '123456789',
  appId: '1:123456789:web:abc...'
}
```

## Arquivos Principais

### Backend

| Arquivo                                | Descrição                           |
| -------------------------------------- | ----------------------------------- |
| `firebase-credentials.json`            | Service Account Key (não commitar!) |
| `internal/auth/firebase_client.go`     | Cliente Firebase Admin SDK          |
| `internal/middleware/firebase_auth.go` | Middleware de validação             |
| `internal/handlers/auth_handler.go`    | Handler `/api/auth/me`              |

### Frontend (Admin/Backoffice)

| Arquivo                                  | Descrição                     |
| ---------------------------------------- | ----------------------------- |
| `core/auth/firebase.config.ts`           | Configuração lazy do Firebase |
| `core/services/firebase-auth.service.ts` | Serviço de autenticação       |
| `core/interceptors/auth.interceptor.ts`  | Injeta Bearer token           |

## GitHub Secrets

| Secret                 | Descrição                    |
| ---------------------- | ---------------------------- |
| `FIREBASE_CREDENTIALS` | Service Account Key (base64) |

## Troubleshooting

| Erro                                 | Solução                                                                     |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `auth/unauthorized-domain`           | Adicionar domínio em Firebase Console > Authentication > Authorized domains |
| `auth/popup-closed-by-user`          | Popup foi fechado. Tente novamente                                          |
| `auth/email-not-verified`            | Enviar novo email de verificação                                            |
| 401 em requests                      | Token expirado. Frontend deve fazer refresh automático                      |
| `Firebase ID token has been revoked` | Usuário fez logout em outro dispositivo                                     |

## Referências

- [Firebase Auth Web](https://firebase.google.com/docs/auth/web/start)
- [Firebase Admin Go](https://firebase.google.com/docs/admin/setup#go)
- [Verify ID Tokens](https://firebase.google.com/docs/auth/admin/verify-id-tokens)
