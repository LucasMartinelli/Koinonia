import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { DemoResetService } from '../../core/demo-reset/demo-reset.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';

/** Confirmação única da restauração dos dados fictícios, hospedada no nível do app. */
@Component({
  selector: 'app-demo-reset-dialog',
  imports: [KoDialogComponent, KoDialogActionsDirective, KoButtonComponent],
  template: `
    <ko-dialog header="Restaurar dados iniciais?" [(visible)]="demoReset.confirmOpen" size="md">
      <p class="muted">As alterações feitas nesta sessão serão descartadas e os registros voltarão ao estado inicial. Nível e perfil selecionados serão mantidos.</p>
      <ng-template koDialogActions>
        <ko-button label="Confirmar restauração" severity="danger" (clicked)="demoReset.confirm()" />
      </ng-template>
    </ko-dialog>
  `,
  styles: [`
    .muted{color:var(--color-text-secondary);font-size:13px;line-height:1.5;margin:0}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DemoResetDialogComponent {
  readonly demoReset = inject(DemoResetService);
}
