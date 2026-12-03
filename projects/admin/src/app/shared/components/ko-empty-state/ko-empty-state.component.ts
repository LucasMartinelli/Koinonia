import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ko-empty-state',
  template: `
    <section class="empty-state">
      <div class="empty-state__mark">∅</div>
      <h2>{{ title() }}</h2>
      <p>{{ description() }}</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoEmptyStateComponent {
  readonly title = input('Nada por aqui');
  readonly description = input('Não há dados fictícios para exibir neste recorte.');
}
