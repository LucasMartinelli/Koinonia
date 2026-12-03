import { Injectable, signal } from '@angular/core';

export interface Toast {
  id: number;
  kind: 'success' | 'error' | 'info';
  message: string;
}

/** Feedback central de mutações/erros da simulação. Na implementação real, traduz respostas da API em mensagens consistentes. */
@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private counter = 0;
  readonly toasts = signal<Toast[]>([]);

  success(message: string): void {
    this.push('success', message);
  }

  error(message: string): void {
    this.push('error', message);
  }

  info(message: string): void {
    this.push('info', message);
  }

  dismiss(id: number): void {
    this.toasts.update(items => items.filter(item => item.id !== id));
  }

  private push(kind: Toast['kind'], message: string): void {
    const id = ++this.counter;
    this.toasts.update(items => [...items.slice(-2), { id, kind, message }]);
    setTimeout(() => this.dismiss(id), 4500);
  }
}
