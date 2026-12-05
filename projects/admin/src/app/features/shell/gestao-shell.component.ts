import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { CommandPaletteComponent } from './command-palette.component';
import { OfflineBannerComponent } from './offline-banner.component';
import { KoErrorStateComponent } from '../../shared/components/ko-error-state/ko-error-state.component';
import { StepUpService } from '../../core/stepup/step-up.service';
import { IdentityService } from '../../core/identity/identity.service';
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
  LucideChurch,
  LucideCircle,
  LucideDynamicIcon,
  LucideFileCheck,
  LucideFileText,
  LucideHome,
  LucideInbox,
  LucideLandmark,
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

@Component({
  selector: 'app-gestao-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ReactiveFormsModule, KoButtonComponent, Dialog, Popover, LucideDynamicIcon, CommandPaletteComponent, OfflineBannerComponent, KoErrorStateComponent],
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
            <svg class="topbar-unit__glyph" [lucideIcon]="levelIcon()" [size]="17" [strokeWidth]="2" aria-hidden="true"></svg>
            <span class="topbar-unit__copy">
              <strong>{{ context.homeUnit().nome }}</strong>
              <small>{{ scopeDisplay() }}</small>
            </span>
          </div>
          <button class="topbar-search" type="button" (click)="openPalette()">
            <svg [lucideIcon]="searchIcon" [size]="14" [strokeWidth]="1.8"></svg>
            <span class="topbar-search__label">Buscar página, pessoa ou ação…</span>
            <kbd>⌘K</kbd>
          </button>
          <div class="topbar-actions">
            <button type="button" class="user-menu-trigger" (click)="userMenu.toggle($event)" aria-label="Abrir menu do usuário">
              <span class="user-menu-trigger__copy">
                <strong>{{ context.profile().papel }}</strong>
                <small>{{ context.profile().nivelLabel }}</small>
              </span>
              <span class="user-avatar" aria-hidden="true">{{ profileInitials() }}</span>
            </button>
            <p-popover #userMenu [dismissable]="true">
              <div class="user-menu">
                <div class="user-menu__identity">
                  <span class="user-avatar user-avatar--lg" aria-hidden="true">{{ profileInitials() }}</span>
                  <span class="user-menu__copy">
                    <strong>{{ context.profile().papel }}</strong>
                    <small>{{ context.profile().nivelLabel }}</small>
                    <small>{{ context.homeUnit().nome }}</small>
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


        <app-offline-banner />

        @if (base.simulacao() === 'erro') {
          <ko-error-state class="shell-error" [compact]="true" title="Não foi possível carregar os dados." description="As coleções ficaram temporariamente indisponíveis." retryLabel="Tentar novamente" (retry)="base.setSimulacao('normal')" />
        }

        @if (context.mfaPendente()) {
          <div class="mfa-banner" role="alert">
            <span><strong>Verificação adicional pendente.</strong> Suas capacidades ampliadas ficam bloqueadas até a configuração — o acesso básico continua disponível.</span>
            <button type="button" class="mfa-banner__action" (click)="mfaOpen.set(true)">Configurar agora</button>
          </div>
        }

        <main class="content" id="conteudo-principal" tabindex="-1" [attr.aria-busy]="base.carregando()">
          @if (base.carregando()) {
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

    <p-dialog header="Configurar verificação adicional" [(visible)]="mfaOpen" [modal]="true" [style]="{width: '30rem'}">
      <p class="muted">Na versão conectada, este passo registra um segundo fator — aplicativo autenticador ou confirmação do aparelho. Aqui a configuração é simulada: ao confirmar, suas ações sensíveis passam a exigir apenas a verificação de identidade de cada operação.</p>
      <div class="stepup-actions">
        <ko-button label="Concluir configuração" (clicked)="concluirMfa()" />
        <ko-button label="Depois" appearance="text" (clicked)="mfaOpen.set(false)" />
      </div>
    </p-dialog>

    <p-dialog header="Restaurar dados iniciais?" [(visible)]="resetOpen" [modal]="true" [style]="{width: '30rem'}">
      <p class="muted">As alterações feitas nesta sessão serão descartadas e os registros voltarão ao estado inicial. Nível e perfil selecionados serão mantidos.</p>
      <div class="stepup-actions">
        <ko-button label="Confirmar restauração" severity="danger" (clicked)="confirmReset()" />
        <ko-button label="Cancelar" appearance="text" (clicked)="resetOpen.set(false)" />
      </div>
    </p-dialog>

    <app-command-palette [(open)]="paletteOpen" (resetRequested)="resetOpen.set(true)" />

  `,
  styles: [`
    .mfa-banner{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);margin:var(--space-3) var(--space-4) 0;padding:10px 14px;border:1px solid color-mix(in srgb, var(--color-status-warning) 34%, var(--color-border-subtle));border-radius:8px;background:color-mix(in srgb, var(--color-status-warning) 7%, var(--color-surface-canvas));font-size:13px}
    .mfa-banner__action{border:1px solid currentColor;border-radius:var(--radius-button);background:transparent;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
    .mfa-banner__action:hover,.mfa-banner__action:focus-visible{background:color-mix(in srgb, var(--color-status-warning) 10%, var(--color-surface-canvas))}
    .shell-error{display:block;margin:var(--space-3) var(--space-4) 0}
    .sim-skeleton{padding:var(--space-4)}
    .sim-skeleton__bar{height:14px;border-radius:var(--radius-button);background:linear-gradient(90deg,var(--color-surface-muted) 25%,var(--color-border-subtle) 50%,var(--color-surface-muted) 75%);background-size:200% 100%;animation:sim-shimmer 1.1s infinite;margin-bottom:12px}
    .sim-skeleton__bar--title{height:24px;width:38%}
    .sim-skeleton__bar--short{width:55%}
    .sim-skeleton__cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}
    .sim-skeleton__cards span{height:108px;border-radius:var(--radius-card);background:linear-gradient(90deg,var(--color-surface-muted) 25%,var(--color-border-subtle) 50%,var(--color-surface-muted) 75%);background-size:200% 100%;animation:sim-shimmer 1.1s infinite}
    .sim-skeleton__hint{font-family:var(--font-family-body);font-size:11px;color:var(--color-text-secondary)}
    @keyframes sim-shimmer{to{background-position:-200% 0}}
    @media (max-width:700px){.sim-skeleton__cards{grid-template-columns:repeat(2,1fr)}}
    .stepup-check{display:flex;gap:8px;align-items:center;margin:14px 0;font-size:13px;font-weight:700}
    .stepup-check input{width:17px;height:17px}
    .stepup-actions{display:flex;gap:10px;align-items:center;margin-top:var(--space-3)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GestaoShellComponent {
  readonly menuIcon = LucideMenu;
  private readonly landmarkIcon = LucideLandmark;
  private readonly sectorIcon = LucideNetwork;
  private readonly churchIcon = LucideChurch;
  readonly searchIcon = LucideSearch;
  readonly closeIcon = LucideX;
  readonly chevronIcon = LucideChevronDown;
  readonly resetIcon = LucideRotateCcw;
  readonly logoutIcon = LucideLogOut;
  private readonly navIcons: Record<string, LucideIconInput> = {
    'home': LucideHome,
    'users': LucideUsers,
    'inbox': LucideInbox,
    'file': LucideFileText,
    'calendar': LucideCalendarDays,
    'sitemap': LucideNetwork,
    'list-check': LucideListChecks,
    'megaphone': LucideMegaphone,
    'chart-line': LucideChartLine,
    'money-bill': LucideBanknote,
    'file-check': LucideFileCheck,
    'building': LucideBuilding2,
    'shield': LucideShieldCheck,
    'chart-bar': LucideChartColumn,
    'cog': LucideSettings
  };
  readonly context = inject(AppContextService);
  readonly base = inject(GestaoBaseRepository);
  readonly pessoas = inject(PessoasRepository);
  private readonly router = inject(Router);
  readonly feedback = inject(FeedbackService);
  readonly stepup = inject(StepUpService);
  private readonly identity = inject(IdentityService);
  readonly stepupConfirm = new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] });
  readonly navOpen = signal(false);
  readonly resetOpen = signal(false);
  readonly mfaOpen = signal(false);
  readonly paletteOpen = signal(false);

  concluirMfa(): void {
    const conta = this.context.conta();
    if (conta) {
      this.identity.configurarMfa(conta.id);
    }
    this.context.marcarMfaConfigurado();
    this.mfaOpen.set(false);
    this.feedback.success('Verificação adicional configurada; capacidades ampliadas liberadas.');
  }

  navIcon(icon: string | undefined): LucideIconInput {
    return (icon ? this.navIcons[icon] : undefined) ?? LucideCircle;
  }

  levelIcon(): LucideIconInput {
    if (this.context.levelId() === 'sede-ministerio') return this.landmarkIcon;
    if (this.context.levelId() === 'sede-setorial') return this.sectorIcon;
    return this.churchIcon;
  }

  scopeDisplay(): string {
    const profile = this.context.profile();
    return profile.escopo === this.context.homeUnit().nome ? 'Somente esta igreja' : profile.escopo;
  }

  profileInitials(): string {
    return this.context.profile().papel
      .split(/\s+/)
      .filter(part => part.length > 2)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('') || 'AD';
  }


  openPalette(): void {
    this.paletteOpen.set(true);
  }

  closePalette(): void {
    this.paletteOpen.set(false);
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
    this.base.reset();
    this.identity.reset();
  }

  sair(): void {
    this.context.sair();
    void this.router.navigate(['/entrar'], { queryParams: { motivo: 'anon' } });
  }

}
