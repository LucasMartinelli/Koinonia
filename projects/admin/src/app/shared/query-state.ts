import { effect } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

/** Lê parâmetros multivalorados serializados com `|` sem confundir valores simples com arrays vazios. */
export function arrayQueryParam(value: string | null): string[] {
  return value?.split('|').filter(Boolean) ?? [];
}

/** Serializa arrays multivalorados apenas quando há itens; arrays vazios saem da URL. */
export function arrayQueryValue(values: readonly string[]): string | null {
  return values.length ? values.join('|') : null;
}

/** Serializa paginação zero-based interna como página 1-based compartilhável. */
export function pageQueryValue(page: number): string | null {
  return page > 0 ? String(page + 1) : null;
}

export function pageQueryParam(value: string | null): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 1 ? Math.floor(parsed) - 1 : 0;
}

/**
 * Mantém o estado de uma listagem compartilhável na URL sem criar loop de navegação.
 * O efeito reage apenas aos signals lidos em `state`; `route.snapshot` só é usado para
 * comparar a serialização desejada com a URL vigente antes de navegar.
 */
export function syncQueryState(
  route: ActivatedRoute,
  router: Router,
  state: () => Record<string, string | null>
): void {
  effect(() => {
    const next = state();
    const current = route.snapshot.queryParamMap;
    const queryParams: Record<string, string | null> = {};
    let changed = false;

    for (const [key, value] of Object.entries(next)) {
      const normalized = value?.trim() ? value : null;
      queryParams[key] = normalized;
      if ((current.get(key) ?? null) !== normalized) changed = true;
    }

    if (!changed) return;
    void router.navigate([], {
      relativeTo: route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  });
}
