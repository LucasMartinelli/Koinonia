import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Cabeçalho padrão de página: título, descrição e ações projetadas à direita. */
@Component({
  selector: 'ko-page-header',
  template: `
    <div class="page-header" [class.page-header--home]="home()">
      <div>
        <h1>{{ title() }}</h1>
        @if (description()) { <p>{{ description() }}</p> }
      </div>
      <div class="header-actions"><ng-content /></div>
    </div>
  `,
  styles: [`
    .page-header{display:flex;align-items:flex-start;justify-content:space-between;margin:0 0 18px;gap:16px}
    .page-header h1{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:24px;font-weight:700;letter-spacing:-0.03em;line-height:1.15}
    .page-header--home{margin-bottom:20px}
    .page-header--home h1{font-size:27px;letter-spacing:-0.035em}
    .page-header--home p{margin-top:4px}
    .page-header p{max-width:76ch;margin:5px 0 0;color:var(--color-text-secondary);font-size:13px;line-height:1.45}
    .header-actions{display:flex;align-items:center;padding-top:1px;gap:8px;flex:0 0 auto}
    .header-actions:empty{display:none}
    @media (max-width: 767px){
      .page-header{align-items:stretch;flex-direction:column;gap:12px}
      .page-header h1{font-size:22px}
      .header-actions{flex-wrap:wrap}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoPageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly home = input(false);
}
