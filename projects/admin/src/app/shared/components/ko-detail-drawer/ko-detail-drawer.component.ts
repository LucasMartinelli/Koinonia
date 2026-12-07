import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Drawer } from 'primeng/drawer';

/**
 * Casca compartilhada de consulta detalhada em drawer.
 * O domínio continua responsável pelo conteúdo; este componente padroniza
 * abertura, largura, cabeçalho, título, metadado e fechamento.
 */
@Component({
  selector: 'ko-detail-drawer',
  imports: [Drawer],
  template: `
    <p-drawer
      [visible]="visible()"
      (visibleChange)="visibleChange.emit($event)"
      position="right"
      [styleClass]="'ko-detail-drawer-panel ' + panelClass()"
      [style]="{ width: width() }"
      [modal]="true"
      [dismissible]="true"
      [showCloseIcon]="false"
      [pt]="drawerPt()"
    >
      <article class="drawer-shell">
        <header class="drawer-head">
          <ng-content select="[drawerIcon]" />
          <div class="drawer-title">
            <h2>{{ title() }}</h2>
            @if (subtitle()) { <p>{{ subtitle() }}</p> }
          </div>
          <button type="button" class="drawer-close" [attr.aria-label]="closeLabel()" (click)="visibleChange.emit(false)">
            <i class="pi pi-times" aria-hidden="true"></i>
          </button>
        </header>
        <ng-content />
      </article>
    </p-drawer>
  `,
  styles: [`
    :host{display:contents}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoDetailDrawerComponent {
  readonly visible = input.required<boolean>();
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly width = input('min(30rem, calc(100vw - 1rem))');
  readonly panelClass = input('');
  readonly closeLabel = input('Fechar detalhes');
  readonly ariaLabel = input<string>();
  readonly visibleChange = output<boolean>();

  readonly drawerPt = () => ({
    root: {
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': this.ariaLabel() ?? this.title()
    }
  });
}
