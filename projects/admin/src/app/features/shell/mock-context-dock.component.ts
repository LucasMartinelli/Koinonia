import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { Select } from 'primeng/select';
import { filter } from 'rxjs';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { ChurchLevel, MockRole, SimulacaoMode } from '../../core/models';

const SIMULACAO_OPTIONS: { label: string; value: SimulacaoMode }[] = [
  { label: 'Normal', value: 'normal' },
  { label: 'Carregamento lento', value: 'lento' },
  { label: 'Erro de carregamento', value: 'erro' },
  { label: 'Sem registros', value: 'vazio' }
];

@Component({
  selector: 'app-mock-context-dock',
  host: {
    '[class.mock-dock--workspace]': 'workspace()',
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()'
  },
  imports: [ReactiveFormsModule, Select],
  template: `
    <div class="mock-dock">
      <button #dockTrigger type="button" class="mock-dock__trigger" (click)="toggle()" [attr.aria-expanded]="open()" aria-controls="mock-context-panel" aria-label="Abrir contexto de demonstração">
        <span class="mock-dock__dot" aria-hidden="true"></span>
        <span class="mock-dock__label">Contexto</span>
      </button>

      @if (open()) {
        <section class="mock-dock__panel" id="mock-context-panel" aria-label="Contexto de demonstração">
          <div class="mock-dock__header">
            <div class="mock-dock__heading">
              <strong>Contexto de demonstração</strong>
            </div>
            <button type="button" class="mock-dock__close" (click)="close()" aria-label="Fechar contexto de demonstração">×</button>
          </div>

          <div class="mock-dock__fields">
            <div class="mock-dock__field">
              <label for="level-select">Nível da igreja</label>
              <p-select inputId="level-select" [options]="context.levelOptions" [formControl]="levelControl" class="mock-dock__select" appendTo="body" />
            </div>
            <div class="mock-dock__field">
              <label for="role-select">Perfil do usuário</label>
              <p-select inputId="role-select" [options]="context.roleOptions" [formControl]="roleControl" class="mock-dock__select" appendTo="body" />
            </div>
            <p class="mock-dock__description">
              {{ context.profile().descricao }}
              <br><strong>Unidade de vínculo:</strong> {{ context.homeUnit().nome }}
              @if (context.profile().departamento) { <br><strong>Departamento em uso:</strong> {{ context.profile().departamento }} }
            </p>
            <details class="mock-dock__advanced" id="mock-simulation-details">
              <summary>Simulação de dados</summary>
              <div class="mock-dock__field mock-dock__field--advanced">
                <label for="simulacao-select">Condição</label>
                <p-select inputId="simulacao-select" [options]="simulacaoOptions" [formControl]="simulacaoControl" class="mock-dock__select" appendTo="body" />
              </div>
            </details>
          </div>
        </section>
      }

    </div>
  `,
  styles: [`
    :host{position:fixed;right:var(--space-4);bottom:var(--space-4);z-index:calc(var(--z-header) + 1);pointer-events:none}
    :host(.mock-dock--workspace){left:auto;right:var(--space-4)}
    .mock-dock{display:grid;justify-items:end;gap:8px;pointer-events:none}
    :host(.mock-dock--workspace) .mock-dock{justify-items:end}
    .mock-dock>*{pointer-events:auto}
    .mock-dock__trigger{display:flex;align-items:center;gap:8px;min-height:34px;border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:var(--radius-pill);padding:5px 11px;background:var(--color-surface-canvas);color:var(--color-text-secondary);box-shadow:0 1px 2px color-mix(in srgb, var(--color-surface-inverse) 8%, transparent);cursor:pointer;font-size:11px;font-weight:650;transition:border-color var(--motion-duration-fast) var(--motion-ease-standard),background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .mock-dock__trigger:hover,.mock-dock__trigger:focus-visible{border-color:color-mix(in srgb, var(--color-brand-primary) 28%, var(--color-border-subtle));background:color-mix(in srgb, var(--color-brand-primary) 4%, var(--color-surface-canvas));color:var(--color-text-primary)}
    .mock-dock__trigger:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px}
    .mock-dock__dot{width:6px;height:6px;border-radius:50%;background:var(--color-brand-accent);box-shadow:0 0 0 2px color-mix(in srgb, var(--color-brand-accent) 18%, transparent);flex:0 0 auto}
    .mock-dock__label{font-family:var(--font-family-body);font-size:10px;font-weight:500;letter-spacing:.08em;text-transform:uppercase}
    .mock-dock__panel{order:-1;width:min(360px,calc(100vw - 32px));max-height:min(520px,calc(100vh - 112px));overflow:auto;padding:var(--space-3);border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:var(--radius-card);background:var(--color-surface-canvas);box-shadow:var(--shadow-overlay-proposed);transform-origin:bottom right;animation:mock-dock-in var(--motion-duration-fast) ease-out}
    :host(.mock-dock--workspace) .mock-dock__panel{transform-origin:bottom right}
    .mock-dock__header{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--space-3);margin:calc(var(--space-3) * -1) calc(var(--space-3) * -1) var(--space-3);padding:var(--space-3);border-bottom:1px solid color-mix(in srgb, var(--color-border-subtle) 82%, transparent);background:var(--color-surface-muted)}
    .mock-dock__heading{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .mock-dock__heading strong{color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:13px}
    .mock-dock__seal{border:1px solid color-mix(in srgb, var(--color-brand-accent) 42%, var(--color-border-subtle));color:var(--color-text-secondary);background:var(--color-surface-canvas);border-radius:var(--radius-pill);padding:2px 7px;font-size:10px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
    .mock-dock__close{display:grid;place-items:center;width:30px;height:30px;border:0;border-radius:var(--radius-button);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:18px;line-height:1;padding:0}
    .mock-dock__close:hover,.mock-dock__close:focus-visible{background:var(--color-surface-muted);color:var(--color-text-primary)}
    .mock-dock__fields{display:grid;grid-template-columns:1fr;gap:var(--space-3)}
    .mock-dock__field{display:grid;gap:4px;min-width:0}
    .mock-dock__field label{color:var(--color-text-secondary);font-family:var(--font-family-body);font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
    .mock-dock__advanced{border-top:1px solid color-mix(in srgb, var(--color-border-subtle) 82%, transparent);padding-top:2px}
    .mock-dock__advanced summary{min-height:30px;color:var(--color-text-secondary);cursor:pointer;font-size:11px;font-weight:650;list-style-position:inside}
    .mock-dock__advanced summary:hover,.mock-dock__advanced summary:focus-visible{color:var(--color-text-primary)}
    .mock-dock__field--advanced{margin-top:6px}
    .mock-dock__select{width:100%;min-width:0;max-width:100%}
    .mock-dock__description{grid-column:1/-1;margin:0;color:var(--color-text-secondary);font-size:12px}
    @keyframes mock-dock-in{from{opacity:0;transform:translateY(4px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
    @media (max-width:1023px){:host(.mock-dock--workspace){left:auto;right:var(--space-4)}:host(.mock-dock--workspace) .mock-dock{justify-items:end}:host(.mock-dock--workspace) .mock-dock__panel{transform-origin:bottom right}}
    @media (max-width:700px){
      :host{right:var(--space-3);bottom:var(--space-3)}
      :host(.mock-dock--workspace){left:auto;right:var(--space-3)}
      :host(.mock-dock--workspace) .mock-dock{justify-items:end}
      :host(.mock-dock--workspace) .mock-dock__panel{transform-origin:bottom right}
      .mock-dock__panel{width:calc(100vw - 24px);max-height:calc(100vh - 104px)}
    }
    @media (pointer:coarse){.mock-dock__trigger{min-height:44px}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MockContextDockComponent {
  private readonly router = inject(Router);
  private readonly hostRef = inject(ElementRef);
  readonly workspace = signal(this.router.url.startsWith('/gestao'));
  readonly context = inject(AppContextService);
  readonly base = inject(GestaoBaseRepository);
  readonly open = signal(false);
  readonly levelControl = new FormControl<ChurchLevel>(this.context.levelId(), { nonNullable: true });
  readonly roleControl = new FormControl<MockRole>(this.context.roleId(), { nonNullable: true });
  readonly simulacaoOptions = SIMULACAO_OPTIONS;
  readonly simulacaoControl = new FormControl<SimulacaoMode>(this.base.simulacao(), { nonNullable: true });
  private readonly dockTrigger = viewChild<ElementRef<HTMLButtonElement>>('dockTrigger');

  constructor() {
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed()
    ).subscribe(event => {
      this.workspace.set(event.urlAfterRedirects.startsWith('/gestao'));
    });

    effect(() => {
      const level = this.context.levelId();
      if (this.levelControl.value !== level) {
        this.levelControl.setValue(level, { emitEvent: false });
      }
      const role = this.context.roleId();
      if (this.roleControl.value !== role) {
        this.roleControl.setValue(role, { emitEvent: false });
      }
      const simulacao = this.base.simulacao();
      if (this.simulacaoControl.value !== simulacao) {
        this.simulacaoControl.setValue(simulacao, { emitEvent: false });
      }
    });

    this.levelControl.valueChanges.pipe(takeUntilDestroyed()).subscribe(value => {
      this.context.setLevel(value);
    });
    this.roleControl.valueChanges.pipe(takeUntilDestroyed()).subscribe(value => {
      this.context.setRole(value);
    });
    this.simulacaoControl.valueChanges.pipe(takeUntilDestroyed()).subscribe(value => {
      this.base.setSimulacao(value);
    });

    const modalObserver = new MutationObserver(() => {
      const modalVisible = Array.from(document.querySelectorAll<HTMLElement>('.p-dialog-mask')).some(element => {
        if (element.classList.contains('p-overlay-mask-leave-active')) return false;
        const style = getComputedStyle(element);
        return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0' && element.getBoundingClientRect().width > 0;
      });
      if (this.open() && modalVisible) {
        this.open.set(false);
      }
    });
    modalObserver.observe(document.body, { childList: true, subtree: true });
    inject(DestroyRef).onDestroy(() => modalObserver.disconnect());
  }

  toggle(): void {
    this.open.update(value => !value);
  }

  close(): void {
    this.open.set(false);
    setTimeout(() => this.dockTrigger()?.nativeElement.focus(), 0);
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    const target = event.target as HTMLElement;
    if (this.hostRef.nativeElement.contains(target)) return;
    if (target.closest('.p-select-overlay, .p-overlay, .p-motion')) return;
    this.open.set(false);
  }

  onEscape(): void {
    if (!this.open()) return;
    this.close();
  }

}
