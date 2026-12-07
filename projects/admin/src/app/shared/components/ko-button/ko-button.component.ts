import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from 'primeng/button';

@Component({
  selector: 'ko-button',
  imports: [Button],
  host: {
    '[style.display]': 'fluid() ? "flex" : null',
    '[style.width]': 'fluid() ? "100%" : null'
  },
  template: `
    <p-button
      [label]="label()"
      [icon]="icon() ?? ''"
      [type]="type()"
      [severity]="severity()"
      [text]="appearance() === 'text'"
      [outlined]="appearance() === 'outlined'"
      [size]="size()"
      [disabled]="disabled()"
      [fluid]="fluid()"
      [ariaLabel]="ariaLabel()"
      (onClick)="clicked.emit($event)"
    />
  `,
  styles: [`
    :host{display:inline-flex}
    :host:has(.p-button-fluid) p-button{flex:1 1 auto;width:100%}
    :host button{transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),border-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard),box-shadow var(--motion-duration-fast) var(--motion-ease-standard),transform var(--motion-duration-instant) var(--motion-ease-standard)}
    :host button:active:not(:disabled){transform:translateY(var(--motion-distance-xs))}
    :host button:disabled{cursor:not-allowed}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoButtonComponent {
  readonly label = input.required<string>();
  readonly icon = input<string>();
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly severity = input<'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger' | 'help' | 'contrast'>('primary');
  readonly appearance = input<'solid' | 'outlined' | 'text'>('solid');
  readonly size = input<'small' | 'large' | undefined>(undefined);
  readonly disabled = input(false);
  readonly fluid = input(false);
  readonly ariaLabel = input<string>();
  readonly clicked = output<MouseEvent>();
}
