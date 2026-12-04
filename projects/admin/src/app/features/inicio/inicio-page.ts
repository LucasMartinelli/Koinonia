import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppContextService } from '../../core/context/app-context.service';
import { MOCK_TODAY } from '../../core/models';
import { DatePipe } from '@angular/common';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';

@Component({
  selector: 'app-inicio-page',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="page-header">
      <div>
        <h1>Início — {{ context.profile().label }}</h1>
        <p>{{ context.profile().descricao }}</p>
      </div>
    </div>

    <section class="metric-grid" aria-label="Resumo">
      @if (context.can('solicitacoes')) { <a class="metric-card" [class.metric-card--hero]="hero() === 'solicitacoes'" routerLink="/gestao/solicitacoes"><strong>{{ pendingCount() }}</strong><span>Solicitações pendentes</span><small>aguardando tratamento</small>
        <svg class="sparkline" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="spark-fill-requests" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
          <path class="sparkline__area" [attr.d]="requestSpark().area" fill="url(#spark-fill-requests)" />
          <path class="sparkline__line" [attr.d]="requestSpark().line" pathLength="1" />
        </svg>
      </a> }
      @if (context.can('agenda')) { <a class="metric-card" [class.metric-card--hero]="hero() === 'agenda'" routerLink="/gestao/agenda"><strong>{{ eventCount() }}</strong><span>Eventos nos próximos 7 dias</span><small>na agenda da unidade</small>
        <svg class="sparkline" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="spark-fill-events" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
          <path class="sparkline__area" [attr.d]="spark().area" fill="url(#spark-fill-events)" />
          <path class="sparkline__line" [attr.d]="spark().line" pathLength="1" />
        </svg>
      </a> }
      @if (context.can('pessoas')) { <a class="metric-card" [class.metric-card--hero]="hero() === 'pessoas'" routerLink="/gestao/pessoas"><strong>{{ peopleCount() }}</strong><span>Pessoas cadastradas</span><small>registros ativos e em revisão</small></a> }
      @if (context.can('escalas')) { <a class="metric-card" [class.metric-card--hero]="hero() === 'escalas'" routerLink="/gestao/escalas"><strong>{{ scalesCount() }}</strong><span>Escalas visíveis</span><small>publicadas ou pendentes</small></a> }
    </section>

    @if (data.lastMutation()) {
      <div class="notice"><span>{{ data.lastMutation() }}</span></div>
    }

    <div class="grid-2">
      <section class="panel">
        <header class="panel__header"><h2>Exige atenção</h2></header>
        <div class="panel__body panel__body--flush">
          <div class="priority-list">
            @for (item of atencao(); track item.label) {
              <a class="priority-item" [class.priority-item--warning]="item.capability === 'solicitacoes' || item.capability === 'avisos'" [class.priority-item--danger]="item.capability === 'tesouraria'" [routerLink]="item.route">
                <span class="priority-item__signal" aria-hidden="true"></span>
                <span class="priority-item__copy"><strong>{{ item.label }}</strong><small>{{ item.reason }}</small></span>
                <span class="priority-item__arrow" aria-hidden="true">→</span>
              </a>
            } @empty {
              <p class="panel-empty">Nada pendente no momento.</p>
            }
          </div>
        </div>
      </section>
      @if (context.can('agenda')) { <section class="panel">
        <header class="panel__header"><h2>Próximos 7 dias</h2><span class="mono">a partir de {{ today | date:'dd/MM' }}</span></header>
        <div class="panel__body panel__body--flush">
          <div class="event-list">
            @for (event of proximosEventos(); track event.id) {
              <a class="event-item" routerLink="/gestao/agenda">
                <span class="event-item__date" aria-hidden="true"><strong>{{ event.data | date:'dd' }}</strong><small>{{ event.data | date:'MMM' }}</small></span>
                <span class="event-item__copy"><strong>{{ event.titulo }}</strong><small>{{ event.horario }} · {{ data.unitName(event.unidadeId) }}</small></span>
              </a>
            } @empty {
              <p class="panel-empty">Nenhum evento nos próximos 7 dias.</p>
            }
          </div>
        </div>
      </section> }
    </div>

    <section class="panel">
      <header class="panel__header"><h2>Ações rápidas</h2><span class="mono">{{ context.profile().escopo }}</span></header>
      <div class="panel__body panel__body--flush">
        <div class="action-list action-list--grid">
          @for (action of actions(); track action.route) {
            <a class="action-item" [routerLink]="action.route">
              <span class="action-item__copy"><strong>{{ action.label }}</strong><small>{{ action.reason }}</small></span>
              <span class="action-item__arrow" aria-hidden="true">→</span>
            </a>
          } @empty {
            <p class="panel-empty">As pendências atuais já estão concentradas no painel de atenção.</p>
          }
        </div>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InicioPage {
  readonly context = inject(AppContextService);
  readonly data = inject(GestaoDataRepository);
  readonly today = MOCK_TODAY;

  readonly proximosEventos = computed(() => {
    const start = new Date(MOCK_TODAY + 'T00:00:00');
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return this.data.events()
      .filter(event => {
        const date = new Date(event.data + 'T00:00:00');
        return date >= start && date <= end;
      })
      .sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario))
      .slice(0, 6);
  });

  readonly hero = computed(() => {
    for (const cap of ['solicitacoes', 'agenda', 'pessoas', 'escalas'] as const) {
      if (this.context.can(cap)) return cap;
    }
    return null;
  });

  private readonly sparkSeries = computed(() => {
    const start = new Date(MOCK_TODAY + 'T00:00:00');
    const counts = Array.from({ length: 7 }, () => 0);
    for (const event of this.data.events()) {
      const day = Math.round((new Date(event.data + 'T00:00:00').getTime() - start.getTime()) / 86400000);
      if (day >= 0 && day < 7) counts[day]++;
    }
    return counts;
  });

  private readonly requestSparkSeries = computed(() => {
    const end = new Date(MOCK_TODAY + 'T00:00:00');
    const counts = Array.from({ length: 7 }, () => 0);
    for (const request of this.data.requests()) {
      const day = Math.round((end.getTime() - new Date(request.abertura + 'T00:00:00').getTime()) / 86400000);
      const index = 6 - day;
      if (index >= 0 && index < 7) counts[index]++;
    }
    return counts;
  });

  private sparkPath(counts: number[]): { line: string; area: string } {
    const max = Math.max(...counts, 1);
    const pts = counts.map((c, i) => [i * 100 / 6, 30 - (c / max) * 26]);
    const clamp = (y: number) => Math.min(30, Math.max(2, y));
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = clamp(p1[1] + (p2[1] - p0[1]) / 6);
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = clamp(p2[1] - (p3[1] - p1[1]) / 6);
      d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return { line: d, area: `${d}L100,32L0,32Z` };
  }

  readonly spark = computed(() => this.sparkPath(this.sparkSeries()));
  readonly requestSpark = computed(() => this.sparkPath(this.requestSparkSeries()));

  private countUp(source: () => number): () => number {
    const value = signal(0);
    const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    effect((onCleanup) => {
      const target = source();
      if (reduce) { value.set(target); return; }
      const from = untracked(() => value());
      if (from === target) return;
      const started = performance.now();
      const duration = 520;
      let raf = 0;
      const step = (now: number) => {
        const progress = Math.min(1, (now - started) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        value.set(Math.round(from + (target - from) * eased));
        if (progress < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
      onCleanup(() => cancelAnimationFrame(raf));
    });
    return value.asReadonly();
  }

  readonly pendingCount = this.countUp(() => this.data.pendingCount());
  readonly eventCount = this.countUp(() => this.proximosEventos().length);
  readonly peopleCount = this.countUp(() => this.data.people().length);
  readonly scalesCount = this.countUp(() => this.data.scales().length);

  readonly atencao = computed(() => {
    const items: { label: string; reason: string; route: string; capability: 'solicitacoes' | 'escalas' | 'tesouraria' | 'avisos' }[] = [];
    const pendentes = this.data.requests().filter(r => r.status === 'pendente').length;
    if (pendentes > 0) items.push({ label: this.contagem(pendentes, 'solicitação pendente', 'solicitações pendentes'), reason: 'fila da secretaria', route: '/gestao/solicitacoes', capability: 'solicitacoes' });
    const escalasPendentes = this.data.scales().filter(s => s.status === 'pendente' && s.publicada).length;
    if (escalasPendentes > 0) items.push({ label: this.contagem(escalasPendentes, 'escala sem confirmação', 'escalas sem confirmação'), reason: 'resposta operacional', route: '/gestao/escalas', capability: 'escalas' });
    const emSubstituicao = this.data.scales().filter(s => s.status === 'substituicao').length;
    if (emSubstituicao > 0) items.push({ label: this.contagem(emSubstituicao, 'escala em substituição', 'escalas em substituição'), reason: 'cobertura de evento', route: '/gestao/escalas', capability: 'escalas' });
    const txPendentes = this.data.transactions().filter(tx => tx.status === 'pendente').length;
    if (txPendentes > 0) items.push({ label: this.contagem(txPendentes, 'lançamento por conciliar', 'lançamentos por conciliar'), reason: 'bloqueia o fechamento', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria' });
    const prestAbertas = this.data.prestacoes().filter(pc => pc.status === 'aberta').length;
    if (prestAbertas > 0) items.push({ label: this.contagem(prestAbertas, 'prestação aberta', 'prestações abertas'), reason: 'fechamento do período', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria' });
    const avisosBaixos = this.data.notices().filter(n => n.ciencia < 50).length;
    if (avisosBaixos > 0) items.push({ label: this.contagem(avisosBaixos, 'aviso com ciência baixa', 'avisos com ciência baixa'), reason: 'comunicação institucional', route: '/gestao/avisos', capability: 'avisos' });
    return items.filter(item => this.context.can(item.capability));
  });

  private contagem(count: number, singular: string, plural: string): string {
    return `${count} ${count === 1 ? singular : plural}`;
  }

  readonly actions = computed(() => {
    const caps = this.context.profile().capabilities;
    const attentionRoutes = new Set(this.atencao().map(item => item.route));
    const all = [
      { capability: 'pessoas', label: 'Revisar pessoas e pendências cadastrais', route: '/gestao/pessoas', reason: 'rotina de secretaria' },
      { capability: 'solicitacoes', label: 'Tratar solicitações pendentes', route: '/gestao/solicitacoes', reason: `${this.data.pendingCount()} na fila` },
      { capability: 'escalas', label: 'Confirmar escalas da próxima semana', route: '/gestao/escalas', reason: 'respostas operacionais' },
      { capability: 'tesouraria', label: 'Conferir painel financeiro', route: '/gestao/tesouraria/painel', reason: 'visão consolidada' },
      { capability: 'acessos', label: 'Revisar concessões de acesso', route: '/gestao/estrutura/acessos', reason: 'permissões e vigências' },
      { capability: 'agenda', label: 'Ver agenda institucional', route: '/gestao/agenda', reason: 'próximos compromissos' }
    ];
    return all.filter(item => caps.includes(item.capability as never) && !attentionRoutes.has(item.route));
  });
}
