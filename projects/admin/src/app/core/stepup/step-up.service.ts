import { Injectable, signal } from '@angular/core';

export interface StepUpRequest {
  label: string;
  action: () => void;
  onCancel?: () => void;
}

/**
 * Simulação de verificação adicional (step-up/MFA) para ações sensíveis.
 * Na implementação real, o servidor exigiria segundo fator antes de homologar prestações,
 * conceder acessos restritos ou estornar valores; aqui a confirmação é apenas declaratória.
 */
@Injectable({ providedIn: 'root' })
export class StepUpService {
  readonly pending = signal<StepUpRequest | null>(null);

  require(label: string, action: () => void, onCancel?: () => void): void {
    this.pending.set({ label, action, onCancel });
  }

  confirm(): void {
    const request = this.pending();
    this.pending.set(null);
    request?.action();
  }

  cancel(): void {
    const request = this.pending();
    this.pending.set(null);
    request?.onCancel?.();
  }
}
