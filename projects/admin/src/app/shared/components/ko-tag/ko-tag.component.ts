import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tag } from 'primeng/tag';

@Component({
  selector: 'ko-tag',
  imports: [Tag],
  template: '<p-tag [value]="value()" [severity]="severity()" />',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoTagComponent {
  readonly value = input.required<string>();
  readonly severity = input<'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast'>('info');
}
