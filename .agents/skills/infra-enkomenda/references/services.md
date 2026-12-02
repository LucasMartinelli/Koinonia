

# Serviços Auxiliares — Enkomenda

## Firebase Authentication

**Console**: https://console.firebase.google.com
**Autenticação**: Firebase Auth (Google + Email/Senha)

### Configuração Backend

```env
FIREBASE_CREDENTIALS_FILE=/app/firebase-credentials.json
```

### Arquivos

| Arquivo                                | Descrição                           |
| -------------------------------------- | ----------------------------------- |
| `firebase-credentials.json`            | Service Account Key (não commitar!) |
| `internal/auth/firebase_client.go`     | Cliente Firebase Admin SDK          |
| `internal/middleware/firebase_auth.go` | Validação de tokens                 |

## Comandos Úteis

```bash
# Todos os serviços
docker compose --profile production ps

# Telemetria
docker logs enkomenda-newrelic-infra --tail 100
docker logs enkomenda-fluent-bit --tail 100
```
