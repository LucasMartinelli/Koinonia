# Observabilidade — Enkomenda

> Reescrito em nov/2026 na migração para arquitetura OpenTelemetry-first.
> Detalhes de taxonomia/configuração: `projects/backend-go/docs/OBSERVABILITY.md`.

## Stack

| Ferramenta            | Onde                      | Finalidade                            |
| --------------------- | ------------------------- | ------------------------------------- |
| OTel Collector        | VPS (`enkomenda-otel-collector`) | Pipeline central vendor-neutral de telemetria |
| OpenTelemetry SDK     | Backend Go                | Traces vendor-neutral (OTLP → collector) |
| zerolog               | Backend Go                | Logs estruturados JSON → stdout → collector (filelog) |
| Prometheus `/metrics` | Backend Go                | Métricas (listener interno :9091 → scrape do collector) |
| New Relic             | Destino OTLP              | Backend de observabilidade atual — recebe tudo via OTLP/HTTP do collector |
| Sentry                | Backend Go, Admin Angular | Error tracking (independente do pipeline) |
| Mixpanel              | Admin Angular             | Product analytics                     |
| GA4                   | Landing, Menu Online      | Web analytics                         |

## Arquitetura (backend)

```
API Go ──traces OTLP/gRPC──▶ OTel Collector ──OTLP/HTTP──▶ New Relic
API Go ──logs JSON stdout──▶ docker json-file ──filelog──▶ collector
API Go ──/metrics :9091────▶ prometheus receiver ──▶ collector
```

**Princípio**: a aplicação nunca fala direto com vendor. Trocar New Relic por
outro backend = editar somente `infra/otel-collector/config.yaml`.
**O agente New Relic foi REMOVIDO da aplicação** (transaction names com path
cru = cardinalidade ilimitada + vazamento de tokens).

## Env vars (backend)

```env
# Tracing
OTEL_ENABLED=true
OTEL_EXPORTER_OTLP_ENDPOINT=otel-collector:4317
OTEL_TRACES_SAMPLE_RATE=1.0

# Logging
LOG_LEVEL=info
LOG_FORMAT=json
LOG_REQUESTS=errors
LOG_SLOW_MS=500

# Métricas — listener interno sem auth, somente rede docker
METRICS_PORT=9091

# Versão da build — em logs e traces
GIT_SHA=<sha do deploy>

# New Relic — alimenta o COLLECTOR, não a API
NEW_RELIC_LICENSE_KEY=xxx
```

## Sentry

### Backend (Go)

**Init**: `cmd/api/main.go` | **Captura**:
- panics via `sentryhttp` (Repanic) + recoverer customizado
- **erros operacionais 5xx** via `HandleServiceError` (`pkg/response/error_handler.go`)
  com fingerprint `error_code + method + route` — não depende mais só de panic
- scope enriquecido com `user_id`/`tenant_id` nos middlewares de auth/tenant

### Admin (Angular)

**Init**: `src/main.ts` → `initSentry()` | **Arquivo**: `src/app/analytics/sentry.ts`

## Métricas da API

Famílias principais (ver `internal/metrics/metrics.go`):
`http_requests_total`, `http_request_duration_seconds` (por route pattern),
`db_queries_total` (por query SQLC), pool pgx, `entitlement_failopen_total`,
`external_dependency_duration_seconds`, `webhook_events_total`,
`business_events_total`, `worker_runs_total`, `push_deliveries_total`,
`emails_sent_total`.

**Scrape**: produção usa o listener interno `METRICS_PORT` (rede docker);
o `/metrics` da API principal segue protegido por super admin para acesso manual.

## Estado operacional

- `otel-collector` sobe no profile production do `docker-compose.yml` — deploy
  sobe junto da API (`deploy-backend.yml`)
- `newrelic-infra` (monitoramento de HOST) permanece desligado por decisão de
  custo — override com `replicas: 0`; para ligar, remova o override
- fluent-bit foi REMOVIDO (nov/2026) — substituído pelo receiver filelog do collector
- `docker-compose.observability.yml` é legado e não faz parte do runtime

## Arquivos Relacionados

| Arquivo                                                | Descrição                      |
| ------------------------------------------------------ | ------------------------------ |
| `projects/backend-go/internal/observability/`          | Bootstrap logging + tracing OTel |
| `projects/backend-go/internal/middleware/request_logger.go` | Middleware unificado (logs+traces+métricas) |
| `projects/backend-go/infra/otel-collector/config.yaml` | Pipeline do collector          |
| `projects/backend-go/docs/OBSERVABILITY.md`            | Taxonomia completa de logs     |
| `projects/admin/src/app/analytics/`                    | Sentry + Mixpanel frontend     |
