import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal } from '@angular/core';
import { LucideChevronDown, LucideClock3, LucideDynamicIcon, LucideMapPin } from '@lucide/angular';
import { AppContextService } from '../../core/context/app-context.service';
import { setorDaUnidade } from '../../core/estrutura/unit-hierarchy';

@Component({
  selector: 'app-unit-context-pill',
  imports: [LucideDynamicIcon],
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscapeKey()'
  },
  template: `
    <div class="unit-context" (pointerenter)="onPointerEnter($event)" (pointerleave)="onPointerLeave($event)" (focusin)="onFocusIn($event)" (focusout)="onFocusOut($event)">
      <button type="button" class="unit-context-pill" [attr.aria-expanded]="popoverOpen()" [attr.aria-describedby]="popoverOpen() ? 'unit-context-popover' : null" aria-controls="unit-context-popover" (click)="togglePinned()">
        <span class="unit-context-pill__copy">
          <span class="unit-context-pill__name unit-context-pill__name--full">{{ context.homeUnit().nome }}</span>
          <span class="unit-context-pill__name unit-context-pill__name--short">{{ unitShortName() }}</span>
          @if (sectorCompactLabel(); as sector) {
            <span class="unit-context-pill__sector">{{ sector }}</span>
          }
        </span>
        <svg class="unit-context-pill__chevron" [class.unit-context-pill__chevron--open]="popoverOpen()" [lucideIcon]="chevronIcon" [size]="13" [strokeWidth]="2" aria-hidden="true"></svg>
      </button>

      @if (popoverOpen()) {
        <div class="unit-context-popover" id="unit-context-popover" role="tooltip" [animate.enter]="'ko-enter-pop'" [animate.leave]="'ko-leave-pop'">
          <div class="unit-context-popover__heading">
            @if (sectorFullLabel(); as sector) { <span class="unit-context-popover__sector">{{ sector }}</span> }
            <strong>{{ context.homeUnit().nome }}</strong>
          </div>

          <div class="unit-context-popover__section">
            <svg [lucideIcon]="mapPinIcon" [size]="15" [strokeWidth]="1.8" aria-hidden="true"></svg>
            <div class="unit-context-popover__section-content">
              <span class="unit-context-popover__section-title">Endereço</span>
              <p>{{ context.homeUnit().endereco ?? 'Endereço não informado nesta demonstração.' }}</p>
            </div>
          </div>

          <div class="unit-context-popover__section unit-context-popover__section--schedule">
            <svg [lucideIcon]="clockIcon" [size]="15" [strokeWidth]="1.8" aria-hidden="true"></svg>
            <div class="unit-context-popover__section-content">
              <span class="unit-context-popover__section-title">Horários de culto</span>
              @if (context.homeUnit().horariosCulto?.length) {
                <ul>
                  @for (item of context.homeUnit().horariosCulto; track item.dia + item.horario + item.titulo) {
                    <li>
                      <span>{{ item.dia }}</span>
                      <strong>{{ item.horario }}</strong>
                      <small>{{ item.titulo }}</small>
                    </li>
                  }
                </ul>
              } @else {
                <p>Horários não informados nesta demonstração.</p>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    :host{display:inline-flex;min-width:0;max-width:100%}
    .unit-context{position:relative;display:inline-flex;min-width:0;max-width:100%}
    .unit-context-pill{display:inline-flex;align-items:center;min-width:0;max-width:100%;height:38px;padding:3px 8px 3px 10px;gap:7px;color:var(--color-text-primary);background:transparent;border:1px solid transparent;border-radius:var(--radius-button);box-shadow:none;cursor:pointer;touch-action:manipulation;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),border-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .unit-context-pill:hover,.unit-context-pill:focus-visible{background:var(--shell-control-hover)}
    .unit-context-pill:active{background:var(--shell-control-active)}
    .unit-context-pill[aria-expanded="true"]{background:var(--shell-control-open)}
    .unit-context-pill__copy{display:grid;min-width:0;max-width:250px;gap:1px;line-height:1;text-align:left}
    .unit-context-pill__name--short{display:none}
    .unit-context-pill__name{overflow:hidden;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:12.5px;font-weight:600;letter-spacing:-0.012em;line-height:15px;text-overflow:ellipsis;white-space:nowrap}
    .unit-context-pill__sector{overflow:hidden;color:var(--color-text-secondary);font-family:var(--font-family-body);font-size:10.8px;font-weight:600;letter-spacing:.012em;line-height:13px;text-overflow:ellipsis;white-space:nowrap}
    .unit-context-pill__chevron{flex:0 0 auto;color:var(--color-text-tertiary);transition:color var(--motion-duration-fast) var(--motion-ease-standard),transform var(--motion-duration-fast) var(--motion-ease-standard)}
    .unit-context-pill:hover .unit-context-pill__chevron,.unit-context-pill:focus-visible .unit-context-pill__chevron{color:var(--color-text-secondary)}
    .unit-context-pill__chevron--open{color:var(--color-brand-primary);transform:rotate(180deg)}
    .unit-context-popover{position:absolute;top:calc(100% + 10px);left:0;z-index:var(--z-overlay);width:min(368px,calc(100vw - 28px));overflow:hidden;color:var(--color-text-primary);background:var(--color-surface-overlay);border:1px solid var(--shell-overlay-border);border-radius:var(--radius-card);box-shadow:var(--shell-overlay-shadow);transform-origin:top left}
    .unit-context-popover::before{content:"";position:absolute;top:-10px;right:0;left:0;height:10px}
    .unit-context-popover__heading{display:grid;gap:3px;padding:13px 16px 12px;background:color-mix(in srgb, var(--color-surface-muted) 34%, var(--color-surface-canvas));border-bottom:1px solid color-mix(in srgb, var(--color-border-subtle) 42%, transparent)}
    .unit-context-popover__sector{color:var(--color-text-secondary);font-size:11px;font-weight:600;letter-spacing:.012em;line-height:1.25}
    .unit-context-popover__heading strong{overflow-wrap:anywhere;font-family:var(--font-family-display);font-size:15.5px;font-weight:600;letter-spacing:-0.016em;line-height:1.3;text-wrap:balance}
    .unit-context-popover__section{display:grid;grid-template-columns:15px minmax(0,1fr);padding:12px 16px 0;column-gap:10px}
    .unit-context-popover__section--schedule{padding-bottom:14px}
    .unit-context-popover__section > svg{flex:0 0 auto;margin-top:1px;color:var(--color-text-secondary)}
    .unit-context-popover__section-content{display:grid;min-width:0;gap:4px}
    .unit-context-popover__section-title{color:var(--color-text-primary);font-size:12px;font-weight:600;letter-spacing:.002em;line-height:1.25}
    .unit-context-popover__section p{margin:0;color:var(--color-text-secondary);font-size:12.5px;font-weight:500;line-height:1.45}
    .unit-context-popover__section ul{display:grid;margin:0;padding:0;gap:8px;list-style:none}
    .unit-context-popover__section li{display:grid;grid-template-columns:82px 48px minmax(0,1fr);align-items:start;column-gap:10px;font-size:12px;line-height:1.3}
    .unit-context-popover__section li > span{color:var(--color-text-primary);font-weight:500}
    .unit-context-popover__section li strong{color:var(--color-text-primary);font-family:var(--font-family-display);font-size:11.8px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:.01em;line-height:1.35}
    .unit-context-popover__section li small{display:block;min-width:0;color:var(--color-text-secondary);font-size:11.8px;font-weight:500;line-height:1.35}
    @media (prefers-reduced-motion:reduce){.unit-context-pill,.unit-context-pill__chevron{transition:none}}
    @media (hover:none){.unit-context-pill{min-height:44px}}
    @media (max-width:1279px){.unit-context-pill__copy{max-width:184px}}
    @media (max-width:767px){.unit-context-pill{height:44px;padding:4px 7px 4px 9px;gap:5px}.unit-context-pill__copy{max-width:122px}.unit-context-pill__name{font-size:11.8px;line-height:14px}.unit-context-pill__name--full{display:none}.unit-context-pill__name--short{display:inline}.unit-context-pill__sector{font-size:10.2px;line-height:12px}.unit-context-popover{position:fixed;top:64px;right:12px;left:12px;width:auto;max-width:none}}
    @media (max-width:520px){.unit-context-popover__heading{padding:12px 14px 11px}.unit-context-popover__section{grid-template-columns:15px minmax(0,1fr);padding:11px 14px 0;column-gap:9px}.unit-context-popover__section--schedule{padding-bottom:13px}.unit-context-popover__section li{grid-template-columns:70px 44px minmax(0,1fr);column-gap:8px}}
    @media (max-width:420px){.unit-context-pill__copy{max-width:112px}.unit-context-pill__sector{display:none}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UnitContextPillComponent {
  readonly context = inject(AppContextService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly mapPinIcon = LucideMapPin;
  readonly clockIcon = LucideClock3;
  readonly chevronIcon = LucideChevronDown;
  readonly hovered = signal(false);
  readonly focused = signal(false);
  readonly pinned = signal(false);
  readonly popoverOpen = computed(() => this.hovered() || this.focused() || this.pinned());
  private readonly sector = computed(() => setorDaUnidade(this.context.units, this.context.homeUnit().id));

  readonly sectorCompactLabel = computed(() => {
    const nome = this.sector()?.nome;
    if (!nome) return null;
    const match = nome.match(/^Setor\s+(\d+)/i);
    return match ? `Setor ${match[1]}` : nome;
  });

  readonly sectorFullLabel = computed(() => this.sector()?.nome ?? null);

  readonly unitShortName = computed(() => this.context.homeUnit().nome
    .replace(/^Igreja de\s+/i, '')
    .replace(/^Igreja\s+/i, '')
    .replace(/^Sede Setorial\s+/i, 'Sede '));

  togglePinned(): void {
    this.pinned.update(open => !open);
  }

  onPointerEnter(event: PointerEvent): void {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') this.hovered.set(true);
  }

  onPointerLeave(event: PointerEvent): void {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') this.hovered.set(false);
  }

  onFocusIn(event: FocusEvent): void {
    if (event.target instanceof HTMLElement && event.target.matches(':focus-visible')) {
      this.focused.set(true);
    }
  }

  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.host.nativeElement.contains(next)) return;
    this.focused.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.pinned() || (event.target instanceof Node && this.host.nativeElement.contains(event.target))) return;
    this.pinned.set(false);
  }

  onEscapeKey(): void {
    this.pinned.set(false);
    this.focused.set(false);
  }
}
