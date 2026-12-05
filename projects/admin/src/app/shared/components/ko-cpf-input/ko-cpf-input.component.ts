import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { formatarCpf } from '../../../core/identity/cpf';

/** Input de CPF com máscara 000.000.000-00 progressiva. Valor exposto já mascarado via two-way binding. */
@Component({
  selector: 'ko-cpf-input',
  template: `
    <input [attr.id]="inputId()" inputmode="numeric" autocomplete="off" [attr.placeholder]="placeholder()"
      [attr.aria-describedby]="describedby()" [class]="inputClass()"
      [value]="value()" (input)="onInput($event)" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoCpfInputComponent {
  readonly value = model('');
  readonly inputId = input<string>();
  readonly placeholder = input('000.000.000-00');
  readonly describedby = input<string>();
  readonly inputClass = input('');

  onInput(event: Event): void {
    this.value.set(formatarCpf((event.target as HTMLInputElement).value));
  }
}
