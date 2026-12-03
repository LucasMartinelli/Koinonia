import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppContextService } from './app-context.service';

/**
 * Guarda de sessão simulada: redireciona para /entrar quando não autenticado.
 * Isto é UX de demonstração — a autenticação real será verificada no servidor.
 */
export const authGuard: CanActivateFn = () => {
  const context = inject(AppContextService);
  const router = inject(Router);
  if (context.session() === 'autenticado') return true;
  const motivo = context.session() === 'expirada' ? 'expirada' : 'anon';
  return router.createUrlTree(['/entrar'], { queryParams: { motivo } });
};
