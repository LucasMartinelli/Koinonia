import { Injectable, signal } from '@angular/core';
import { firstFieldMessage, isInfrastructureError, normalizeApiError } from '../errors/app-error';

export type ToastKind = 'success' | 'error' | 'info' | 'warn';

export interface ToastAction {
  label: string;
  run: () => void;
}

export interface FeedbackOptions {
  title?: string;
  durationMs?: number;
  sticky?: boolean;
  action?: ToastAction;
  code?: string;
  reference?: string;
  dedupeKey?: string;
  dedupeMs?: number;
}

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  message: string;
  createdAt: number;
  durationMs: number;
  sticky: boolean;
  action?: ToastAction;
  code?: string;
  reference?: string;
}

interface ToastTimer {
  timeout?: ReturnType<typeof setTimeout>;
  remainingMs: number;
  startedAt: number;
}

/** Serviço central de feedback efêmero. Erros de validação de formulário continuam inline; este serviço é para resultado de ações e falhas globais. */
@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly items = signal<Toast[]>([]);
  readonly toasts = this.items.asReadonly();

  private nextId = 1;
  private readonly timers = new Map<number, ToastTimer>();
  private readonly recent = new Map<string, number>();
  private readonly maxVisible = 4;

  success(message: string, options: FeedbackOptions = {}): number | undefined {
    return this.notify('success', message, options);
  }

  error(message: string, options: FeedbackOptions = {}): number | undefined {
    return this.notify('error', message, options);
  }

  info(message: string, options: FeedbackOptions = {}): number | undefined {
    return this.notify('info', message, options);
  }

  warn(message: string, options: FeedbackOptions = {}): number | undefined {
    return this.notify('warn', message, options);
  }

  warning(message: string, options: FeedbackOptions = {}): number | undefined {
    return this.warn(message, options);
  }

  /**
   * Apresenta erro de negócio/validação no contexto da ação. Falhas de infraestrutura
   * retornam undefined porque o interceptor HTTP já é o dono do feedback global.
   */
  apiError(error: unknown, fallback: string, options: FeedbackOptions = {}): number | undefined {
    const parsed = normalizeApiError(error, fallback);
    if (isInfrastructureError(parsed)) return undefined;
    const validation = parsed.kind === 'validation' ? firstFieldMessage(parsed.campos) : undefined;
    const message = validation ?? parsed.message ?? fallback;
    return this.error(message, {
      title: options.title ?? (parsed.kind === 'validation' ? 'Revise os dados' : 'Não foi possível concluir'),
      code: parsed.codigo,
      reference: parsed.referencia,
      dedupeKey: options.dedupeKey ?? `api:${parsed.kind}:${parsed.codigo ?? 'sem-codigo'}:${message}`,
      ...options
    });
  }

  validationError(campos: Record<string, string[]>, fallback: string, options: FeedbackOptions = {}): number | undefined {
    return this.error(firstFieldMessage(campos) ?? fallback, {
      title: 'Revise os dados',
      dedupeKey: `validacao:${JSON.stringify(campos)}`,
      ...options
    });
  }

  notify(kind: ToastKind, message: string, options: FeedbackOptions = {}): number | undefined {
    const text = message.trim();
    if (!text) return undefined;
    const now = Date.now();
    const dedupeMs = options.dedupeMs ?? 3000;
    const key = options.dedupeKey ?? `${kind}:${options.title ?? ''}:${text}`;
    this.pruneRecent(now);
    if ((this.recent.get(key) ?? 0) > now) return undefined;

    const toast: Toast = {
      id: this.nextId++,
      kind,
      title: options.title ?? defaultTitle(kind),
      message: text,
      createdAt: now,
      durationMs: options.durationMs ?? defaultDuration(kind),
      sticky: options.sticky ?? false,
      action: options.action,
      code: options.code,
      reference: options.reference
    };

    this.items.update(current => [...current, toast].slice(-this.maxVisible));
    this.recent.set(key, now + dedupeMs);
    if (!toast.sticky) this.scheduleDismiss(toast.id, toast.durationMs);
    return toast.id;
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer?.timeout) clearTimeout(timer.timeout);
    this.timers.delete(id);
    this.items.update(current => current.filter(toast => toast.id !== id));
  }

  pause(id: number): void {
    const timer = this.timers.get(id);
    if (!timer?.timeout) return;
    clearTimeout(timer.timeout);
    timer.timeout = undefined;
    timer.remainingMs = Math.max(0, timer.remainingMs - (Date.now() - timer.startedAt));
  }

  resume(id: number): void {
    const timer = this.timers.get(id);
    if (!timer || timer.timeout) return;
    if (timer.remainingMs <= 150) {
      this.dismiss(id);
      return;
    }
    this.scheduleDismiss(id, timer.remainingMs);
  }

  clear(): void {
    for (const timer of this.timers.values()) {
      if (timer.timeout) clearTimeout(timer.timeout);
    }
    this.timers.clear();
    this.items.set([]);
  }

  private scheduleDismiss(id: number, delay: number): void {
    const existing = this.timers.get(id);
    if (existing?.timeout) clearTimeout(existing.timeout);
    const timer: ToastTimer = { remainingMs: delay, startedAt: Date.now() };
    timer.timeout = setTimeout(() => this.dismiss(id), delay);
    this.timers.set(id, timer);
  }

  private pruneRecent(now: number): void {
    for (const [key, expiresAt] of this.recent.entries()) {
      if (expiresAt <= now) this.recent.delete(key);
    }
  }
}

function defaultTitle(kind: ToastKind): string {
  switch (kind) {
    case 'success': return 'Concluído';
    case 'error': return 'Erro';
    case 'warn': return 'Atenção';
    default: return 'Informação';
  }
}

function defaultDuration(kind: ToastKind): number {
  switch (kind) {
    case 'success': return 4200;
    case 'info': return 5000;
    case 'warn': return 6500;
    default: return 7000;
  }
}
