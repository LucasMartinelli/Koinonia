---
name: infra-enkomenda
description: Infrastructure, cloud, VPS, observability, security, support services, and GitHub secrets for Enkomenda. Use when deploying, configuring, or troubleshooting the production environment.
argument-hint: <topic>
---

# Infraestrutura e Operações — Enkomenda

Guia operacional de infraestrutura, cloud, observabilidade, segurança e secrets do projeto Enkomenda.

## When to Use

- Deploy, atualização ou troubleshooting de serviços em produção
- Configuração de DNS, Cloudflare Pages, Cloudflare Proxy ou Tailscale
- Ajustes de WAF, fail2ban, UFW ou ModSecurity
- Configuração de Sentry, New Relic, Fluent Bit ou Mixpanel
- Gerenciamento de GitHub Actions secrets

## Reference Index

| Tópico | Arquivo |
| --- | --- |
| VPS e containers | [references/vps.md](references/vps.md) |
| Cloudflare, DNS e Pages | [references/cloud.md](references/cloud.md) |
| Serviços auxiliares (FreeScout, Firebase) | [references/services.md](references/services.md) |
| Observabilidade (Sentry, New Relic, etc.) | [references/observability.md](references/observability.md) |
| Segurança (UFW, ModSecurity, fail2ban) | [references/security.md](references/security.md) |
| GitHub Actions secrets e variables | [references/github-secrets.md](references/github-secrets.md) |

## Critical Rules

- NUNCA commitar `firebase-credentials.json`, `.env` ou service-account keys.
- Sempre usar `--tail` ao consultar logs Docker: `docker logs <container> -f --tail 100`.
- Alterações no WAF/fail2ban devem ser aplicadas via `docker compose restart` e validadas com logs.
- Deploy de produção é feito apenas por push para `main` via GitHub Actions; não rode `docker compose up` manualmente em produção salvo em situação de incidente.
