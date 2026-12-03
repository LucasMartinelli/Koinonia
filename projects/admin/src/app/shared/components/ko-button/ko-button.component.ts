import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Button } from 'primeng/button';

@Component({
  selector: 'ko-button',
  imports: [Button],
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
