import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AppContextService } from '../../core/context/app-context.service';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { StepUpService } from '../../core/stepup/step-up.service';
import { Dialog } from 'primeng/dialog';
import { Popover } from 'primeng/popover';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideBanknote,
  LucideBuilding2,
  LucideCalendarDays,
  LucideChartColumn,
  LucideChartLine,
  LucideChevronDown,
  LucideCircle,
  LucideDynamicIcon,
  LucideFileCheck,
  LucideFileText,
  LucideHome,
  LucideInbox,
  LucideListChecks,
  LucideLogOut,
  LucideMegaphone,
  LucideMenu,
  LucideNetwork,
  LucideRotateCcw,
  LucideSearch,
  LucideSettings,
  LucideShieldCheck,
  LucideUsers,
  LucideX,
  type LucideIconInput
} from '@lucide/angular';

interface PaletteEntry {
  key?: string;
  kind: 'pagina' | 'pessoa' | 'acao';
  label: string;
  hint: string;
  route?: string;
  queryParams?: Record<string, string>;
  action?: () => void;
}

@Component({
  selector: 'app-gestao-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ReactiveFormsModule, KoButtonComponent, Dialog, Popover, LucideDynamicIcon],
  host: { '(document:keydown)': 'onKeydown($event)' },
  template: `
    <a class="skip-link" href="#conteudo-principal" (click)="focusMain($event)">Pular para o conteúdo</a>
    <div class="shell" [class.shell--nav-open]="navOpen()">
      <aside class="sidebar" id="sidebar-nav" aria-label="Navegação principal">
        <div class="sidebar__header">
          <a class="brand" routerLink="/gestao/inicio">
            <img class="brand__logo" src="brand/logo-ad-belem-horizontal.webp" alt="Assembleia de Deus em São Paulo — Ministério do Belém" width="1000" height="399">
          </a>
          <button type="button" class="sidebar__close" (click)="closeNav()" aria-label="Fechar menu"><svg [lucideIcon]="closeIcon" [size]="17" [strokeWidth]="1.8"></svg></button>
        </div>

        <nav class="sidebar__nav">
          @for (group of context.groupedMenu(); track group.label) {
            <section class="nav-group">
              <h2>{{ group.label }}</h2>
              @for (item of group.items; track item.route) {
                <a [routerLink]="item.route" routerLinkActive="is-active" #rla="routerLinkActive" [attr.aria-current]="rla.isActive ? 'page' : null" [routerLinkActiveOptions]="{ exact: item.route === '/gestao/inicio' }" (click)="navOpen.set(false)">
                  <svg class="nav-item__icon" [lucideIcon]="navIcon(item.icon)" [size]="16" [strokeWidth]="1.8"></svg>
                  <span class="nav-item__label">{{ item.label }}</span>
                </a>
              }
            </section>
          }
        </nav>

        <div class="sidebar__footer">
          <span>Perfil</span>
          <strong>{{ context.profile().label }}</strong>
        </div>
      </aside>
      <button type="button" class="nav-backdrop" tabindex="-1" aria-label="Fechar navegação" (click)="closeNav()"></button>

      <div class="workspace">
        <header class="topbar">
          <button class="menu-toggle" type="button" (click)="toggleNav()" [attr.aria-expanded]="navOpen()" aria-controls="sidebar-nav" aria-label="Alternar navegação"><svg [lucideIcon]="menuIcon" [size]="17" [strokeWidth]="1.8"></svg></button>
          <div class="topbar-unit">
            <strong>{{ context.unit().nome }}</strong>
          </div>
          <button class="topbar-search" type="button" (click)="openPalette()">
            <svg [lucideIcon]="searchIcon" [size]="14" [strokeWidth]="1.8"></svg>
            <span class="topbar-search__label">Buscar</span>
            <kbd>⌘K</kbd>
          </button>
          <div class="topbar-actions">
            <button type="button" class="user-menu-trigger" (click)="userMenu.toggle($event)" aria-label="Abrir menu do usuário">
              <span class="user-avatar" aria-hidden="true">{{ profileInitials() }}</span>
              <svg class="user-menu-trigger__chevron" [lucideIcon]="chevronIcon" [size]="13" [strokeWidth]="2"></svg>
            </button>
            <p-popover #userMenu [dismissable]="true">
              <div class="user-menu">
                <div class="user-menu__identity">
                  <span class="user-avatar user-avatar--lg" aria-hidden="true">{{ profileInitials() }}</span>
                  <span class="user-menu__copy">
                    <strong>{{ context.profile().label }}</strong>
                    <small>{{ context.profile().papel }}</small>
                    <small>{{ context.unit().nome }}</small>
                  </span>
                </div>
                <div class="user-menu__items" role="group" aria-label="Ações da conta">
                  <button type="button" class="user-menu__item" (click)="userMenu.hide(); resetOpen.set(true)">
                    <svg [lucideIcon]="resetIcon" [size]="15" [strokeWidth]="1.8"></svg>
                    <span>Restaurar dados iniciais</span>
                  </button>
                  <button type="button" class="user-menu__item user-menu__item--danger" (click)="userMenu.hide(); sair()">
                    <svg [lucideIcon]="logoutIcon" [size]="15" [strokeWidth]="1.8"></svg>
                    <span>Sair</span>
                  </button>
                </div>
              </div>
            </p-popover>
          </div>
        </header>


        @if (data.simulacao() === 'erro') {
          <div class="sim-error" role="alert">
            <span><strong>Não foi possível carregar os dados.</strong> As coleções ficaram temporariamente indisponíveis.</span>
            <button type="button" class="sim-error__retry" (click)="data.setSimulacao('normal')">Tentar novamente</button>
          </div>
        }

        <main class="content" id="conteudo-principal" tabindex="-1" [attr.aria-busy]="data.carregando()">
          @if (data.carregando()) {
            <div class="sim-skeleton" aria-label="Carregando dados">
              <div class="sim-skeleton__bar sim-skeleton__bar--title"></div>
              <div class="sim-skeleton__cards"><span></span><span></span><span></span><span></span></div>
              <div class="sim-skeleton__bar"></div>
              <div class="sim-skeleton__bar"></div>
              <div class="sim-skeleton__bar sim-skeleton__bar--short"></div>
              <p class="sim-skeleton__hint">Carregando dados…</p>
            </div>
          } @else {
            <router-outlet />
          }
        </main>
      </div>
    </div>

    <p-dialog header="Verificação adicional" [visible]="stepup.pending() !== null" (visibleChange)="stepup.cancel()" [modal]="true" [style]="{width: '30rem'}">
      @if (stepup.pending(); as req) {
        <p><strong>{{ req.label }}</strong></p>
        <p class="muted">Ações sensíveis exigem uma confirmação adicional antes de serem aplicadas.</p>
        <label class="stepup-check"><input type="checkbox" [formControl]="stepupConfirm" /> Confirmo minha identidade para executar esta ação</label>
        <div class="stepup-actions">
          <ko-button label="Confirmar e executar" [disabled]="stepupConfirm.value !== true" (clicked)="stepup.confirm(); stepupConfirm.reset()" />
          <ko-button label="Cancelar" appearance="text" (clicked)="stepup.cancel(); stepupConfirm.reset()" />
        </div>
      }
    </p-dialog>

    <p-dialog header="Restaurar dados iniciais?" [(visible)]="resetOpen" [modal]="true" [style]="{width: '30rem'}">
      <p class="muted">As alterações feitas nesta sessão serão descartadas e os registros voltarão ao estado inicial. Perfil e unidade selecionados serão mantidos.</p>
      <div class="stepup-actions">
        <ko-button label="Confirmar restauração" severity="danger" (clicked)="confirmReset()" />
        <ko-button label="Cancelar" appearance="text" (clicked)="resetOpen.set(false)" />
      </div>
    </p-dialog>

    <div class="toast-stack">
      @for (toast of feedback.toasts(); track toast.id) {
        <div class="toast" [attr.role]="toast.kind === 'error' ? 'alert' : 'status'" [class.toast--error]="toast.kind === 'error'" [class.toast--info]="toast.kind === 'info'">
          <span>{{ toast.message }}</span>
          <button type="button" class="toast__close" (click)="feedback.dismiss(toast.id)" aria-label="Dispensar aviso">×</button>
        </div>
      }
    </div>

    @if (paletteOpen()) {
      <div class="palette-backdrop" role="presentation" (click)="closePalette()">
        <div class="palette" role="dialog" aria-modal="true" aria-label="Buscar" (click)="$event.stopPropagation()" (keydown)="onPaletteKeydown($event)">
          <input #paletteInput class="palette__input" type="text" placeholder="Buscar página, pessoa ou ação…" [value]="query()" (input)="query.set($any($event.target).value)" (keydown.enter)="runFirst()" aria-label="Buscar página, pessoa ou ação" />
          @if (paletteResults().length === 0) {
            <p class="palette__empty">Nada encontrado para “{{ query() }}”.</p>
          }
          <div class="palette__list">
            @for (entry of paletteResults(); track entry.key ?? entry.kind + entry.label; let first = $first) {
              <button type="button" class="palette__item" [class.palette__item--first]="first" (click)="run(entry)">
                <span class="palette__kind">{{ kindLabel(entry.kind) }}</span>
                <span class="palette__label">{{ entry.label }}</span>
                <span class="palette__hint">{{ entry.hint }}</span>
              </button>
            }
          </div>
          <p class="palette__foot"><kbd>⌘K</kbd> abre · <kbd>↑↓</kbd> navega · <kbd>Enter</kbd> executa · <kbd>Esc</kbd> fecha</p>
        </div>
      </div>
    }
  `,
  styles: [`
    .sim-error{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);margin:0 var(--space-4);padding:10px 14px;border:1px solid color-mix(in srgb, var(--color-status-danger) 30%, var(--color-border-subtle));border-radius:8px;background:color-mix(in srgb, var(--color-status-danger) 6%, var(--color-surface-canvas));font-size:13px;box-shadow:0 1px 2px color-mix(in srgb, var(--color-surface-inverse) 5%, transparent)}
    .sim-error__retry{border:1px solid currentColor;border-radius:var(--radius-button);background:transparent;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer}
    .sim-error__retry:hover,.sim-error__retry:focus-visible{background:color-mix(in srgb, var(--color-status-danger) 8%, var(--color-surface-canvas))}
    .sim-skeleton{padding:var(--space-4)}
    .sim-skeleton__bar{height:14px;border-radius:var(--radius-button);background:linear-gradient(90deg,var(--color-surface-muted) 25%,var(--color-border-subtle) 50%,var(--color-surface-muted) 75%);background-size:200% 100%;animation:sim-shimmer 1.1s infinite;margin-bottom:12px}
    .sim-skeleton__bar--title{height:24px;width:38%}
    .sim-skeleton__bar--short{width:55%}
    .sim-skeleton__cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}
    .sim-skeleton__cards span{height:108px;border-radius:var(--radius-card);background:linear-gradient(90deg,var(--color-surface-muted) 25%,var(--color-border-subtle) 50%,var(--color-surface-muted) 75%);background-size:200% 100%;animation:sim-shimmer 1.1s infinite}
    .sim-skeleton__hint{font-family:var(--font-family-body);font-size:11px;color:var(--color-text-secondary)}
    @keyframes sim-shimmer{to{background-position:-200% 0}}
    .palette-backdrop{position:fixed;inset:0;display:flex;justify-content:center;align-items:flex-start;padding:12vh 16px 16px;background:color-mix(in srgb, var(--color-surface-inverse) 58%, transparent);backdrop-filter:blur(5px);z-index:var(--z-modal)}
    .palette{width:min(600px,100%);overflow:hidden;background:var(--color-surface-canvas);border:1px solid color-mix(in srgb, var(--color-border-subtle) 62%, var(--color-brand-primary));border-radius:var(--radius-card);box-shadow:var(--shadow-overlay-proposed)}
    .palette__input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid color-mix(in srgb, var(--color-border-subtle) 78%, var(--color-brand-primary));padding:17px 18px;background:color-mix(in srgb, var(--color-brand-primary) 3%, var(--color-surface-canvas));color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:16px;font-weight:600;outline:none}
    .palette__input::placeholder{color:var(--color-text-secondary);font-weight:500}
    .palette__input:focus-visible{outline:none;box-shadow:inset 0 0 0 1px var(--color-brand-primary)}
    .palette__list{max-height:340px;overflow:auto;padding:6px}
    .palette__item{display:flex;align-items:center;gap:10px;width:100%;border:0;border-radius:var(--radius-button);background:transparent;text-align:left;padding:10px;cursor:pointer;font-size:13px;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .palette__item:hover,.palette__item--first{background:color-mix(in srgb, var(--color-brand-primary) 6%, var(--color-surface-canvas))}
    .palette__item:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px;background:color-mix(in srgb, var(--color-brand-primary) 6%, var(--color-surface-canvas))}
    .palette__kind{min-width:48px;border:1px solid color-mix(in srgb, var(--color-brand-primary) 24%, var(--color-border-subtle));border-radius:5px;padding:2px 5px;color:var(--color-brand-primary-strong);background:var(--color-surface-canvas);font-family:var(--font-family-body);font-size:9px;font-weight:600;letter-spacing:.08em;text-align:center;text-transform:uppercase}
    .palette__label{color:var(--color-text-primary);font-weight:700}
    .palette__hint{margin-left:auto;color:var(--color-text-secondary);font-size:11px;white-space:nowrap}
    .palette__empty{margin:0;padding:18px;color:var(--color-text-secondary);font-size:13px}
    .palette__foot{margin:0;padding:9px 16px;border-top:1px solid var(--color-border-subtle);background:var(--color-surface-muted);color:var(--color-text-secondary);font-size:11px}
    .palette__foot kbd{border:1px solid var(--color-border-subtle);border-radius:4px;padding:0 4px;background:var(--color-surface-canvas);font-size:10px}
    @media (max-width:700px){.sim-skeleton__cards{grid-template-columns:repeat(2,1fr)}}
    .toast-stack{position:fixed;right:16px;bottom:16px;display:flex;max-width:min(380px,90vw);flex-direction:column;gap:8px;z-index:var(--z-toast)}
    .toast{display:flex;align-items:flex-start;gap:8px;border:1px solid color-mix(in srgb, var(--color-status-success) 30%, var(--color-border-subtle));border-radius:8px;background:var(--color-surface-canvas);padding:11px 12px;font-size:13px;box-shadow:var(--shadow-overlay-proposed)}
    .toast::before{content:'';width:6px;height:6px;margin-top:6px;flex:0 0 auto;background:var(--color-status-success);border-radius:50%}
    .toast--error{border-color:color-mix(in srgb, var(--color-status-danger) 30%, var(--color-border-subtle))}
    .toast--error::before{background:var(--color-status-danger)}
    .toast--info{border-color:color-mix(in srgb, var(--color-brand-primary) 30%, var(--color-border-subtle))}
    .toast--info::before{background:var(--color-brand-primary)}
    .toast__close{border:0;background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:15px;line-height:1;padding:2px}
    .toast__close:hover,.toast__close:focus-visible{color:var(--color-text-primary)}
    .toast span{flex:1}
    .stepup-check{display:flex;gap:8px;align-items:center;margin:14px 0;font-size:13px;font-weight:700}
    .stepup-check input{width:17px;height:17px}
    .stepup-actions{display:flex;gap:10px;align-items:center;margin-top:var(--space-3)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GestaoShellComponent {
  readonly menuIcon = LucideMenu;
  readonly searchIcon = LucideSearch;
  readonly closeIcon = LucideX;
  readonly chevronIcon = LucideChevronDown;
  readonly resetIcon = LucideRotateCcw;
  readonly logoutIcon = LucideLogOut;
  private readonly navIcons: Record<string, LucideIconInput> = {
    'pi-home': LucideHome,
    'pi-users': LucideUsers,
    'pi-inbox': LucideInbox,
    'pi-file': LucideFileText,
    'pi-calendar': LucideCalendarDays,
    'pi-sitemap': LucideNetwork,
    'pi-list-check': LucideListChecks,
    'pi-megaphone': LucideMegaphone,
    'pi-chart-line': LucideChartLine,
    'pi-money-bill': LucideBanknote,
    'pi-file-check': LucideFileCheck,
    'pi-building': LucideBuilding2,
    'pi-shield': LucideShieldCheck,
    'pi-chart-bar': LucideChartColumn,
    'pi-cog': LucideSettings
  };
  readonly context = inject(AppContextService);
  readonly data = inject(GestaoDataRepository);
  private readonly router = inject(Router);
  readonly feedback = inject(FeedbackService);
  readonly stepup = inject(StepUpService);
  readonly stepupConfirm = new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] });
  readonly navOpen = signal(false);
  readonly resetOpen = signal(false);
  readonly paletteOpen = signal(false);
  readonly query = signal('');
  private paletteTrigger: HTMLElement | null = null;

  navIcon(icon: string | undefined): LucideIconInput {
    return (icon ? this.navIcons[icon] : undefined) ?? LucideCircle;
  }

  profileInitials(): string {
    return this.context.profile().label
      .split(/\s+/)
      .filter(part => part.length > 1)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('') || 'AD';
  }

  readonly paletteResults = computed<PaletteEntry[]>(() => {
    const q = this.query().trim().toLowerCase();
    const pages: PaletteEntry[] = this.context.groupedMenu().flatMap(group =>
      group.items.map(item => ({ kind: 'pagina' as const, label: item.label, hint: group.label, route: item.route }))
    );
    const actions: PaletteEntry[] = [
      { kind: 'acao', label: 'Restaurar dados iniciais', hint: 'descarta alterações da sessão', action: () => this.resetOpen.set(true) }
    ];
    const people: PaletteEntry[] = q.length === 0 ? [] : this.data.people()
      .filter(person => person.nome.toLowerCase().includes(q))
      .slice(0, 5)
      .map(person => ({ key: `pessoa-${person.id}`, kind: 'pessoa' as const, label: person.nome, hint: this.data.unitName(person.unidadeId), route: '/gestao/pessoas', queryParams: { pessoa: person.id } }));
    const all = [...people, ...pages, ...actions];
    if (q.length === 0) return [...pages.slice(0, 6), ...actions.slice(0, 2)];
    return all.filter(entry => entry.label.toLowerCase().includes(q) || entry.hint.toLowerCase().includes(q)).slice(0, 8);
  });

  openPalette(): void {
    this.paletteTrigger = document.activeElement as HTMLElement | null;
    this.query.set('');
    this.paletteOpen.set(true);
    setTimeout(() => document.querySelector<HTMLInputElement>('.palette__input')?.focus(), 0);
  }

  closePalette(): void {
    if (!this.paletteOpen()) return;
    this.paletteOpen.set(false);
    this.paletteTrigger?.focus();
    this.paletteTrigger = null;
  }

  onPaletteKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Tab' && event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const container = (event.currentTarget as HTMLElement);
    const input = container.querySelector<HTMLElement>('.palette__input');
    const items = Array.from(container.querySelectorAll<HTMLElement>('.palette__item'));
    const focusables = [input, ...items].filter((el): el is HTMLElement => !!el);
    if (focusables.length === 0) return;
    const index = focusables.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'Tab') {
      if (event.shiftKey && index <= 0) {
        event.preventDefault();
        focusables[focusables.length - 1].focus();
      } else if (!event.shiftKey && index === focusables.length - 1) {
        event.preventDefault();
        focusables[0].focus();
      }
      return;
    }

    event.preventDefault();
    if (event.key === 'ArrowDown') {
      focusables[index < 0 ? 0 : (index + 1) % focusables.length].focus();
    } else {
      focusables[index <= 0 ? focusables.length - 1 : index - 1].focus();
    }
  }

  focusMain(event: Event): void {
    event.preventDefault();
    const main = document.getElementById('conteudo-principal');
    main?.focus();
    main?.scrollIntoView();
  }

  toggleNav(): void {
    if (this.navOpen()) {
      this.closeNav();
      return;
    }
    this.navOpen.set(true);
    setTimeout(() => document.querySelector<HTMLElement>('.sidebar .nav-group a')?.focus(), 0);
  }

  closeNav(): void {
    if (!this.navOpen()) return;
    this.navOpen.set(false);
    document.querySelector<HTMLElement>('.menu-toggle')?.focus();
  }

  onKeydown(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (this.paletteOpen()) this.closePalette(); else this.openPalette();
      return;
    }
    if (event.key === 'Escape') {
      if (this.paletteOpen()) this.closePalette();
      else if (this.navOpen()) this.closeNav();
    }
  }

  confirmReset(): void {
    this.resetOpen.set(false);
    this.data.reset();
  }

  run(entry: PaletteEntry): void {
    this.closePalette();
    if (entry.action) entry.action();
    if (entry.route) void this.router.navigate([entry.route], { queryParams: entry.queryParams });
  }

  runFirst(): void {
    const first = this.paletteResults()[0];
    if (first) this.run(first);
  }

  sair(): void {
    this.context.sair();
    void this.router.navigate(['/entrar'], { queryParams: { motivo: 'anon' } });
  }

  kindLabel(kind: PaletteEntry['kind']): string {
    return kind === 'pagina' ? 'página' : kind === 'pessoa' ? 'pessoa' : 'ação';
  }
}
