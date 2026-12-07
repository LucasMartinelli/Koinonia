import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tag } from 'primeng/tag';

@Component({
  selector: 'ko-tag',
  imports: [Tag],
  template: '<p-tag [value]="value()" [severity]="severity()" />',
  styles: [`
    :host{display:inline-flex}
    :host .p-tag{transition:color var(--motion-duration-fast) var(--motion-ease-standard),background-color var(--motion-duration-fast) var(--motion-ease-standard),border-color var(--motion-duration-fast) var(--motion-ease-standard)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoTagComponent {
  readonly value = input.required<string>();
  readonly severity = input<'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'>('info');
}
