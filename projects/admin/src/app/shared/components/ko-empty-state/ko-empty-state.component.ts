import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Estado vazio/sem correspondência objetivo, com ações projetadas somente quando úteis. */
@Component({
  selector: 'ko-empty-state',
  template: `
    <div class="empty-state" [class.empty-state--compact]="compact()" role="status">
      @if (icon()) { <span class="empty-state__icon" aria-hidden="true"><i [class]="icon()"></i></span> }
      <strong>{{ title() }}</strong>
      @if (message()) { <p>{{ message() }}</p> }
      <div class="empty-state__actions"><ng-content /></div>
    </div>
  `,
  styles: [`
    :host{display:contents}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoEmptyStateComponent {
  readonly title = input.required<string>();
  readonly message = input<string>();
  readonly icon = input<string>();
  readonly compact = input(false);
}
