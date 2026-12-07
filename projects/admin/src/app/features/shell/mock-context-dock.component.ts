import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { DemoResetService } from '../../core/demo-reset/demo-reset.service';
import { LucideDynamicIcon, LucideLogIn, LucideRotateCcw } from '@lucide/angular';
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
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()'
  },
  imports: [ReactiveFormsModule, Select, LucideDynamicIcon],
  template: `
    <div class="mock-dock">
      <button #dockTrigger type="button" class="mock-dock__trigger" (click)="toggle()" [attr.aria-expanded]="open()" aria-controls="mock-context-panel" aria-label="Abrir contexto de demonstração">
        <span class="mock-dock__dot" aria-hidden="true"></span>
        <span class="mock-dock__label">Contexto</span>
      </button>

      @if (open()) {
        <section class="mock-dock__panel" id="mock-context-panel" aria-label="Contexto de demonstração" [animate.enter]="'ko-enter-pop'" [animate.leave]="'ko-leave-pop'">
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
            <details class="mock-dock__advanced">
              <summary>Credenciais de exemplo</summary>
              <div class="mock-dock__credentials">
                <p>CPFs com conta ativa: <span class="meta">123.456.789-09</span> (administração), <span class="meta">456.789.012-49</span> (secretaria), <span class="meta">567.890.123-03</span> (dirigente), <span class="meta">678.901.234-69</span> (tesouraria).</p>
                <p>Pares CPF + código para ativação: <span class="meta">789.012.345-05</span> + <span class="meta">417-082</span>, <span class="meta">890.123.456-42</span> + <span class="meta">628-394</span> (verificação adicional), <span class="meta">901.234.567-70</span> + <span class="meta">552-716</span> (membro), <span class="meta">012.345.678-90</span> + <span class="meta">910-345</span> (expirado).</p>
              </div>
            </details>
          </div>

          <div class="mock-dock__enter">
            <button type="button" class="mock-dock__enter-btn" (click)="entrarNoPrototipo()">
              <svg [lucideIcon]="enterIcon" [size]="13" [strokeWidth]="1.9" aria-hidden="true"></svg>
              <span>Entrar no protótipo com este contexto</span>
            </button>
          </div>

          <div class="mock-dock__footer">
            <button type="button" class="mock-dock__reset" (click)="resetDados()">
              <svg [lucideIcon]="resetIcon" [size]="13" [strokeWidth]="1.9" aria-hidden="true"></svg>
              <span>Restaurar dados iniciais</span>
            </button>
          </div>
        </section>
      }

    </div>
  `,
  styles: [`
    :host{position:fixed;right:calc(var(--space-4) + env(safe-area-inset-right));bottom:calc(var(--space-4) + env(safe-area-inset-bottom));z-index:calc(var(--z-header) + 1);pointer-events:none}
    .mock-dock{display:grid;justify-items:end;gap:8px;pointer-events:none}
    .mock-dock>*{pointer-events:auto}
    .mock-dock__trigger{display:flex;align-items:center;justify-content:center;gap:8px;min-height:34px;border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:var(--radius-button);padding:5px 11px;background:var(--color-surface-canvas);color:var(--color-text-secondary);box-shadow:none;cursor:pointer;font-size:11px;font-weight:700;transition:border-color var(--motion-duration-fast) var(--motion-ease-standard),background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .mock-dock__trigger:hover,.mock-dock__trigger:focus-visible{border-color:color-mix(in srgb, var(--color-brand-primary) 28%, var(--color-border-subtle));background:color-mix(in srgb, var(--color-brand-primary) 4%, var(--color-surface-canvas));color:var(--color-text-primary)}
    .mock-dock__trigger:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px}
    .mock-dock__dot{width:6px;height:6px;border-radius:50%;background:var(--color-brand-accent);flex:0 0 auto}
    .mock-dock__label{font-family:var(--font-family-body);font-size:10.5px;font-weight:700;letter-spacing:.01em}
    .mock-dock__panel{order:-1;width:min(360px,calc(100vw - 32px));max-height:min(520px,calc(100vh - 112px));overflow:auto;padding:var(--space-3);border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:var(--radius-card);background:var(--color-surface-overlay);box-shadow:var(--shadow-overlay-proposed);transform-origin:bottom right}
    .mock-dock__header{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--space-3);margin:calc(var(--space-3) * -1) calc(var(--space-3) * -1) var(--space-3);padding:var(--space-3);border-bottom:1px solid color-mix(in srgb, var(--color-border-subtle) 82%, transparent);background:var(--color-surface-muted)}
    .mock-dock__heading{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    .mock-dock__heading strong{color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:13px}
    .mock-dock__seal{border:1px solid color-mix(in srgb, var(--color-brand-accent) 42%, var(--color-border-subtle));color:var(--color-text-secondary);background:var(--color-surface-canvas);border-radius:var(--radius-pill);padding:2px 7px;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
    .mock-dock__close{display:grid;place-items:center;width:30px;height:30px;border:0;border-radius:var(--radius-button);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:18px;line-height:1;padding:0}
    .mock-dock__close:hover,.mock-dock__close:focus-visible{background:var(--color-surface-muted);color:var(--color-text-primary)}
    .mock-dock__fields{display:grid;grid-template-columns:1fr;gap:var(--space-3)}
    .mock-dock__field{display:grid;gap:4px;min-width:0}
    .mock-dock__field label{color:var(--color-text-secondary);font-family:var(--font-family-body);font-size:10px;font-weight:600;letter-spacing:.08em;text-transform:uppercase}
    .mock-dock__advanced{border-top:1px solid color-mix(in srgb, var(--color-border-subtle) 82%, transparent);padding-top:2px}
    .mock-dock__advanced summary{min-height:30px;color:var(--color-text-secondary);cursor:pointer;font-size:11px;font-weight:700;list-style-position:inside}
    .mock-dock__advanced summary:hover,.mock-dock__advanced summary:focus-visible{color:var(--color-text-primary)}
    .mock-dock__field--advanced{margin-top:6px}
    .mock-dock__footer{margin:var(--space-3) calc(var(--space-3) * -1) calc(var(--space-3) * -1);padding:10px var(--space-3) calc(var(--space-3) - 2px);border-top:1px solid color-mix(in srgb, var(--color-border-subtle) 82%, transparent)}
    .mock-dock__reset{display:inline-flex;align-items:center;gap:7px;padding:6px 10px;border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:var(--radius-button);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:11.5px;font-weight:700;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard),border-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .mock-dock__reset svg{color:var(--color-text-secondary)}
    .mock-dock__reset:hover,.mock-dock__reset:focus-visible{background:color-mix(in srgb, var(--color-text-primary) 4%, transparent);border-color:color-mix(in srgb, var(--color-text-primary) 22%, transparent);color:var(--color-text-primary)}
    .mock-dock__reset:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px}
    .mock-dock__select{width:100%;min-width:0;max-width:100%}
    .mock-dock__description{grid-column:1/-1;margin:0;color:var(--color-text-secondary);font-size:12px}
    .mock-dock__credentials{display:grid;gap:6px;margin-top:6px}
    .mock-dock__credentials p{margin:0;color:var(--color-text-secondary);font-size:11px;line-height:1.5}
    .mock-dock__enter{margin:var(--space-3) calc(var(--space-3) * -1) calc(var(--space-3) * -1);padding:10px var(--space-3) calc(var(--space-3) - 2px);border-top:1px solid color-mix(in srgb, var(--color-border-subtle) 82%, transparent)}
    .mock-dock__enter-btn{display:flex;align-items:center;justify-content:center;gap:7px;width:100%;min-height:36px;padding:7px 12px;border:1px solid color-mix(in srgb, var(--color-brand-primary) 32%, var(--color-border-subtle));border-radius:var(--radius-button);background:color-mix(in srgb, var(--color-brand-primary) 6%, var(--color-surface-canvas));color:var(--color-brand-primary-strong);cursor:pointer;font-size:12px;font-weight:700;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .mock-dock__enter-btn:hover,.mock-dock__enter-btn:focus-visible{background:color-mix(in srgb, var(--color-brand-primary) 11%, var(--color-surface-canvas))}
    @media (max-width:700px){
      :host{right:calc(var(--space-3) + env(safe-area-inset-right));bottom:calc(var(--space-3) + env(safe-area-inset-bottom))}
        .mock-dock__panel{width:calc(100vw - 24px);max-height:calc(100vh - 104px)}
      .mock-dock__trigger{width:36px;min-height:36px;padding:0;border-radius:50%}
      .mock-dock__label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    }
    @media (pointer:coarse){.mock-dock__trigger{width:44px;min-height:44px}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MockContextDockComponent {
  private readonly router = inject(Router);
  private readonly hostRef = inject(ElementRef);
  readonly context = inject(AppContextService);
  readonly base = inject(GestaoBaseRepository);
  readonly open = signal(false);
  readonly resetIcon = LucideRotateCcw;
  readonly enterIcon = LucideLogIn;
  private readonly demoReset = inject(DemoResetService);
  readonly levelControl = new FormControl<ChurchLevel>(this.context.levelId(), { nonNullable: true });
  readonly roleControl = new FormControl<MockRole>(this.context.roleId(), { nonNullable: true });
  readonly simulacaoOptions = SIMULACAO_OPTIONS;
  readonly simulacaoControl = new FormControl<SimulacaoMode>(this.base.simulacao(), { nonNullable: true });
  private readonly dockTrigger = viewChild<ElementRef<HTMLButtonElement>>('dockTrigger');

  constructor() {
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

  entrarNoPrototipo(): void {
    this.open.set(false);
    this.context.entrarComContexto(this.levelControl.value, this.roleControl.value);
    void this.router.navigateByUrl('/gestao/inicio');
  }

  resetDados(): void {
    this.open.set(false);
    this.demoReset.request();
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
