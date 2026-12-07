import { ChangeDetectionStrategy, Component, inject, model } from '@angular/core';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { AppContextService } from '../../core/context/app-context.service';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { IdentityService } from '../../core/identity/identity.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';

/** Diálogo de configuração simulada da verificação adicional, compartilhado pelo shell e pela página da conta. */
@Component({
  selector: 'app-mfa-setup-dialog',
  imports: [KoDialogComponent, KoDialogActionsDirective, KoButtonComponent],
  template: `
    <ko-dialog header="Configurar verificação adicional" [(visible)]="visible" size="md" closeLabel="Depois">
      <p class="muted">Na versão conectada, este passo registra um segundo fator — aplicativo autenticador ou confirmação do aparelho. Aqui a configuração é simulada: ao confirmar, suas ações sensíveis passam a exigir apenas a verificação de identidade de cada operação.</p>
      <ng-template koDialogActions>
        <ko-button label="Concluir configuração" (clicked)="concluir()" />
      </ng-template>
    </ko-dialog>
  `,
  styles: [`
    .muted{color:var(--color-text-secondary);font-size:13px;line-height:1.5;margin:0}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MfaSetupDialogComponent {
  readonly visible = model(false);
  private readonly context = inject(AppContextService);
  private readonly identity = inject(IdentityService);
  private readonly feedback = inject(FeedbackService);

  concluir(): void {
    const conta = this.context.conta();
    if (conta) {
      this.identity.configurarMfa(conta.id);
    }
    this.context.marcarMfaConfigurado();
    this.visible.set(false);
    this.feedback.success('Verificação adicional configurada; capacidades ampliadas liberadas.');
  }
}
