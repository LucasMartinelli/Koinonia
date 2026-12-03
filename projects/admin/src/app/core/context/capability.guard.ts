import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AppContextService } from './app-context.service';
import { Capability } from '../models';

export const capabilityGuard: CanActivateFn = route => {
  const capability = route.data['capability'] as Capability | undefined;
  const context = inject(AppContextService);
  if (!capability || context.hasCapability(capability)) return true;
  return inject(Router).createUrlTree(['/gestao/sem-acesso'], { queryParams: { from: route.routeConfig?.path ? `/gestao/${route.routeConfig.path}` : '/gestao' } });
};
