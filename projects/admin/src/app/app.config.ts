import { ApplicationConfig, LOCALE_ID, DEFAULT_CURRENCY_CODE, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { providePrimeNG } from 'primeng/config';
import { MessageService, ConfirmationService } from 'primeng/api';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import localePtExtra from '@angular/common/locales/extra/pt';
import { routes } from './app.routes';
import { KoinoniaPreset } from './core/theme/koinonia-preset';
import { environment } from '../environments/environment';
import { GestaoDataRepository } from './core/data/gestao-data.repository';
import { MockDataService } from './core/data/mock-data.service';

registerLocaleData(localePt, 'pt-BR', localePtExtra);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes, withViewTransitions(), withComponentInputBinding()),
    providePrimeNG({
      license: environment.primeUiLicense,
      theme: {
        preset: KoinoniaPreset,
        options: { darkModeSelector: '[data-theme="dark"]' }
      },
      ripple: true
    }),
    MessageService,
    ConfirmationService,
    MockDataService,
    { provide: GestaoDataRepository, useExisting: MockDataService },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'BRL' }
  ]
};
