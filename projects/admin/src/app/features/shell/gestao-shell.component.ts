import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { DEMO_PERSONA_NOME } from '../../core/models';
import { iniciaisDeNome } from '../../shared/iniciais';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { CommandPaletteComponent } from './command-palette.component';
import { OfflineBannerComponent } from './offline-banner.component';
import { KoErrorStateComponent } from '../../shared/components/ko-error-state/ko-error-state.component';
import { StepUpService } from '../../core/stepup/step-up.service';
import { UnitContextPillComponent } from './unit-context-pill.component';
import { DemoResetService } from '../../core/demo-reset/demo-reset.service';
import { MfaSetupDialogComponent } from './mfa-setup-dialog.component';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Popover } from 'primeng/popover';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideBanknote,
  LucideBookOpen,
  LucideBuilding2,
  LucideCalendarDays,
  LucideChartColumn,
  LucideChartLine,
  LucideChevronDown,
  LucideCircle,
  LucideDroplets,
  LucideDynamicIcon,
  LucideFileCheck,
  LucideFileText,
  LucideHeartHandshake,
  LucideHome,
  LucideInbox,
  LucideListChecks,
  LucideLogOut,
  LucideMegaphone,
  LucideMenu,
  LucideNetwork,
  LucideSearch,
  LucideSettings,
  LucideShieldCheck,
  LucideUserRound,
  LucideUsers,
  LucideX,
  type LucideIconInput
} from '@lucide/angular';

@Component({
  selector: 'app-gestao-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ReactiveFormsModule, KoButtonComponent, KoDialogComponent, KoDialogActionsDirective, Popover, LucideDynamicIcon, CommandPaletteComponent, OfflineBannerComponent, KoErrorStateComponent, UnitContextPillComponent, MfaSetupDialogComponent],
  host: { '(document:keydown)': 'onKeydown($event)' },
  template: `
    <a class="skip-link" href="#conteudo-principal" (click)="focusMain($event)">Pular para o conteúdo</a>
    <div class="shell" [class.shell--nav-open]="navOpen()">
      <aside class="sidebar" id="sidebar-nav" aria-label="Navegação principal">
        <div class="sidebar__header">
          <a class="brand" routerLink="/gestao/inicio">
            <img class="brand__mark" src="brand/brasao-ad-belem.png" alt="" width="1001" height="1000" aria-hidden="true">
            <span class="brand__copy">
              <strong>Ministério do Belém</strong>
            </span>
          </a>
          <button type="button" class="sidebar__close" (click)="closeNav()" aria-label="Fechar menu"><svg [lucideIcon]="closeIcon" [size]="17" [strokeWidth]="1.8"></svg></button>
        </div>

        <nav class="sidebar__nav">
          @for (group of context.groupedMenu(); track group.label ?? group.items[0].route) {
            <section class="nav-group">
              @if (group.label) {
                <h2>{{ group.label }}</h2>
              }
              @for (item of group.items; track item.route) {
                <a [routerLink]="item.route" routerLinkActive="is-active" #rla="routerLinkActive" [attr.aria-current]="rla.isActive ? 'page' : null" [routerLinkActiveOptions]="{ exact: item.route === '/gestao/inicio' }" (click)="navOpen.set(false)">
                  <svg class="nav-item__icon" [lucideIcon]="navIcon(item.icon)" [size]="16" [strokeWidth]="1.75"></svg>
                  <span class="nav-item__label">{{ item.label }}</span>
                </a>
              }
            </section>
          }
        </nav>

      </aside>
      <button type="button" class="nav-backdrop" tabindex="-1" aria-label="Fechar navegação" (click)="closeNav()"></button>

      <div class="workspace">
        <header class="topbar">
          <button class="menu-toggle" type="button" (click)="toggleNav()" [attr.aria-expanded]="navOpen()" aria-controls="sidebar-nav" aria-label="Alternar navegação"><svg [lucideIcon]="menuIcon" [size]="17" [strokeWidth]="1.8"></svg></button>
          <app-unit-context-pill class="topbar-unit" />
          <button class="topbar-search" type="button" (click)="openPalette()" aria-label="Buscar página, pessoa ou ação" aria-keyshortcuts="meta+k ctrl+k">
            <svg class="topbar-search__icon" [lucideIcon]="searchIcon" [size]="15" [strokeWidth]="1.9" aria-hidden="true"></svg>
            <span class="topbar-search__label">Buscar página, pessoa ou ação…</span>
            <kbd>⌘K</kbd>
          </button>
          <div class="topbar-actions">
            <button type="button" class="user-menu-trigger" (click)="userMenu.toggle($event)" aria-haspopup="true" [attr.aria-expanded]="userMenuOpen()" [attr.aria-label]="'Abrir menu da conta de ' + identityName()">
              <span class="user-menu-trigger__copy">
                <strong>{{ identityName() }}</strong>
                <small>{{ cargoBadge() }}</small>
              </span>
              <span class="user-avatar" aria-hidden="true">{{ profileInitials() }}</span>
              <svg class="user-menu-trigger__chevron" [class.user-menu-trigger__chevron--open]="userMenuOpen()" [lucideIcon]="chevronIcon" [size]="12" [strokeWidth]="2" aria-hidden="true"></svg>
            </button>
            <p-popover #userMenu styleClass="user-menu-popover" [dismissable]="true" (onShow)="userMenuOpen.set(true)" (onHide)="userMenuOpen.set(false)">
              <div class="user-menu">
                <div class="user-menu__identity">
                  <strong>{{ identityName() }}</strong>
                  <span class="user-menu__role">{{ cargoBadge() }}</span>
                  <small>{{ context.homeUnit().nome }}</small>
                </div>
                <div class="user-menu__items" role="group" aria-label="Ações da conta">
                  <button type="button" class="user-menu__item" (click)="userMenu.hide(); irParaMinhaConta()">
                    <svg [lucideIcon]="userIcon" [size]="15" [strokeWidth]="1.8"></svg>
                    <span>Minha conta</span>
                  </button>
                  <div class="user-menu__divider" role="separator"></div>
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
          <ko-error-state class="shell-error" [animate.enter]="'ko-enter-rise'" [animate.leave]="'ko-leave-drop'" [compact]="true" title="Não foi possível carregar os dados." description="As coleções ficaram temporariamente indisponíveis." retryLabel="Tentar novamente" (retry)="base.setSimulacao('normal')" />
        }

        @if (context.mfaPendente()) {
          <div class="mfa-banner" role="alert" [animate.enter]="'ko-enter-rise'" [animate.leave]="'ko-leave-drop'">
            <span><strong>Verificação adicional pendente.</strong> Suas capacidades ampliadas ficam bloqueadas até a configuração — o acesso básico continua disponível.</span>
            <button type="button" class="mfa-banner__action" (click)="mfaOpen.set(true)">Configurar agora</button>
          </div>
        }

        <main class="content" id="conteudo-principal" tabindex="-1" [attr.aria-busy]="base.carregando()">
          @if (base.carregando()) {
            <div class="sim-skeleton" aria-label="Carregando dados" [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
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

    <ko-dialog header="Verificação adicional" [visible]="stepup.pending() !== null" (visibleChange)="stepup.cancel()" size="md">
      @if (stepup.pending(); as req) {
        <p><strong>{{ req.label }}</strong></p>
        <p class="muted">Ações sensíveis exigem uma confirmação adicional antes de serem aplicadas.</p>
        <label class="stepup-check"><input type="checkbox" [formControl]="stepupConfirm" /> Confirmo minha identidade para executar esta ação</label>
        <ng-template koDialogActions>
          <ko-button label="Confirmar e executar" [disabled]="stepupConfirm.value !== true" (clicked)="stepup.confirm(); stepupConfirm.reset()" />
        </ng-template>
      }
    </ko-dialog>

    <app-mfa-setup-dialog [(visible)]="mfaOpen" />

    <app-command-palette [(open)]="paletteOpen" (resetRequested)="demoReset.request()" />

  `,
  styles: [`
    .mfa-banner{display:flex;align-items:center;justify-content:space-between;gap:var(--space-3);margin:var(--space-3) var(--space-4) 0;padding:10px 14px;border:1px solid color-mix(in srgb, var(--color-status-warning) 34%, var(--color-border-subtle));border-radius:8px;background:color-mix(in srgb, var(--color-status-warning) 7%, var(--color-surface-canvas));font-size:13px}
    .mfa-banner__action{border:1px solid currentColor;border-radius:var(--radius-button);background:transparent;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}
    .mfa-banner__action:hover,.mfa-banner__action:focus-visible{background:color-mix(in srgb, var(--color-status-warning) 10%, var(--color-surface-canvas))}
    .shell-error{display:block;margin:var(--space-3) var(--space-4) 0}
    .sim-skeleton{padding:var(--space-4)}
    .sim-skeleton__bar{height:14px;border-radius:var(--radius-button);background:linear-gradient(90deg,var(--color-surface-muted) 25%,var(--color-border-subtle) 50%,var(--color-surface-muted) 75%);background-size:200% 100%;animation:ko-shimmer 1.1s infinite;margin-bottom:12px}
    .sim-skeleton__bar--title{height:24px;width:38%}
    .sim-skeleton__bar--short{width:55%}
    .sim-skeleton__cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}
    .sim-skeleton__cards span{height:108px;border-radius:var(--radius-card);background:linear-gradient(90deg,var(--color-surface-muted) 25%,var(--color-border-subtle) 50%,var(--color-surface-muted) 75%);background-size:200% 100%;animation:ko-shimmer 1.1s infinite}
    .sim-skeleton__hint{font-family:var(--font-family-body);font-size:11px;color:var(--color-text-secondary)}
    @media (max-width:700px){.sim-skeleton__cards{grid-template-columns:repeat(2,1fr)}}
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
  readonly userIcon = LucideUserRound;
  readonly logoutIcon = LucideLogOut;
  private readonly navIcons: Record<string, LucideIconInput> = {
    'home': LucideHome,
    'book': LucideBookOpen,
    'users': LucideUsers,
    'inbox': LucideInbox,
    'file': LucideFileText,
    'droplets': LucideDroplets,
    'calendar': LucideCalendarDays,
    'sitemap': LucideNetwork,
    'list-check': LucideListChecks,
    'megaphone': LucideMegaphone,
    'chart-line': LucideChartLine,
    'money-bill': LucideBanknote,
    'file-check': LucideFileCheck,
    'handshake': LucideHeartHandshake,
    'building': LucideBuilding2,
    'shield': LucideShieldCheck,
    'chart-bar': LucideChartColumn,
    'cog': LucideSettings
  };
  readonly context = inject(AppContextService);
  readonly base = inject(GestaoBaseRepository);
  readonly pessoas = inject(PessoasRepository);
  private readonly router = inject(Router);
  readonly stepup = inject(StepUpService);
  readonly demoReset = inject(DemoResetService);
  readonly stepupConfirm = new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] });
  readonly navOpen = signal(false);
  readonly mfaOpen = signal(false);
  readonly paletteOpen = signal(false);
  readonly userMenuOpen = signal(false);

  navIcon(icon: string | undefined): LucideIconInput {
    return (icon ? this.navIcons[icon] : undefined) ?? LucideCircle;
  }

  /** Pessoa titular quando a entrada foi por CPF; nulo no recorte de demonstração. */
  titular() {
    const conta = this.context.conta();
    return conta ? this.pessoas.personById(conta.pessoaId) : undefined;
  }

  /** Nome em destaque na identidade — o titular da conta na entrada por CPF; a persona de demonstração no atalho de contexto. */
  identityName(): string {
    return this.titular()?.nome ?? DEMO_PERSONA_NOME;
  }

  /** Cargo sob o nome — o cargo declarado da pessoa na entrada por CPF; o papel do perfil em uso no recorte de demonstração. */
  cargoBadge(): string {
    return this.titular()?.papel ?? this.context.profile().papel;
  }

  profileInitials(): string {
    return iniciaisDeNome(this.identityName());
  }

  irParaMinhaConta(): void {
    void this.router.navigate(['/gestao/minha-conta']);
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

  sair(): void {
    this.context.sair();
    void this.router.navigate(['/entrar'], { queryParams: { motivo: 'anon' } });
  }

}
