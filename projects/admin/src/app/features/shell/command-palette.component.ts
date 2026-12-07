import { ChangeDetectionStrategy, Component, computed, effect, inject, model, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { inputValue } from '../../shared/input-value';

interface PaletteEntry {
  key?: string;
  kind: 'pagina' | 'pessoa' | 'acao';
  label: string;
  hint: string;
  route?: string;
  queryParams?: Record<string, string>;
  action?: () => void;
}

/** Command palette do shell: busca páginas do menu, pessoas e ações da sessão. Encapsula foco e navegação por teclado. */
@Component({
  selector: 'app-command-palette',
  template: `
    @if (open()) {
      <div class="palette-backdrop" role="presentation" [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'" (click)="close()">
        <div class="palette" [animate.enter]="'ko-enter-pop'" [animate.leave]="'ko-leave-pop'" role="dialog" aria-modal="true" aria-label="Buscar" (click)="$event.stopPropagation()" (keydown)="onPaletteKeydown($event)">
          <input class="palette__input" type="text" placeholder="Buscar página, pessoa ou ação…" [value]="query()" (input)="query.set(inputValue($event))" (keydown.enter)="runFirst()" aria-label="Buscar página, pessoa ou ação" />
          @if (results().length === 0) {
            <p class="palette__empty">Nada encontrado para “{{ query() }}”.</p>
          }
          <div class="palette__list">
            @for (entry of results(); track entry.key ?? entry.kind + entry.label; let first = $first) {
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
    .palette-backdrop{position:fixed;inset:0;display:flex;justify-content:center;align-items:flex-start;padding:12vh 16px 16px;background:color-mix(in srgb, var(--color-surface-inverse) 44%, transparent);backdrop-filter:blur(4px);z-index:var(--z-modal)}
    .palette{width:min(600px,100%);overflow:hidden;background:var(--color-surface-overlay);border:1px solid color-mix(in srgb, var(--color-border-subtle) 62%, var(--color-brand-primary));border-radius:var(--radius-modal);box-shadow:var(--shadow-overlay-proposed)}
    .palette__input{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid color-mix(in srgb, var(--color-border-subtle) 78%, var(--color-brand-primary));padding:16px 18px;background:var(--color-surface-overlay);color:var(--color-text-primary);font-family:var(--font-family-body);font-size:15px;font-weight:600;outline:none}
    .palette__input::placeholder{color:var(--color-text-secondary);font-weight:500}
    .palette__input:focus-visible{outline:none;box-shadow:inset 0 -1px 0 var(--color-brand-primary)}
    .palette__list{max-height:340px;overflow:auto;padding:6px}
    .palette__item{display:flex;align-items:center;gap:10px;width:100%;border:0;border-radius:var(--radius-button);background:transparent;text-align:left;padding:9px 10px;cursor:pointer;font-size:13px;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .palette__item:hover,.palette__item--first{background:color-mix(in srgb, var(--color-brand-primary) 6%, var(--color-surface-canvas))}
    .palette__item:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px;background:color-mix(in srgb, var(--color-brand-primary) 6%, var(--color-surface-canvas))}
    .palette__kind{min-width:48px;border:1px solid color-mix(in srgb, var(--color-brand-primary) 24%, var(--color-border-subtle));border-radius:5px;padding:2px 5px;color:var(--color-brand-primary-strong);background:var(--color-surface-canvas);font-family:var(--font-family-body);font-size:9.5px;font-weight:700;letter-spacing:.08em;text-align:center;text-transform:uppercase}
    .palette__label{color:var(--color-text-primary);font-weight:700}
    .palette__hint{margin-left:auto;color:var(--color-text-secondary);font-size:11px;white-space:nowrap}
    .palette__empty{margin:0;padding:18px;color:var(--color-text-secondary);font-size:13px}
    .palette__foot{margin:0;padding:9px 16px;border-top:1px solid var(--color-border-subtle);background:var(--color-surface-muted);color:var(--color-text-secondary);font-size:11px}
    .palette__foot kbd{border:1px solid var(--color-border-subtle);border-radius:4px;padding:0 4px;background:var(--color-surface-canvas);font-size:10px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CommandPaletteComponent {
  readonly inputValue = inputValue;
  readonly open = model(false);
  readonly resetRequested = output<void>();

  private readonly context = inject(AppContextService);
  private readonly base = inject(GestaoBaseRepository);
  private readonly pessoas = inject(PessoasRepository);
  private readonly router = inject(Router);

  readonly query = signal('');
  private trigger: HTMLElement | null = null;
  private wasOpen = false;

  constructor() {
    effect(() => {
      const isOpen = this.open();
      if (isOpen && !this.wasOpen) {
        this.trigger = document.activeElement as HTMLElement | null;
        this.query.set('');
        setTimeout(() => document.querySelector<HTMLInputElement>('.palette__input')?.focus(), 0);
      } else if (!isOpen && this.wasOpen) {
        this.trigger?.focus();
        this.trigger = null;
      }
      this.wasOpen = isOpen;
    });
  }

  readonly results = computed<PaletteEntry[]>(() => {
    const q = this.query().trim().toLowerCase();
    const pages: PaletteEntry[] = this.context.groupedMenu().flatMap(group =>
      group.items.map(item => ({ kind: 'pagina' as const, label: item.label, hint: group.label ?? '', route: item.route }))
    );
    const actions: PaletteEntry[] = [
      { kind: 'acao', label: 'Restaurar dados iniciais', hint: 'descarta alterações da sessão', action: () => this.resetRequested.emit() }
    ];
    const people: PaletteEntry[] = q.length === 0 ? [] : this.pessoas.people()
      .filter(person => person.nome.toLowerCase().includes(q))
      .slice(0, 5)
      .map(person => ({ key: `pessoa-${person.id}`, kind: 'pessoa' as const, label: person.nome, hint: this.base.unitName(person.unidadeId), route: '/gestao/pessoas', queryParams: { pessoa: person.id } }));
    const all = [...people, ...pages, ...actions];
    if (q.length === 0) return [...pages.slice(0, 6), ...actions.slice(0, 2)];
    return all.filter(entry => entry.label.toLowerCase().includes(q) || entry.hint.toLowerCase().includes(q)).slice(0, 8);
  });

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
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

  run(entry: PaletteEntry): void {
    this.close();
    if (entry.action) entry.action();
    if (entry.route) void this.router.navigate([entry.route], { queryParams: entry.queryParams });
  }

  runFirst(): void {
    const first = this.results()[0];
    if (first) this.run(first);
  }

  kindLabel(kind: PaletteEntry['kind']): string {
    return kind === 'pagina' ? 'página' : kind === 'pessoa' ? 'pessoa' : 'ação';
  }
}
