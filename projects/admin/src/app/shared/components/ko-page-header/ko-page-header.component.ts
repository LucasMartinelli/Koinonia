import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Cabeçalho padrão de página: título, descrição e ações projetadas à direita.
 *
 * Hierarquia única de ações — da mais quieta (esquerda) à mais forte (direita):
 *
 * 1. navegação cruzada para outra página: `<a class="header-link" routerLink="…">`;
 * 2. utilitários in-page (importar, exportar, visualizações): `<ko-button appearance="text">`;
 * 3. ações secundárias in-page: `<ko-button appearance="outlined">`;
 * 4. no máximo UMA ação primária por página — a criação principal:
 *    `<ko-button>` sólido com `icon="pi pi-plus"`.
 *
 * Todas as ações do header usam `size="small"` — o chrome denso trabalha em ~36px.
 * Subfluxos (assistentes, recortes) projetam um retorno com `<a back class="header-back">`,
 * renderizado como eyebrow acima do título.
 */
@Component({
  selector: 'ko-page-header',
  template: `
    <div class="page-header" [class.page-header--home]="home()">
      <div class="page-header__lead">
        <div class="page-header__back"><ng-content select="[back]" /></div>
        <h1>{{ title() }}</h1>
        @if (description()) { <p>{{ description() }}</p> }
      </div>
      <div class="header-actions"><ng-content /></div>
    </div>
  `,
  styles: [`
    .page-header{display:flex;align-items:center;justify-content:space-between;margin:0 0 13px;gap:16px}
    .page-header__lead{min-width:0}
    .page-header__back{display:none}
    .page-header__back:not(:empty){display:block;margin-bottom:1px}
    .page-header h1{margin:0;color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:25px;font-weight:600;letter-spacing:-0.032em;line-height:1.12;text-wrap:balance}
    .page-header--home{margin-bottom:16px}
    .page-header--home h1{font-size:28px;letter-spacing:-0.035em;line-height:1.1}
    .page-header--home p{margin-top:4px;font-size:13px}
    .page-header p{max-width:76ch;margin:5px 0 0;color:var(--color-text-secondary);font-size:14px;line-height:1.5;text-wrap:pretty}
    .header-actions{display:flex;align-items:center;align-self:center;padding-top:0;gap:8px;flex:0 0 auto}
    .header-actions:empty{display:none}
    @media (max-width: 767px){
      .page-header{align-items:stretch;flex-direction:column;gap:12px}
      .page-header h1{font-size:22px}
      .header-actions{width:100%;align-self:flex-start;flex-wrap:wrap;justify-content:space-between}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoPageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly home = input(false);
}
