import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { FeedbackService } from '../feedback/feedback.service';
import { normalizeApiError } from './app-error';

/** Use em chamadas cujo componente assumirá integralmente a apresentação do erro. */
export const SKIP_ERROR_FEEDBACK = new HttpContextToken<boolean>(() => false);

/**
 * Fronteira de feedback HTTP: falhas de infraestrutura e sessão expirada são globais;
 * erros de negócio/validação continuam propagados para a tela decidir com FeedbackService.apiError().
 */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  const feedback = inject(FeedbackService);
  return next(req).pipe(
    catchError(error => {
      const parsed = normalizeApiError(error);
      const publicFlow = req.url.includes('/publico/');
      const global = parsed.kind === 'network' || parsed.kind === 'server' || (parsed.kind === 'unauthorized' && !publicFlow);

      if (global && !req.context.get(SKIP_ERROR_FEEDBACK)) {
        feedback.error(parsed.message, {
          title: parsed.kind === 'unauthorized' ? 'Sessão expirada' : 'Falha de comunicação',
          code: parsed.codigo,
          reference: parsed.referencia,
          dedupeKey: `${parsed.kind}:${parsed.status}:${parsed.message}`
        });
      }
      return throwError(() => error);
    })
  );
};
