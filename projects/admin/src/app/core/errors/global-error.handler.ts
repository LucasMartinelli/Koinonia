import { ErrorHandler, Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FeedbackService } from '../feedback/feedback.service';
import { ErrorReporter } from './error-reporter';
import { createErrorReference } from './app-error';

@Injectable()
export class AppErrorHandler implements ErrorHandler {
  private readonly feedback = inject(FeedbackService);
  private readonly reporter = inject(ErrorReporter);

  handleError(error: unknown): void {
    const referencia = createErrorReference();
    this.reporter.capture(error, 'erro não tratado', referencia);

    // Erros HTTP passam pelo interceptor, que decide o momento correto de notificar.
    if (error instanceof HttpErrorResponse || (typeof error === 'object' && error !== null && (error as { name?: unknown }).name === 'TimeoutError')) {
      return;
    }

    this.feedback.error('Ocorreu um erro inesperado nesta tela. Recarregue ou tente novamente.', {
      title: 'Erro inesperado',
      reference: referencia,
      dedupeKey: 'erro-nao-tratado'
    });
  }
}
