import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { AvisosRepository } from '../../core/data/avisos.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { UNITS } from '../../core/models';
import { formatarBrlCentavos } from '../../shared/pipes/brl-centavos.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

interface BarRow {
  label: string;
  value: number;
  pct?: number;
  hint?: string;
}

@Component({
  selector: 'app-relatorios-page',
  imports: [KoPageHeaderComponent],
  template: `
    <ko-page-header title="Relatórios" description="Indicadores de pessoas, solicitações, tesouraria e comunicação." />

    <div class="grid-2">
      @if (context.can('pessoas')) { <section class="panel">
        <header class="panel__header"><h2>Pessoas por unidade</h2><span class="mono">ativos × afastados</span></header>
        <div class="panel__body bar-list">
          @for (row of pessoasPorUnidade(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.value }}</span></div>
          } @empty { <p class="muted">Sem pessoas.</p> }
        </div>
      </section> }

      @if (context.can('solicitacoes')) { <section class="panel">
        <header class="panel__header"><h2>Solicitações por status</h2><span class="mono">fila da secretaria</span></header>
        <div class="panel__body bar-list">
          @for (row of solicitacoesPorStatus(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill bar-fill--warn" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.value }}</span></div>
          } @empty { <p class="muted">Sem solicitações.</p> }
        </div>
      </section> }

      @if (context.can('tesouraria')) { <section class="panel">
        <header class="panel__header"><h2>Tesouraria por categoria</h2><span class="mono">sem repasses internos</span></header>
        <div class="panel__body bar-list">
          @for (row of tesourariaPorCategoria(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill bar-fill--money" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.hint }}</span></div>
          } @empty { <p class="muted">Sem lançamentos.</p> }
        </div>
      </section> }

      @if (context.can('escalas') || context.can('avisos')) { <section class="panel">
        <header class="panel__header"><h2>Escalas e comunicação</h2><span class="mono">operação</span></header>
        <div class="panel__body bar-list">
          @for (row of operacao(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track">@if (row.pct !== undefined) { <span class="bar-fill bar-fill--info" [style.width.%]="row.pct"></span> }</div><span class="bar-value">{{ row.hint ?? row.value }}</span></div>
          }
        </div>
      </section> }
    </div>

    <section class="panel">
      <div class="panel__body"><p class="muted" style="margin:0"><strong>Origem:</strong> registros operacionais · <strong>atualizado em:</strong> 03/12/2026 · <strong>cobertura:</strong> {{ coberturaUnidades() }} de {{ unidadesOperacionaisNoRecorte() }} igrejas com registros. Pessoas são contadas pela igreja atual; repasses internos ficam fora da tesouraria consolidada.</p></div>
    </section>
  `,
  styles: [`
    .bar-list{display:flex;flex-direction:column;gap:8px}
    .bar-row{display:grid;grid-template-columns:9.5rem 1fr 4.5rem;align-items:center;gap:8px;font-size:12px}
    .bar-label{color:var(--color-text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bar-track{height:9px;border-radius:5px;background:var(--color-surface-muted);overflow:hidden}
    .bar-fill{display:block;height:100%;background:var(--color-brand-primary);border-radius:5px}
    .bar-fill--warn,.bar-fill--money,.bar-fill--info{background:var(--color-brand-primary)}
    .bar-value{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RelatoriosPage {
  readonly base = inject(GestaoBaseRepository);
  readonly agenda = inject(AgendaRepository);
  readonly avisos = inject(AvisosRepository);
  readonly escalas = inject(EscalasRepository);
  readonly grupos = inject(GruposRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly tesouraria = inject(TesourariaRepository);
  readonly context = inject(AppContextService);

  private toBars(entries: [string, number][], hints?: Map<string, string>): BarRow[] {
    const max = Math.max(1, ...entries.map(([, v]) => v));
    return entries
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value, pct: Math.round((value / max) * 100), hint: hints?.get(label) }));
  }

  readonly pessoasPorUnidade = computed(() => {
    const counts = new Map<string, number>();
    for (const person of this.pessoas.people()) {
      counts.set(this.base.unitName(person.unidadeId), (counts.get(this.base.unitName(person.unidadeId)) ?? 0) + 1);
    }
    return this.toBars([...counts.entries()]);
  });

  readonly solicitacoesPorStatus = computed(() => {
    const counts = new Map<string, number>();
    for (const request of this.solicitacoes.requests()) {
      counts.set(request.status, (counts.get(request.status) ?? 0) + 1);
    }
    return this.toBars([...counts.entries()]);
  });

  readonly tesourariaPorCategoria = computed(() => {
    const sums = new Map<string, number>();
    for (const tx of this.tesouraria.transactions().filter(item => item.status !== 'estornado' && !item.movimentoInterno)) {
      const signed = tx.tipo === 'saida' ? -tx.valorCentavos : tx.valorCentavos;
      sums.set(tx.categoria, (sums.get(tx.categoria) ?? 0) + signed);
    }
    const entries = [...sums.entries()].map(([label, value]) => [label, Math.abs(value)] as [string, number]);
    const hints = new Map([...sums.entries()].map(([label, value]) => [label, formatarBrlCentavos(value)]));
    return this.toBars(entries, hints);
  });

  readonly coberturaUnidades = computed(() => {
    const ids = new Set<string>();
    for (const person of this.pessoas.people()) ids.add(person.unidadeId);
    for (const event of this.agenda.events()) ids.add(event.unidadeId);
    for (const tx of this.tesouraria.transactions()) ids.add(tx.unidadeId);
    return ids.size;
  });

  readonly unidadesOperacionaisNoRecorte = computed(() =>
    UNITS.filter(unit => unit.operacional && unit.tipo === 'igreja' && this.context.isUnitInCurrentScope(unit.id)).length
  );

  readonly operacao = computed(() => {
    const scales = this.escalas.scales();
    const confirmadas = scales.filter(s => s.status === 'confirmada').length;
    const total = Math.max(1, scales.length);
    const notices = this.avisos.notices();
    const cienciaMedia = notices.length === 0 ? 0 : Math.round(notices.reduce((s, n) => s + n.ciencia, 0) / notices.length);
    const rows: BarRow[] = [
      { label: 'Escalas confirmadas', value: confirmadas, pct: Math.round((confirmadas / total) * 100), hint: `${confirmadas}/${scales.length}` },
      { label: 'Ciência média de avisos', value: cienciaMedia, pct: cienciaMedia, hint: `${cienciaMedia}%` },
      { label: 'Eventos', value: this.agenda.events().length },
      { label: 'Grupos ativos', value: this.grupos.groups().length }
    ];
    return rows;
  });
}
