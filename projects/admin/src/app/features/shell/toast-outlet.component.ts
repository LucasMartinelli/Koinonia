import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FeedbackService, Toast, ToastKind } from '../../core/feedback/feedback.service';
import { LucideCircleCheck, LucideCircleX, LucideDynamicIcon, LucideInfo, LucideTriangleAlert, LucideX, type LucideIconInput } from '@lucide/angular';

@Component({
  selector: 'app-toast-outlet',
  imports: [LucideDynamicIcon],
  template: `
    <div class="toast-stack" aria-label="Notificações">
      @for (toast of feedback.toasts(); track toast.id) {
        <article class="toast" [class]="'toast toast--' + toast.kind" [attr.role]="toast.kind === 'error' ? 'alert' : 'status'" (mouseenter)="feedback.pause(toast.id)" (mouseleave)="feedback.resume(toast.id)" (focusin)="feedback.pause(toast.id)" (focusout)="feedback.resume(toast.id)">
          <svg class="toast__icon" [lucideIcon]="iconFor(toast.kind)" [size]="17" [strokeWidth]="1.9" aria-hidden="true"></svg>
          <div class="toast__content">
            <strong>{{ toast.title }}</strong>
            <p>{{ toast.message }}</p>
            @if (toast.reference) {
              <small>Referência {{ toast.reference }}</small>
            }
            @if (toast.action) {
              <button type="button" class="toast__action" (click)="runAction(toast)">{{ toast.action.label }}</button>
            }
          </div>
          <button type="button" class="toast__close" (click)="feedback.dismiss(toast.id)" aria-label="Dispensar notificação">
            <svg [lucideIcon]="closeIcon" [size]="14" [strokeWidth]="2" aria-hidden="true"></svg>
          </button>
        </article>
      }
    </div>
  `,
  styles: [`
    .toast-stack{position:fixed;right:16px;bottom:64px;display:flex;width:min(392px,calc(100vw - 32px));flex-direction:column;gap:8px;z-index:var(--z-toast);pointer-events:none}
    .toast{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:flex-start;border:1px solid var(--color-border-subtle);border-radius:var(--radius-card);background:var(--color-surface-canvas);padding:11px 10px 11px 12px;box-shadow:var(--shadow-overlay-proposed);pointer-events:auto;animation:toast-in var(--motion-duration-fast) var(--motion-ease-standard)}
    .toast__icon{margin-top:1px;color:var(--color-text-secondary)}
    .toast--success .toast__icon{color:var(--color-status-success)}
    .toast--error .toast__icon{color:var(--color-status-danger)}
    .toast--warn .toast__icon{color:var(--color-status-warning)}
    .toast--info .toast__icon{color:var(--color-status-info)}
    .toast__content{display:flex;min-width:0;flex-direction:column;gap:2px;font-size:13px;line-height:1.4;color:var(--color-text-primary)}
    .toast__content strong{font-size:12px;font-weight:700}
    .toast__content p{margin:0;color:var(--color-text-secondary);overflow-wrap:anywhere}
    .toast__content small{color:var(--color-text-secondary);font-family:var(--font-family-mono);font-size:10px;letter-spacing:.01em}
    .toast__action{align-self:flex-start;min-height:28px;margin-top:4px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-button);background:transparent;color:var(--color-text-primary);padding:4px 9px;font-size:12px;font-weight:700;cursor:pointer}
    .toast__action:hover{background:var(--color-surface-muted)}
    .toast__close{display:grid;width:28px;height:28px;place-items:center;border:0;border-radius:var(--radius-button);background:transparent;color:var(--color-text-secondary);cursor:pointer}
    .toast__close:hover,.toast__close:focus-visible{background:var(--color-surface-muted);color:var(--color-text-primary)}
    .toast__close:focus-visible,.toast__action:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px}
    @keyframes toast-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}
    @media (prefers-reduced-motion:reduce){.toast{animation:none}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ToastOutletComponent {
  readonly feedback = inject(FeedbackService);
  readonly closeIcon = LucideX;

  iconFor(kind: ToastKind): LucideIconInput {
    switch (kind) {
      case 'success': return LucideCircleCheck;
      case 'error': return LucideCircleX;
      case 'warn': return LucideTriangleAlert;
      default: return LucideInfo;
    }
  }

  runAction(toast: Toast): void {
    toast.action?.run();
    this.feedback.dismiss(toast.id);
  }
}
