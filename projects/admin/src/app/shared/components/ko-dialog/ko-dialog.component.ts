import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Directive, TemplateRef, computed, contentChild, inject, input, model } from '@angular/core';
import { Dialog } from 'primeng/dialog';
import { KoButtonComponent } from '../ko-button/ko-button.component';
import { KO_DIALOG_MASK_MOTION, KO_DIALOG_PANEL_MOTION } from '../../motion/motion-presets';

@Directive({ selector: 'ng-template[koDialogActions]' })
export class KoDialogActionsDirective {
  readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
}

const WIDTHS = {
  sm: '28rem',
  md: '34rem',
  lg: '40rem',
  xl: '46rem'
} as const;

/**
 * Shell visual e comportamental única dos diálogos do admin.
 *
 * Contrato:
 * - `size` escolhe uma das quatro larguras canônicas — nenhuma tela define pixel/rem solto;
 * - o rodapé sempre oferece saída explícita automática (`Cancelar` quando há ação projetada,
 *   `Fechar` quando o diálogo é apenas de leitura);
 * - ações finais ficam em `ng-template[koDialogActions]`, na ordem visual depois da saída;
 * - a shell usa overlay global, foco preso, Escape e clique na máscara — três/quatro saídas sempre.
 */
@Component({
  selector: 'ko-dialog',
  imports: [Dialog, NgTemplateOutlet, KoButtonComponent],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      appendTo="body"
      [draggable]="false"
      [resizable]="false"
      [closable]="closable()"
      [closeOnEscape]="true"
      [dismissableMask]="true"
      [focusTrap]="true"
      [focusOnShow]="true"
      [blockScroll]="true"
      [keepInViewport]="true"
      [style]="dialogStyle()"
      [styleClass]="rootClass()"
      maskStyleClass="ko-dialog-mask"
      contentStyleClass="ko-dialog__content"
      [closeAriaLabel]="closeAriaLabel()"
      [closeButtonProps]="closeButtonProps"
      [motionOptions]="panelMotion"
      [maskMotionOptions]="maskMotion"
    >
      <ng-template #header let-ariaLabelledBy="ariaLabelledBy">
        <div class="ko-dialog__heading">
          <span class="ko-dialog__title" [id]="ariaLabelledBy">{{ this.header() }}</span>
          @if (description()) {
            <p class="ko-dialog__description">{{ description() }}</p>
          }
        </div>
      </ng-template>

      <ng-content />

      <ng-template #footer>
        <div class="ko-dialog__actions">
          @if (resolvedCloseLabel(); as closeLabel) {
            <ko-button [label]="closeLabel" severity="secondary" appearance="text" (clicked)="requestClose()" />
          }
          @if (actionsTemplate(); as actions) {
            <div class="ko-dialog__actions-primary">
              <ng-container [ngTemplateOutlet]="actions.templateRef" />
            </div>
          }
        </div>
      </ng-template>
    </p-dialog>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoDialogComponent {
  readonly header = input.required<string>();
  readonly description = input<string>();
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly closeLabel = input<string | null | undefined>(undefined);
  readonly closable = input(true);
  readonly visible = model(false);

  protected readonly actionsTemplate = contentChild(KoDialogActionsDirective);

  protected readonly closeButtonProps = {
    severity: 'secondary' as const,
    variant: 'text' as const,
    rounded: false,
    iconOnly: true,
    styleClass: 'ko-dialog__close-button'
  };

  protected readonly panelMotion = KO_DIALOG_PANEL_MOTION;

  protected readonly maskMotion = KO_DIALOG_MASK_MOTION;

  protected readonly dialogStyle = computed(() => ({
    width: `min(calc(100vw - 24px), ${WIDTHS[this.size()]})`,
    maxHeight: 'calc(100dvh - 32px)'
  }));

  protected readonly rootClass = computed(() => `ko-dialog ko-dialog--${this.size()}`);

  protected readonly closeAriaLabel = computed(() => `Fechar ${this.header()}`);

  protected readonly resolvedCloseLabel = computed(() => {
    const explicit = this.closeLabel();
    if (explicit === null) return null;
    return explicit ?? (this.actionsTemplate() ? 'Cancelar' : 'Fechar');
  });

  requestClose(): void {
    this.visible.set(false);
  }
}
