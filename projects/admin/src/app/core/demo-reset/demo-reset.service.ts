import { Injectable, inject, signal } from '@angular/core';
import { AppContextService } from '../context/app-context.service';
import { GestaoBaseRepository } from '../data/gestao-base.repository';
import { IdentityService } from '../identity/identity.service';
import { FeedbackService } from '../feedback/feedback.service';

/**
 * Restauração dos dados fictícios — maquinário do protótipo, não ação de produto.
 * Centraliza o pedido de confirmação para que o diálogo único (nível do app)
 * atenda tanto a paleta de comandos quanto o painel de contexto de demonstração.
 */
@Injectable({ providedIn: 'root' })
export class DemoResetService {
  private readonly context = inject(AppContextService);
  private readonly base = inject(GestaoBaseRepository);
  private readonly identity = inject(IdentityService);
  private readonly feedback = inject(FeedbackService);

  readonly confirmOpen = signal(false);

  request(): void {
    this.confirmOpen.set(true);
  }

  confirm(): void {
    this.confirmOpen.set(false);
    this.base.reset();
    this.identity.reset();
    this.context.ressincronizarConta(this.identity.contas());
    this.feedback.success('Dados iniciais restaurados; as alterações da sessão foram descartadas.');
  }
}
