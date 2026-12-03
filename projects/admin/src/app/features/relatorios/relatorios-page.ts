import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';

@Component({
  selector: 'app-relatorios-page',
  template: `
    <div class="page-header"><div><h1>Relatórios</h1><p>Indicadores agregados fictícios para validar densidade e vocabulário.</p></div></div>
    <section class="metric-grid">
      <article class="metric-card"><strong>{{ data.people().length }}</strong><span>Pessoas</span><small>cadastro mockado</small></article>
      <article class="metric-card"><strong>{{ data.pendingCount() }}</strong><span>Trâmites pendentes</span><small>secretaria</small></article>
      <article class="metric-card"><strong>{{ data.groups().length }}</strong><span>Grupos</span><small>operação local</small></article>
      <article class="metric-card"><strong>{{ data.transactions().length }}</strong><span>Lançamentos</span><small>financeiro fictício</small></article>
    </section>
    <section class="panel"><header class="panel__header"><h2>Leituras possíveis</h2></header><div class="panel__body"><p>• Pendências por unidade</p><p>• Escalas sem confirmação</p><p>• Documentos emitidos por tipo</p><p>• Avisos com baixa ciência</p></div></section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RelatoriosPage { readonly data = inject(GestaoDataRepository); }
