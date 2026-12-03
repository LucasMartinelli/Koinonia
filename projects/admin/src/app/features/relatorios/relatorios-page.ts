import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { UNITS } from '../../core/models';

interface BarRow {
  label: string;
  value: number;
  pct?: number;
  hint?: string;
}

@Component({
  selector: 'app-relatorios-page',
  template: `
    <div class="page-header"><div><h1>Relatórios</h1><p>Indicadores computados das fixtures no recorte atual — reagem à troca de unidade e às mutações em memória.</p></div></div>

    <div class="grid-2">
      @if (context.can('pessoas')) { <section class="panel">
        <header class="panel__header"><h2>Pessoas por unidade</h2><span class="mono">ativos × afastados</span></header>
        <div class="panel__body bar-list">
          @for (row of pessoasPorUnidade(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.value }}</span></div>
          } @empty { <p class="muted">Sem pessoas no recorte.</p> }
        </div>
      </section> }

      @if (context.can('solicitacoes')) { <section class="panel">
        <header class="panel__header"><h2>Solicitações por status</h2><span class="mono">fila da secretaria</span></header>
        <div class="panel__body bar-list">
          @for (row of solicitacoesPorStatus(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill bar-fill--warn" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.value }}</span></div>
          } @empty { <p class="muted">Sem solicitações no recorte.</p> }
        </div>
      </section> }

      @if (context.can('tesouraria')) { <section class="panel">
        <header class="panel__header"><h2>Tesouraria por categoria</h2><span class="mono">valores externos elegíveis</span></header>
        <div class="panel__body bar-list">
          @for (row of tesourariaPorCategoria(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill bar-fill--money" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.hint }}</span></div>
          } @empty { <p class="muted">Sem lançamentos no recorte.</p> }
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
      <div class="panel__body"><p class="muted" style="margin:0"><strong>Origem:</strong> fixtures fictícias · <strong>atualizado em:</strong> 03/12/2026 · <strong>cobertura mínima:</strong> {{ coberturaUnidades() }} de {{ unidadesOperacionaisNoRecorte() }} unidade(s) operacionais com algum dado no recorte — não equivale a prestação completa. Pessoas são contadas pela unidade operacional atual; sedes setoriais aparecem separadas dos agrupamentos administrativos. Repasses internos ficam fora da tesouraria consolidada. Exportação CSV/PDF fica fora do mock.</p></div>
    </section>
  `,
  styles: [`
    .bar-list{display:flex;flex-direction:column;gap:8px}
    .bar-row{display:grid;grid-template-columns:9.5rem 1fr 4.5rem;align-items:center;gap:8px;font-size:12px}
    .bar-label{color:var(--color-text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bar-track{height:9px;border-radius:5px;background:var(--color-surface-muted);overflow:hidden}
    .bar-fill{display:block;height:100%;background:var(--color-brand-primary);border-radius:5px}
    .bar-fill--warn{background:var(--color-status-warning,var(--color-brand-primary))}
    .bar-fill--money{background:var(--color-status-success)}
    .bar-fill--info{background:var(--color-brand-primary-strong)}
    .bar-value{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RelatoriosPage {
  readonly data = inject(GestaoDataRepository);
  readonly context = inject(AppContextService);

  private toBars(entries: [string, number][], hints?: Map<string, string>): BarRow[] {
    const max = Math.max(1, ...entries.map(([, v]) => v));
    return entries
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value, pct: Math.round((value / max) * 100), hint: hints?.get(label) }));
  }

  readonly pessoasPorUnidade = computed(() => {
    const counts = new Map<string, number>();
    for (const person of this.data.people()) {
      counts.set(this.data.unitName(person.unidadeId), (counts.get(this.data.unitName(person.unidadeId)) ?? 0) + 1);
    }
    return this.toBars([...counts.entries()]);
  });

  readonly solicitacoesPorStatus = computed(() => {
    const counts = new Map<string, number>();
    for (const request of this.data.requests()) {
      counts.set(request.status, (counts.get(request.status) ?? 0) + 1);
    }
    return this.toBars([...counts.entries()]);
  });

  readonly tesourariaPorCategoria = computed(() => {
    const sums = new Map<string, number>();
    for (const tx of this.data.transactions().filter(item => item.status !== 'estornado' && !item.movimentoInterno)) {
      const signed = (tx.tipo === 'saida' ? -tx.valorCentavos : tx.valorCentavos) / 100;
      sums.set(tx.categoria, (sums.get(tx.categoria) ?? 0) + signed);
    }
    const entries = [...sums.entries()].map(([label, value]) => [label, Math.abs(value)] as [string, number]);
    const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    const hints = new Map([...sums.entries()].map(([label, value]) => [label, fmt.format(value)]));
    return this.toBars(entries, hints);
  });

  readonly coberturaUnidades = computed(() => {
    const ids = new Set<string>();
    for (const person of this.data.people()) ids.add(person.unidadeId);
    for (const event of this.data.events()) ids.add(event.unidadeId);
    for (const tx of this.data.transactions()) ids.add(tx.unidadeId);
    return ids.size;
  });

  readonly unidadesOperacionaisNoRecorte = computed(() =>
    UNITS.filter(unit => unit.operacional && unit.tipo === 'congregacao' && this.context.isUnitInCurrentScope(unit.id)).length
  );

  readonly operacao = computed(() => {
    const scales = this.data.scales();
    const confirmadas = scales.filter(s => s.status === 'confirmada').length;
    const total = Math.max(1, scales.length);
    const notices = this.data.notices();
    const cienciaMedia = notices.length === 0 ? 0 : Math.round(notices.reduce((s, n) => s + n.ciencia, 0) / notices.length);
    const rows: BarRow[] = [
      { label: 'Escalas confirmadas', value: confirmadas, pct: Math.round((confirmadas / total) * 100), hint: `${confirmadas}/${scales.length}` },
      { label: 'Ciência média de avisos', value: cienciaMedia, pct: cienciaMedia, hint: `${cienciaMedia}%` },
      { label: 'Eventos no recorte', value: this.data.events().length },
      { label: 'Grupos ativos', value: this.data.groups().length }
    ];
    return rows;
  });
}
