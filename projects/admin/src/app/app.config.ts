import { ApplicationConfig, ErrorHandler, LOCALE_ID, DEFAULT_CURRENCY_CODE, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import localePtExtra from '@angular/common/locales/extra/pt';
import { routes } from './app.routes';
import { KoinoniaPreset } from './core/theme/koinonia-preset';
import { environment } from '../environments/environment';
import { provideMockDataRepositories } from './core/data/mock-data.providers';
import { IdentityService } from './core/identity/identity.service';
import { MockIdentityService } from './core/identity/mock-identity.service';
import { httpErrorInterceptor } from './core/errors/http-error.interceptor';
import { httpSuccessInterceptor } from './core/errors/http-success.interceptor';
import { AppErrorHandler } from './core/errors/global-error.handler';

registerLocaleData(localePt, 'pt-BR', localePtExtra);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withViewTransitions(), withComponentInputBinding()),
    provideHttpClient(withInterceptors([httpSuccessInterceptor, httpErrorInterceptor])),
    { provide: ErrorHandler, useClass: AppErrorHandler },
    providePrimeNG({
      license: environment.primeUiLicense,
      theme: {
        preset: KoinoniaPreset,
        options: { darkModeSelector: '[data-theme="dark"]' }
      },
      ripple: true
    }),
    ...provideMockDataRepositories(),
    MockIdentityService,
    { provide: IdentityService, useExisting: MockIdentityService },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'BRL' }
  ]
};
