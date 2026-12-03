import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';

interface ThemePreset {
  id: string;
  nome: string;
  descricao: string;
  swatch: string;
  overrides: Record<string, string> | null;
}

/**
 * Demonstração ao vivo do mecanismo white-label: o tema de um ministério é apenas
 * uma resolução diferente dos aliases semânticos — os componentes não mudam.
 * Os presets referenciam primitivos já existentes no design system (nenhum hex novo).
 */
const PRESETS: ThemePreset[] = [
  { id: 'belem', nome: 'AD Belém — padrão', descricao: 'Aliases resolvidos pelo pacote Belém: azul institucional e marinho.', swatch: 'var(--adb-blue-600)', overrides: null },
  { id: 'vale', nome: 'Ministério fictício Vale Verde', descricao: 'Verde como cor primária — simula outra instância white-label.', swatch: 'var(--adb-green-600)', overrides: {
    '--color-brand-primary': 'var(--adb-green-600)',
    '--color-brand-primary-strong': 'var(--adb-modern-charcoal)'
  } as Record<string, string> },
  { id: 'sol', nome: 'Ministério fictício Sol Nascente', descricao: 'Laranja do brasão como primária, carvão como apoio.', swatch: 'var(--adb-crest-orange)', overrides: {
    '--color-brand-primary': 'var(--adb-crest-orange)',
    '--color-brand-primary-strong': 'var(--adb-crest-charcoal)'
  } as Record<string, string> }
];

const VOCABULARIO = [
  { conceito: 'Unidade local', belem: 'Congregação', outro: 'Igreja local' },
  { conceito: 'Agrupamento administrativo', belem: 'Setor', outro: 'Campo' },
  { conceito: 'Igreja que abriga coordenação', belem: 'Sede setorial', outro: 'Igreja-sede do campo' },
  { conceito: 'Ensino dominical', belem: 'EBD', outro: 'Escola dominical' },
  { conceito: 'Prestação de contas', belem: 'Prestação de contas', outro: 'Relatório financeiro' }
];

@Component({
  selector: 'app-ministerio-page',
  imports: [KoButtonComponent],
  template: `
    <div class="page-header"><div><h1>Configuração do ministério</h1><p>Pacote ministerial simulado — agora com demonstração ao vivo do mecanismo white-label.</p></div></div>

    <section class="panel">
      <header class="panel__header"><h2>Tema da instância — demonstração ao vivo</h2><span class="mono">aliases → primitivos</span></header>
      <div class="panel__body">
        <p class="muted">Escolher um preset abaixo redefine os aliases semânticos na raiz do documento. Observe botões, links, calendário e o selo mudando em todo o shell — os componentes não conhecem cores de ministério, apenas aliases. Nenhum hex novo é introduzido: os presets apenas recombinam primitivos já existentes do design system.</p>
        <div class="preset-grid">
          @for (preset of presets; track preset.id) {
            <button type="button" class="preset-card" [class.preset-card--active]="active() === preset.id" (click)="apply(preset)">
              <span class="preset-swatch" [style.background]="preset.swatch"></span>
              <strong>{{ preset.nome }}</strong>
              <small>{{ preset.descricao }}</small>
            </button>
          }
        </div>
        @if (active() !== 'belem') {
          <p class="theme-note"><strong>{{ activeName() }} aplicado nesta sessão.</strong> Navegue pelo shell para ver o tema propagado. <ko-button label="Restaurar AD Belém" appearance="text" size="small" (clicked)="restore()" /></p>
        }
      </div>
    </section>

    <div class="grid-2">
      <section class="panel">
        <header class="panel__header"><h2>Vocabulário por ministério</h2><span class="mono">prévia estática</span></header>
        <div class="panel__body table-scroll">
          <table class="dense-table">
            <thead><tr><th>Conceito</th><th>AD Belém</th><th>Outra instância fictícia</th></tr></thead>
            <tbody>
              @for (row of vocabulario; track row.conceito) {
                <tr><td>{{ row.conceito }}</td><td><strong>{{ row.belem }}</strong></td><td>{{ row.outro }}</td></tr>
              }
            </tbody>
          </table>
          <p class="muted">Na implementação real, os termos das telas viriam do pacote ministerial; no mock são uma prévia estática.</p>
        </div>
      </section>
      <section class="panel">
        <header class="panel__header"><h2>Recursos habilitados</h2></header>
        <div class="panel__body">
          <p>☑ Secretaria</p><p>☑ Agenda e escalas</p><p>☑ Tesouraria mockada</p><p>☐ Acervo digital</p>
          <p class="muted">Feature flags por instância serão editáveis na Fase 7+; aqui são ilustrativas.</p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .preset-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:10px}
    .preset-card{display:flex;flex-direction:column;gap:6px;align-items:flex-start;text-align:left;border:1px solid var(--color-border-subtle);border-radius:10px;padding:12px;background:var(--color-surface-canvas);cursor:pointer;font-family:inherit}
    .preset-card:hover{border-color:var(--color-brand-primary)}
    .preset-card--active{border-color:var(--color-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb, var(--color-brand-primary) 25%, transparent)}
    .preset-card small{color:var(--color-text-secondary);font-size:11px;line-height:1.35}
    .preset-swatch{width:100%;height:26px;border-radius:6px}
    .theme-note{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:14px 0 0;font-size:13px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MinisterioPage {
  private readonly feedback = inject(FeedbackService);
  readonly presets = PRESETS;
  readonly vocabulario = VOCABULARIO;
  readonly active = signal<string>(this.readActive());

  constructor() {
    const preset = PRESETS.find(item => item.id === this.active());
    if (preset?.overrides) this.writeOverrides(preset.overrides);
  }

  apply(preset: ThemePreset): void {
    this.clearOverrides();
    if (preset.overrides) this.writeOverrides(preset.overrides);
    this.active.set(preset.id);
    try { sessionStorage.setItem('ko-theme', preset.id); } catch { /* sessão sem storage */ }
    if (preset.id !== 'belem') this.feedback.info(`Tema "${preset.nome}" aplicado apenas nesta sessão — demonstração white-label.`);
  }

  restore(): void {
    const padrao = PRESETS[0];
    this.apply(padrao);
  }

  activeName(): string {
    return PRESETS.find(item => item.id === this.active())?.nome ?? '';
  }

  private writeOverrides(overrides: Record<string, string>): void {
    for (const [key, value] of Object.entries(overrides)) {
      document.documentElement.style.setProperty(key, value);
    }
  }

  private clearOverrides(): void {
    const keys = new Set(PRESETS.flatMap(preset => Object.keys(preset.overrides ?? {})));
    for (const key of keys) document.documentElement.style.removeProperty(key);
  }

  private readActive(): string {
    try {
      return sessionStorage.getItem('ko-theme') ?? 'belem';
    } catch {
      return 'belem';
    }
  }
}
