import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideDynamicIcon, LucideTriangleAlert } from '@lucide/angular';

@Component({
  selector: 'ko-error-state',
  imports: [LucideDynamicIcon],
  template: `
    <div class="error-state" [class.error-state--compact]="compact()" role="alert">
      <svg class="error-state__icon" [lucideIcon]="icon" [size]="compact() ? 16 : 22" [strokeWidth]="1.8" aria-hidden="true"></svg>
      <span class="error-state__copy">
        <strong>{{ title() }}</strong>
        @if (description()) { <small>{{ description() }}</small> }
      </span>
      @if (retryLabel()) {
        <button type="button" class="error-state__retry" (click)="retry.emit()">{{ retryLabel() }}</button>
      }
    </div>
  `,
  styles: [`
    .error-state{display:flex;animation:ko-rise-in var(--motion-duration-base) var(--motion-ease-fluid) both;align-items:flex-start;gap:10px;padding:14px;border:1px solid color-mix(in srgb, var(--color-status-danger) 30%, var(--color-border-subtle));border-radius:var(--radius-card);background:color-mix(in srgb, var(--color-status-danger) 5%, var(--color-surface-canvas));color:var(--color-text-primary)}
    .error-state--compact{align-items:center;padding:10px 14px;border-radius:8px;background:color-mix(in srgb, var(--color-status-danger) 6%, var(--color-surface-canvas))}
    .error-state__icon{flex:0 0 auto;margin-top:1px;color:var(--color-status-danger)}
    .error-state__copy{display:flex;min-width:0;flex:1;flex-direction:column;gap:2px;font-size:13px;line-height:1.45}
    .error-state__copy small{color:var(--color-text-secondary);font-size:12px}
    .error-state--compact .error-state__copy{display:block;font-size:13px}
    .error-state--compact .error-state__copy small{display:inline;margin-left:4px;font-size:13px}
    .error-state__retry{min-height:32px;border:1px solid currentColor;border-radius:var(--radius-button);background:transparent;color:var(--color-text-primary);padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
    .error-state__retry:hover,.error-state__retry:focus-visible{background:color-mix(in srgb, var(--color-status-danger) 8%, var(--color-surface-canvas))}
    .error-state__retry:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoErrorStateComponent {
  readonly title = input('Não foi possível carregar os dados.');
  readonly description = input<string>();
  readonly retryLabel = input<string>();
  readonly compact = input(false);
  readonly retry = output<void>();
  readonly icon = LucideTriangleAlert;
}
