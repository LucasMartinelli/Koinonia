
# Infraestrutura VPS — Enkomenda

## Servidor Produção

|| Info     | Valor          |
|| -------- | -------------- |
|| IP       | 147.79.111.118 |
|| Provider | Hostinger      |
|| RAM      | ~4GB           |
|| OS       | Debian 13      |

```bash
ssh root@147.79.111.118
cd ~/enkomenda/projects/backend-go  # Docker Compose do backend
cd ~/vps-gateway                    # Docker Compose do gateway
```

## Containers em Produção

| Container                | Imagem                        | Objetivo                      |
| ------------------------ | ----------------------------- | ----------------------------- |
| encomendas-api           | backend-go-api                | API Go principal              |
| encomendas-postgres      | postgres:18.6-alpine          | Banco principal               |
| enkomenda-newrelic-infra | newrelic/infrastructure       | Telemetria de infra           |
| enkomenda-fluent-bit     | fluent/fluent-bit             | Forward de logs Docker        |
| vps-gateway-nginx        | vps-gateway                   | Reverse proxy + WAF (gateway) |
| vps-gateway-fail2ban     | crazymax/fail2ban             | Proteção brute force (gateway)|

> O nginx e o fail2ban foram movidos para o repositório `nortelli-solucoes/vps-gateway`.

## Docker Compose Files

| Arquivo                                    | Conteúdo                                                |
| ------------------------------------------ | ------------------------------------------------------- |
| `projects/backend-go/docker-compose.yml`   | Core: api, postgres, New Relic, Fluent Bit              |
| `~/vps-gateway/docker-compose.yml`         | Gateway: nginx, fail2ban, logrotate                     |
| `docker-compose.override.yml`              | Dev local: overrides locais                             |

## Comandos Docker

```bash
# Status
docker ps
docker stats --no-stream

# Logs (SEMPRE usar --tail)
docker logs encomendas-api -f --tail 100
docker logs vps-gateway-nginx -f --tail 100
docker logs vps-gateway-fail2ban -f --tail 100

# Restart serviço específico (preferir)
docker compose restart api
docker compose -f ~/vps-gateway/docker-compose.yml restart nginx

# Backend
cd ~/enkomenda/projects/backend-go
docker compose --profile production up -d

# Gateway
cd ~/vps-gateway
docker compose up -d
```

## Logs Úteis

```bash
# API
docker logs encomendas-api -f --tail 100

# Fluent Bit
docker logs enkomenda-fluent-bit --tail 100

# New Relic Infra
docker logs enkomenda-newrelic-infra --tail 100

# Nginx erros
docker exec vps-gateway-nginx cat /var/log/nginx/error.log

# ModSecurity (bloqueios WAF)
docker exec vps-gateway-nginx tail -100 /var/log/nginx/modsecurity_audit.log

# Fail2ban
docker exec vps-gateway-fail2ban fail2ban-client status
```

## DNS Resolver Nginx

Nginx usa `resolver 127.0.0.11 valid=10s` para re-resolver DNS dinamicamente.
Após rebuild da API, aguarde ~10s ou execute `docker compose -f ~/vps-gateway/docker-compose.yml restart nginx`.

## Redes Docker

- `encomendas-network`: rede bridge interna do compose do backend.
- `vps-gateway`: rede externa compartilhada entre o gateway e todos os projetos.

## ⚠️ Regras Críticas

**NUNCA:**

- Executar `docker compose down` sem `--profile production`
- Alterar `.env` ou `docker-compose.yml` sem backup primeiro
- Rodar migrations sem confirmação do usuário
- Reiniciar todos os containers sem necessidade

**SEMPRE:**

- Usar `--tail` para limitar output de logs
- Fazer backup antes de alterações (`cp arquivo arquivo.bak`)
- Preferir restart de serviço específico ao invés de completo
- VPS tem recursos limitados (~4GB RAM)
