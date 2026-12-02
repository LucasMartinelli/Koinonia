

# GitHub Secrets — Enkomenda

Configurar em: **GitHub Repo > Settings > Secrets and variables > Actions**

Inventário completo do que cada workflow consome. Manter sincronizado —
documentação de secrets desatualizada é como nasce drift entre CI e produção.

## Secrets — Backend deploy (`deploy-backend.yml`)

| Nome | Descrição | Como obter |
| ---- | --------- | ---------- |
| `VPS_HOST` | IP/hostname da VPS Hostinger | Painel Hostinger |
| `VPS_USER` | Usuário SSH de deploy | Configuração da VPS |
| `VPS_SSH_KEY` | Chave privada SSH (par autorizado na VPS) | `ssh-keygen`, par vai em `authorized_keys` |
| `VPS_SSH_PORT` | Porta SSH (opcional — default 22) | Configuração da VPS |
| `PROJECT_PATH` | Caminho raiz do projeto na VPS (ex: `/root/enkomenda`) | Estrutura da VPS |
| `POSTGRES_USER` | Usuário do banco | Definido na primeira instalação |
| `POSTGRES_PASSWORD` | Senha do banco | Gerado na primeira instalação |
| `POSTGRES_DB` | Nome do banco | Definido na primeira instalação |
| `DATABASE_URL` | URL completa de conexão (`postgres://...`) | Montada a partir das credenciais |
| `SUPER_ADMIN_EMAILS` | Emails super admin (separados por vírgula) | Definição de negócio |
| `SENTRY_DSN` | DSN Sentry do backend | sentry.io > Project > Settings > Client Keys |
| `FIREBASE_SERVICE_ACCOUNT` | JSON da service account Firebase | Firebase Console > Project Settings > Service Accounts |
| `SMTP_USER` | Usuário SMTP (SES) | AWS SES > SMTP credentials |
| `SMTP_PASSWORD` | Senha SMTP | AWS SES > SMTP credentials |
| `STRIPE_SECRET_KEY` | Chave secreta Stripe (live) | Stripe Dashboard > Developers > API keys |
| `STRIPE_WEBHOOK_SECRET` | Signing secret do webhook | Stripe Dashboard > Developers > Webhooks |
| `R2_ACCOUNT_ID` | Account ID Cloudflare R2 | Cloudflare > R2 > Manage API tokens |
| `R2_ACCESS_KEY_ID` | Access key R2 | Cloudflare > R2 > Manage API tokens |
| `R2_SECRET_ACCESS_KEY` | Secret key R2 | Cloudflare > R2 > Manage API tokens |
| `R2_BUCKET_NAME` | Bucket R2 (opcional — compose tem default) | Cloudflare R2 |
| `R2_PUBLIC_URL` | URL pública do bucket/CDN de imagens | Cloudflare R2 ou domínio customizado |

O deploy **falha rápido** se algum desses estiver ausente — validação pré-flight
antes de tocar na VPS.

## Secrets — Frontend deploy (`frontend-ci.yml`)

| Nome | Descrição | Como obter |
| ---- | --------- | ---------- |
| `CLOUDFLARE_API_TOKEN` | Token com permissão **Cloudflare Pages:Edit** | Cloudflare > My Profile > API Tokens |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID Cloudflare | Dashboard Cloudflare (sidebar direita) |

## Secrets — Android release (`admin-android-release.yml`)

Nenhum configurado ainda — o workflow degrada graciosamente (build não
assinado, sem upload). Para releases reais:

| Nome | Descrição | Como obter |
| ---- | --------- | ---------- |
| `ANDROID_KEYSTORE_BASE64` | Keystore de upload em base64 | `base64 -i upload-keystore.jks` |
| `ANDROID_KEY_ALIAS` | Alias da chave de upload | `keytool -list -keystore upload-keystore.jks` |
| `ANDROID_KEYSTORE_PASSWORD` | Senha do keystore | Cofre de senhas da equipe |
| `ANDROID_KEY_PASSWORD` | Senha da chave | Cofre de senhas da equipe |
| `GOOGLE_SERVICES_JSON` | `google-services.json` de produção em base64 — **sem ele o bundle sai sem push e sem login Google nativo** (build falha se `upload_to_play=true`) | `base64 -i google-services.json` (arquivo na raiz do repo local, gitignored — origem: Firebase console > project enkomenda-prod > app Android) |
| `PLAY_SERVICE_ACCOUNT_JSON` | Service account Google Play (JSON completo) | Play Console > Setup > API access |
| `SENTRY_AUTH_TOKEN` | Token Sentry para upload de sourcemaps | sentry.io > Settings > Auth Tokens |
| `SENTRY_ORG` | Slug da org Sentry | URL do sentry.io |
| `SENTRY_PROJECT` | Slug do projeto mobile no Sentry | sentry.io |

## Variables (valores públicos)

| Nome | Valor padrão | Descrição |
| ---- | ------------ | --------- |
| `PORT` | `8080` | Porta da API no container |
| `BASE_DOMAIN` | `enkomenda.com.br` | Domínio base |
| `CACHE_TTL_MINUTES` | `15` | TTL de cache server-side |
| `FRONTEND_URLS` | lista separada por vírgula | Origens CORS permitidas |

> ⚠️ A variable `ENV` existe com valor `development` mas **não é mais consumida** —
> o deploy hardcoda `ENV=production` de propósito (o fallback anterior deixou
> produção rodando em modo debug por meses). Pode ser removida do painel.

## Secrets legados (candidatos a remoção)

Existem no painel mas não são mais referenciados por nenhum workflow:
`ZITADEL_*` (8 secrets — migração para Firebase concluída), `JWT_SECRET`,
`GOOGLE_CLIENT_SECRET`, `GRAFANA_ADMIN_PASSWORD`, `SSH_PORT` (substituído por
`VPS_SSH_PORT`), `GHCR_TOKEN`/`GHCR_USERNAME` (deploy usa `GITHUB_TOKEN` efêmero).

`NEW_RELIC_LICENSE_KEY` **não existe** e não é necessário: observabilidade
New Relic/Fluent Bit está desligada por decisão do dono (`replicas: 0` no
override de produção).

## Rotação

- `VPS_SSH_KEY`: gerar novo par, autorizar na VPS, atualizar secret, revogar antiga
- `STRIPE_*`: rotacionar no dashboard Stripe e atualizar secrets — sem janela de downtime se feito antes de revogar
- `CLOUDFLARE_API_TOKEN`: rotacionar a cada 90 dias ou em suspeita de vazamento
