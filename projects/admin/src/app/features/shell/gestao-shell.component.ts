import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Select } from 'primeng/select';
import { AppContextService } from '../../core/context/app-context.service';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { SimulacaoMode } from '../../core/models';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { StepUpService } from '../../core/stepup/step-up.service';
import { Dialog } from 'primeng/dialog';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';

interface PaletteEntry {
  kind: 'pagina' | 'pessoa' | 'acao';
  label: string;
  hint: string;
  route?: string;
  action?: () => void;
}

@Component({
  selector: 'app-gestao-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Select, ReactiveFormsModule, KoButtonComponent, Dialog],
  host: { '(document:keydown)': 'onKeydown($event)' },
  template: `
    <div class="shell" [class.shell--nav-open]="navOpen()">
      <aside class="sidebar" aria-label="Navegação principal">
        <a class="brand" routerLink="/gestao/inicio">
          <span class="brand__mark">K</span>
          <span>
            <strong>Koinonia</strong>
            <small>gestão fictícia</small>
          </span>
        </a>

        <nav>
          @for (group of context.groupedMenu(); track group.label) {
            <section class="nav-group">
              <h2>{{ group.label }}</h2>
              @for (item of group.items; track item.route) {
                <a [routerLink]="item.route" routerLinkActive="is-active" [routerLinkActiveOptions]="{ exact: item.route === '/gestao/inicio' }" (click)="navOpen.set(false)">
                  {{ item.label }}
                </a>
              }
            </section>
          }
        </nav>
      </aside>

      <div class="workspace">
        <header class="topbar">
          <button class="menu-toggle" type="button" (click)="navOpen.set(!navOpen())" aria-label="Alternar navegação">☰</button>
          <div class="context-copy">
            <strong>{{ context.unit().nome }}</strong>
            <span>{{ context.profile().papel }} · {{ context.profile().escopo }}@if (context.profile().departamento) { · {{ context.profile().departamento }} }</span>
          </div>
          <button class="topbar-search" type="button" (click)="openPalette()">Buscar ou comandar <kbd>⌘K</kbd></button>
          <ko-button label="Redefinir" appearance="text" size="small" (clicked)="data.reset()" />
          <ko-button label="Sair" appearance="text" size="small" (clicked)="sair()" />
          <span class="mock-seal">Dados fictícios</span>
        </header>

        <section class="context-bar" aria-label="Contexto de demonstração">
          <div class="context-field">
            <label for="profile-select">Perfil mockado</label>
            <p-select inputId="profile-select" [options]="context.profileOptions" [formControl]="profileControl" styleClass="context-select" />
          </div>
          <div class="context-field">
            <label for="unit-select">Unidade em uso</label>
            <p-select inputId="unit-select" [options]="context.unitOptions" [formControl]="unitControl" styleClass="context-select" />
          </div>
          <div class="context-field">
            <label for="simulacao-select">Simulação</label>
            <select id="simulacao-select" class="simulacao-select" [value]="data.simulacao()" (change)="onSimulacaoChange($event)">
              <option value="normal">Normal</option>
              <option value="lento">Rede lenta</option>
              <option value="erro">Erro de carregamento</option>
              <option value="vazio">Recorte vazio</option>
            </select>
          </div>
          <p>
            {{ context.profile().descricao }}
            @if (context.profile().departamento) { <br><strong>Departamento em uso:</strong> {{ context.profile().departamento }} }
          </p>
        </section>

        @if (data.simulacao() === 'erro') {
          <div class="sim-error" role="alert">
            <span><strong>Falha simulada de carregamento.</strong> As coleções ficaram indisponíveis para demonstrar o estado de erro da seção 8 da spec.</span>
            <button type="button" class="sim-error__retry" (click)="data.setSimulacao('normal')">Tentar novamente</button>
          </div>
        }

        <main class="content" [attr.aria-busy]="data.carregando()">
          @if (data.carregando()) {
            <div class="sim-skeleton" aria-label="Carregando dados fictícios">
              <div class="sim-skeleton__bar sim-skeleton__bar--title"></div>
              <div class="sim-skeleton__cards"><span></span><span></span><span></span><span></span></div>
              <div class="sim-skeleton__bar"></div>
              <div class="sim-skeleton__bar"></div>
              <div class="sim-skeleton__bar sim-skeleton__bar--short"></div>
              <p class="sim-skeleton__hint">Simulação de rede lenta — 1,4s de latência fictícia</p>
            </div>
          } @else {
            <router-outlet />
          }
        </main>
      </div>
    </div>

    <p-dialog header="Verificação adicional — simulação de step-up" [visible]="stepup.pending() !== null" (visibleChange)="stepup.cancel()" [modal]="true" [style]="{width: '30rem'}">
      @if (stepup.pending(); as req) {
        <p><strong>{{ req.label }}</strong></p>
        <p class="muted">No produto real, ações sensíveis como esta exigiriam segundo fator (MFA) ou reautenticação antes de aplicar. Nesta simulação, declare a intenção para prosseguir.</p>
        <label class="stepup-check"><input type="checkbox" [formControl]="stepupConfirm" /> Confirmo ser a pessoa autenticada nesta sessão fictícia</label>
        <div class="stepup-actions">
          <ko-button label="Confirmar e executar" [disabled]="stepupConfirm.value !== true" (clicked)="stepup.confirm(); stepupConfirm.reset()" />
          <ko-button label="Cancelar" appearance="text" (clicked)="stepup.cancel(); stepupConfirm.reset()" />
        </div>
      }
    </p-dialog>

    <div class="toast-stack" role="status" aria-live="polite">
      @for (toast of feedback.toasts(); track toast.id) {
        <div class="toast" [class.toast--error]="toast.kind === 'error'" [class.toast--info]="toast.kind === 'info'">
          <span>{{ toast.message }}</span>
          <button type="button" class="toast__close" (click)="feedback.dismiss(toast.id)" aria-label="Dispensar aviso">×</button>
        </div>
      }
    </div>

    @if (paletteOpen()) {
      <div class="palette-backdrop" role="presentation" tabindex="-1" (click)="paletteOpen.set(false)" (keydown.escape)="paletteOpen.set(false)">
        <div class="palette" role="dialog" aria-label="Buscar ou comandar" tabindex="-1" (click)="$event.stopPropagation()" (keydown.escape)="paletteOpen.set(false)">
          <input #paletteInput class="palette__input" type="text" placeholder="Buscar página, pessoa ou ação fictícia…" [value]="query()" (input)="query.set($any($event.target).value)" (keydown.enter)="runFirst()" aria-label="Buscar página, pessoa ou ação" />
          @if (paletteResults().length === 0) {
            <p class="palette__empty">Nada encontrado no recorte fictício para “{{ query() }}”.</p>
          }
          <div class="palette__list" role="listbox">
            @for (entry of paletteResults(); track entry.kind + entry.label; let first = $first) {
              <button type="button" class="palette__item" [class.palette__item--first]="first" (click)="run(entry)">
                <span class="palette__kind">{{ kindLabel(entry.kind) }}</span>
                <span class="palette__label">{{ entry.label }}</span>
                <span class="palette__hint">{{ entry.hint }}</span>
              </button>
            }
          </div>
          <p class="palette__foot"><kbd>⌘K</kbd> abre · <kbd>Esc</kbd> fecha · <kbd>Enter</kbd> executa o primeiro resultado</p>
        </div>
      </div>
    }
  `,
  styles: [`
    .simulacao-select{border:1px solid var(--color-border-subtle);border-radius:var(--radius-button);padding:6px 8px;background:var(--color-surface-canvas);font-size:13px;max-width:11rem}
    .sim-error{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);margin:0 var(--space-4);padding:10px 14px;border-radius:8px;background:color-mix(in srgb, var(--color-status-danger) 8%, white);border:1px solid color-mix(in srgb, var(--color-status-danger) 30%, white);font-size:13px}
    .sim-error__retry{border:1px solid currentColor;border-radius:6px;background:transparent;padding:5px 12px;font-size:12px;font-weight:600;cursor:pointer}
    .sim-skeleton{padding:var(--space-4)}
    .sim-skeleton__bar{height:14px;border-radius:6px;background:linear-gradient(90deg,var(--color-surface-muted) 25%,var(--color-border-subtle) 50%,var(--color-surface-muted) 75%);background-size:200% 100%;animation:sim-shimmer 1.1s infinite;margin-bottom:12px}
    .sim-skeleton__bar--title{height:22px;width:38%}
    .sim-skeleton__bar--short{width:55%}
    .sim-skeleton__cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}
    .sim-skeleton__cards span{height:64px;border-radius:10px;background:linear-gradient(90deg,var(--color-surface-muted) 25%,var(--color-border-subtle) 50%,var(--color-surface-muted) 75%);background-size:200% 100%;animation:sim-shimmer 1.1s infinite}
    .sim-skeleton__hint{font-size:12px;color:var(--color-text-secondary)}
    @keyframes sim-shimmer{to{background-position:-200% 0}}
    .palette-backdrop{position:fixed;inset:0;background:rgba(15,23,42,.42);display:flex;justify-content:center;align-items:flex-start;padding:12vh 16px 16px;z-index:60}
    .palette{width:min(560px,100%);background:var(--color-surface-canvas);border-radius:12px;box-shadow:0 18px 50px rgba(15,23,42,.28);overflow:hidden}
    .palette__input{width:100%;border:0;border-bottom:1px solid var(--color-border-subtle);padding:14px 16px;font-size:15px;background:transparent;outline:none;box-sizing:border-box}
    .palette__list{max-height:320px;overflow:auto;padding:6px}
    .palette__item{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;text-align:left;padding:9px 10px;border-radius:8px;cursor:pointer;font-size:13px}
    .palette__item:hover,.palette__item--first{background:var(--color-surface-muted)}
    .palette__kind{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--color-text-secondary);border:1px solid var(--color-border-subtle);border-radius:5px;padding:2px 5px;min-width:44px;text-align:center}
    .palette__label{font-weight:600}
    .palette__hint{margin-left:auto;color:var(--color-text-secondary);font-size:11px;white-space:nowrap}
    .palette__empty{padding:16px;font-size:13px;color:var(--color-text-secondary);margin:0}
    .palette__foot{margin:0;padding:8px 16px;border-top:1px solid var(--color-border-subtle);font-size:11px;color:var(--color-text-secondary)}
    .palette__foot kbd{border:1px solid var(--color-border-subtle);border-radius:4px;padding:0 4px;font-size:10px}
    @media (max-width:700px){.sim-skeleton__cards{grid-template-columns:repeat(2,1fr)}}
    .toast-stack{position:fixed;right:16px;bottom:16px;display:flex;flex-direction:column;gap:8px;z-index:70;max-width:min(380px,90vw)}
    .toast{display:flex;align-items:flex-start;gap:8px;background:var(--color-surface-canvas);border:1px solid color-mix(in srgb, var(--color-status-success) 40%, white);border-left:4px solid var(--color-status-success);border-radius:9px;padding:10px 12px;font-size:13px;box-shadow:0 6px 22px rgba(15,23,42,.14)}
    .toast--error{border-color:color-mix(in srgb, var(--color-status-danger) 40%, white);border-left-color:var(--color-status-danger)}
    .toast--info{border-color:color-mix(in srgb, var(--color-brand-primary) 40%, white);border-left-color:var(--color-brand-primary)}
    .toast__close{border:0;background:transparent;cursor:pointer;font-size:15px;line-height:1;color:var(--color-text-secondary);padding:2px}
    .toast span{flex:1}
    .stepup-check{display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600;margin:14px 0}
    .stepup-check input{width:17px;height:17px}
    .stepup-actions{display:flex;gap:10px;align-items:center}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GestaoShellComponent {
  readonly context = inject(AppContextService);
  readonly data = inject(GestaoDataRepository);
  private readonly router = inject(Router);
  readonly feedback = inject(FeedbackService);
  readonly stepup = inject(StepUpService);
  readonly stepupConfirm = new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] });
  readonly navOpen = signal(false);
  readonly paletteOpen = signal(false);
  readonly query = signal('');
  readonly profileControl = new FormControl(this.context.profileId(), { nonNullable: true });
  readonly unitControl = new FormControl(this.context.unitId(), { nonNullable: true });

  constructor() {
    this.profileControl.valueChanges.subscribe(value => this.context.profileId.set(value));
    this.unitControl.valueChanges.subscribe(value => this.context.unitId.set(value));
  }

  readonly paletteResults = computed<PaletteEntry[]>(() => {
    const q = this.query().trim().toLowerCase();
    const pages: PaletteEntry[] = this.context.groupedMenu().flatMap(group =>
      group.items.map(item => ({ kind: 'pagina' as const, label: item.label, hint: group.label, route: item.route }))
    );
    const actions: PaletteEntry[] = [
      { kind: 'acao', label: 'Redefinir dados fictícios', hint: 'restaura as fixtures', action: () => this.data.reset() },
      { kind: 'acao', label: 'Simular rede lenta', hint: 'skeleton por 1,4s', action: () => this.data.setSimulacao('lento') },
      { kind: 'acao', label: 'Simular erro de carregamento', hint: 'estado de falha', action: () => this.data.setSimulacao('erro') },
      { kind: 'acao', label: 'Voltar ao modo normal', hint: 'simulação', action: () => this.data.setSimulacao('normal') },
      { kind: 'acao', label: 'Simular sessão expirada', hint: 'auth fictícia', action: () => this.expirar() }
    ];
    const people: PaletteEntry[] = q.length === 0 ? [] : this.data.people()
      .filter(person => person.nome.toLowerCase().includes(q))
      .slice(0, 5)
      .map(person => ({ kind: 'pessoa' as const, label: person.nome, hint: this.data.unitName(person.unidadeId), route: '/gestao/pessoas' }));
    const all = [...people, ...pages, ...actions];
    if (q.length === 0) return [...pages.slice(0, 6), ...actions.slice(0, 2)];
    return all.filter(entry => entry.label.toLowerCase().includes(q) || entry.hint.toLowerCase().includes(q)).slice(0, 8);
  });

  openPalette(): void {
    this.query.set('');
    this.paletteOpen.set(true);
    setTimeout(() => document.querySelector<HTMLInputElement>('.palette__input')?.focus(), 0);
  }

  onKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (this.paletteOpen()) this.paletteOpen.set(false); else this.openPalette();
      return;
    }
    if (event.key === 'Escape' && this.paletteOpen()) this.paletteOpen.set(false);
  }

  onSimulacaoChange(event: Event): void {
    this.data.setSimulacao((event.target as HTMLSelectElement).value as SimulacaoMode);
  }

  run(entry: PaletteEntry): void {
    this.paletteOpen.set(false);
    if (entry.action) entry.action();
    if (entry.route) void this.router.navigateByUrl(entry.route);
  }

  runFirst(): void {
    const first = this.paletteResults()[0];
    if (first) this.run(first);
  }

  sair(): void {
    this.context.sair();
    void this.router.navigate(['/entrar'], { queryParams: { motivo: 'anon' } });
  }

  private expirar(): void {
    this.context.expirarSessao();
    void this.router.navigate(['/entrar'], { queryParams: { motivo: 'expirada' } });
  }

  kindLabel(kind: PaletteEntry['kind']): string {
    return kind === 'pagina' ? 'página' : kind === 'pessoa' ? 'pessoa' : 'ação';
  }
}
