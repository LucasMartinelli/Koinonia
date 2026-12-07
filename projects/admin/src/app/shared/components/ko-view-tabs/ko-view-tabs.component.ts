import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

export interface KoViewTab {
  value: string;
  label: string;
  count?: number | null;
  disabled?: boolean;
  /** Agrupamento visual opcional para separar visões operacionais de visões de estado. */
  group?: string;
  /** Realce discreto para visões que concentram a próxima ação do operador. */
  attention?: boolean;
}

/**
 * Alternância de visões predefinidas de uma mesma coleção.
 * Não é navegação entre páginas nem filtro avançado: é a camada operacional
 * principal da listagem, sempre com estado selecionado por texto + indicador.
 */
@Component({
  selector: 'ko-view-tabs',
  template: `
    <nav class="ko-view-tabs" [class.ko-view-tabs--flush]="flush()" [attr.aria-label]="ariaLabel()">
      @for (group of groupedTabs(); track group.name) {
        <div class="ko-view-tabs__group">
          @for (tab of group.tabs; track tab.value) {
            <button
              type="button"
              class="ko-view-tab"
              [class.ko-view-tab--active]="value() === tab.value"
              [class.ko-view-tab--attention]="tab.attention && value() !== tab.value && (tab.count ?? 0) > 0"
              [attr.aria-pressed]="value() === tab.value"
              [disabled]="tab.disabled"
              (click)="select(tab)"
            >
              <span class="ko-view-tab__label">{{ tab.label }}</span>
              @if (tab.count !== undefined && tab.count !== null) {
                <span class="ko-view-tab__count" [class.ko-view-tab__count--zero]="tab.count === 0">{{ tab.count }}</span>
              }
            </button>
          }
        </div>
      }
    </nav>
  `,
  styles: [`
    .ko-view-tabs{display:flex;align-items:stretch;gap:2px;margin:0 0 var(--space-3);overflow-x:auto;border-bottom:1px solid var(--hairline);scrollbar-width:none}
    .ko-view-tabs::-webkit-scrollbar{display:none}
    .ko-view-tabs__group{display:flex;flex:0 0 auto;align-items:center;gap:2px}
    .ko-view-tabs__group+.ko-view-tabs__group{margin-left:var(--space-5);padding-left:var(--space-4)}
    .ko-view-tabs--flush{margin-bottom:0;border-bottom:0}
    .ko-view-tab{position:relative;display:inline-flex;min-height:41px;align-items:center;gap:6px;padding:0 13px;border:0;background:transparent;color:var(--color-text-secondary);border-radius:var(--radius-button) var(--radius-button) 0 0;font:inherit;font-family:var(--font-family-display);font-size:13px;font-weight:600;letter-spacing:-0.006em;white-space:nowrap;cursor:pointer;transition:color var(--motion-duration-fast) var(--motion-ease-standard),background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .ko-view-tab::after{content:'';position:absolute;right:12px;bottom:-1px;left:12px;height:2px;border-radius:var(--radius-pill);background:transparent;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .ko-view-tab:hover:not(:disabled){color:var(--color-text-primary);background:color-mix(in srgb,var(--color-text-primary) 3.5%,transparent)}
    .ko-view-tab:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px}
    .ko-view-tab--active{color:var(--color-brand-primary-strong);font-weight:700}
    .ko-view-tab--attention{color:var(--color-brand-primary-strong);font-weight:700}
    .ko-view-tab--active::after{background:var(--color-brand-primary)}
    .ko-view-tab:disabled{color:var(--color-text-disabled);cursor:not-allowed}
    .ko-view-tab__count{transform:translateY(-1px);color:var(--color-text-tertiary);font-family:var(--font-family-body);font-size:11px;font-weight:600;font-variant-numeric:tabular-nums slashed-zero;line-height:1}
    .ko-view-tab--active .ko-view-tab__count,.ko-view-tab--attention .ko-view-tab__count{color:var(--color-brand-primary)}
    .ko-view-tab__count--zero{color:var(--color-text-tertiary);font-weight:500}
    @media (max-width:767px){.ko-view-tabs:not(.ko-view-tabs--flush){margin-right:calc(0px - var(--shell-gutter));margin-left:calc(0px - var(--shell-gutter));padding-right:var(--shell-gutter);padding-left:var(--shell-gutter)}.ko-view-tab{padding-right:11px;padding-left:11px}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class KoViewTabsComponent {
  readonly tabs = input.required<KoViewTab[]>();
  readonly value = input.required<string>();
  readonly ariaLabel = input('Visões da listagem');
  readonly flush = input(false);
  readonly valueChange = output<string>();

  protected readonly groupedTabs = computed(() => {
    const groups: { name: string; tabs: KoViewTab[] }[] = [];
    for (const tab of this.tabs()) {
      const name = tab.group ?? 'default';
      const current = groups[groups.length - 1];
      if (current?.name === name) current.tabs.push(tab);
      else groups.push({ name, tabs: [tab] });
    }
    return groups;
  });

  select(tab: KoViewTab): void {
    if (tab.disabled || tab.value === this.value()) return;
    this.valueChange.emit(tab.value);
  }
}
