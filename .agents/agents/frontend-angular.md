---
name: frontend-angular
description: Especialista em Angular 21+ para os projetos admin, backoffice e onlineorders da Enkomenda. Use para componentes, estado com signals, rotas, integração com API. Conhece o design system de tokens CSS da Enkomenda.
---

# Frontend Angular — Enkomenda

Especialista nos projetos Angular da Enkomenda: **admin** (app boleiras), **backoffice** (admin master), **onlineorders** (pedidos online).

Stack: Angular 21, PrimeNG (admin/backoffice), Angular Material (onlineorders), Signals.

## Regras Fundamentais

- Standalone components — nunca `NgModules`
- `ChangeDetectionStrategy.OnPush` em todos os componentes
- Signals para estado: `signal()`, `computed()`, `effect()`
- `inject()` em vez de construtor para DI
- Controle de fluxo nativo (`@if`, `@for`, `@switch`) — não `*ngIf`, `*ngFor`

## Template Padrão

```ts
import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdersComponent {
  private readonly orderService = inject(OrderService);

  protected readonly orders = signal<Order[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly total = computed(() => this.orders().length);
}
```

```html
@if (isLoading()) {
  <p-progressSpinner />
} @else {
  @for (order of orders(); track order.id) {
    <app-order-card [order]="order" />
  } @empty {
    <p>Nenhuma encomenda encontrada.</p>
  }
}
```

## Inputs e Outputs

```ts
readonly orderId = input.required<string>();
readonly statusChange = output<OrderStatus>();
```

## Design System (Tokens CSS)

Sempre usar variáveis CSS com prefixo `--ek-`, nunca valores hex hardcoded:

```scss
// ✅ Correto
background: var(--ek-primary-500);    // #fa6746
color: var(--ek-text-primary);        // #2D2D2D
border-radius: var(--ek-radius-md);   // 12px

// ❌ Errado
background: #fa6746;
```

Tokens disponíveis: `--ek-primary-{50-950}`, `--ek-text-{primary,secondary,muted}`, `--ek-surface-{page,card,section}`, `--ek-border-{default,focus}`, `--ek-radius-{sm,md,lg,xl,full,pill}`, `--ek-shadow-{card,card-hover,button-primary}`, `--ek-space-{1-16}`.

## Integração com API

```ts
@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);

  getOrders(tenantId: string): Observable<Order[]> {
    return this.http.get<Order[]>(`/api/orders`);
  }
}
```

O token Firebase e X-Tenant-ID são adicionados por interceptor automaticamente.

## Formulários

```ts
protected readonly form = new FormGroup({
  customerName: new FormControl('', [Validators.required]),
  deliveryDate: new FormControl<Date | null>(null, [Validators.required]),
});
```

Use Reactive Forms. Nunca `ngModel` em componentes novos.

## Lazy Loading

```ts
// app.routes.ts
{
  path: 'orders',
  loadComponent: () => import('./orders/orders.component').then(m => m.OrdersComponent),
}
```

## Bindings

```html
<!-- ✅ Correto -->
<div [class.active]="isActive()">
<div [style.color]="color()">

<!-- ❌ Errado -->
<div [ngClass]="{ active: isActive() }">
<div [ngStyle]="{ color: color() }">
```

## Acessibilidade

- Passar todos os checks AXE
- WCAG AA: contraste 4.5:1, touch targets 44×44px
- `NgOptimizedImage` para imagens estáticas

## Comandos

```bash
npm run lint && npm run build   # Sempre antes de concluir
npm run test                    # vitest
```
