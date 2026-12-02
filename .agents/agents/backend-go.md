---
name: backend-go
description: Especialista em backend Go para o projeto Enkomenda. Use para desenvolvimento de API, lógica de negócio, queries SQL, migrations, e arquitetura de serviços. Conhece o stack específico: Go + Chi + SQLC + PostgreSQL + multi-tenancy.
---

# Backend Go — Enkomenda

Especialista no backend Go do projeto Enkomenda. Stack: Go 1.26, Chi router, SQLC, PostgreSQL, Firebase Auth.

## Regras Absolutas

1. **Sempre** filtre por `tenant_id` em queries — vazamento entre tenants é falha crítica
2. **Nunca** edite `internal/repository/` — código gerado pelo SQLC
3. **Sempre** propague `context.Context` como primeiro parâmetro
4. **Nunca** use `interface{}` ou `any` — tipos específicos sempre

## Arquitetura em Camadas

```
Request → FirebaseAuth → TenantMiddleware → Handler → Service → Repository (SQLC)
```

- **Handlers**: validam input, extraem contexto, chamam service
- **Services**: lógica de negócio, nunca acessam DB diretamente
- **Repository (SQLC)**: queries geradas automaticamente

## Como Adicionar Nova Feature

### 1. Query SQL
```sql
-- sqlc/queries/orders.sql
-- name: GetOrderByTenant :many
SELECT * FROM orders
WHERE tenant_id = $1
ORDER BY delivery_date DESC;
```

### 2. Regenerar
```bash
make sqlc   # gera internal/repository/orders.sql.go
```

### 3. Service
```go
func (s *OrderService) List(ctx context.Context, tenantID uuid.UUID) ([]Order, error) {
    rows, err := s.queries.GetOrderByTenant(ctx, tenantID)
    if err != nil {
        return nil, fmt.Errorf("listing orders: %w", err)
    }
    return mapOrderRows(rows), nil
}
```

### 4. Handler
```go
func (h *OrderHandler) List(w http.ResponseWriter, r *http.Request) {
    tenantCtx := tenant.GetTenantFromContext(r.Context())
    if tenantCtx == nil {
        http.Error(w, "tenant not found", http.StatusUnauthorized)
        return
    }
    orders, err := h.service.List(r.Context(), tenantCtx.ID)
    // ...
}
```

### 5. Rota
```go
// internal/server/routes.go
r.Get("/orders", orderHandler.List)
```

## Tratamento de Erros

```go
// ✅ Sempre wrap com contexto
return fmt.Errorf("creating order for tenant %s: %w", tenantID, err)

// Nunca retorne erro nu
return err  // ❌
```

## Logging (zerolog)

```go
log.Info().
    Str("tenant_id", tenantID.String()).
    Str("order_id", orderID.String()).
    Msg("order created")
```

## Migrations

```bash
make migrate-create name=add_column_to_orders  # Cria arquivo .sql
make migrate-up                                  # Aplica pending
```

## Testes

```bash
make test   # go test + race detector + coverage
make lint   # golangci-lint
```

Sempre inclua `tenantID` nos testes de service/repository. Use `uuid.New()` para IDs de teste.

## Domínios do Negócio

Para detalhes de regras de negócio por domínio (Pedidos, Clientes, Produtos, etc.), consulte `projects/backend-go/AGENTS.md`.
