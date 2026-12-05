import { HttpContextToken, HttpEventType, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { FeedbackService } from '../feedback/feedback.service';

/** Use quando a tela precisa de uma confirmação contextual em vez do toast automático da API. */
export const SKIP_SUCCESS_FEEDBACK = new HttpContextToken<boolean>(() => false);

/**
 * Confirmações automáticas de mutação quando a API usa envelope com meta.mensagem.
 * O contrato de erro do backend já é `erro.*`; este interceptor aceita meta em PT/EN para não acoplar a UI ao formato final de sucesso.
 */
export const httpSuccessInterceptor: HttpInterceptorFn = (req, next) => {
  const feedback = inject(FeedbackService);
  return next(req).pipe(
    tap(event => {
      if (event.type !== HttpEventType.Response || req.context.get(SKIP_SUCCESS_FEEDBACK)) return;
      if (req.method === 'GET' || req.method === 'HEAD' || !event.ok) return;
      const body = typeof event.body === 'object' && event.body !== null ? event.body as Record<string, unknown> : undefined;
      const meta = typeof body?.['meta'] === 'object' && body['meta'] !== null ? body['meta'] as Record<string, unknown> : undefined;
      const message = readMessage(meta?.['mensagem']) ?? readMessage(meta?.['message']) ?? (body?.['sucesso'] === true ? readMessage(body['mensagem']) : undefined);
      if (message) feedback.success(message);
    })
  );
};

function readMessage(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined;
}
