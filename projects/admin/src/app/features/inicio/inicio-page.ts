import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { AvisosRepository } from '../../core/data/avisos.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { MOCK_TODAY } from '../../core/clock';
import { DatePipe } from '@angular/common';
import {
  LucideCalendarCheck,
  LucideCalendarDays,
  LucideChartLine,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideFileCheck,
  LucideInbox,
  LucideListChecks,
  LucideMegaphone,
  LucideRefreshCw,
  LucideShieldCheck,
  LucideTriangleAlert,
  LucideUsers,
  LucideWallet,
  LucideZap,
  type LucideIconInput
} from '@lucide/angular';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

type AttentionTone = 'warning' | 'danger' | 'info';

interface MetricItem {
  key: string;
  label: string;
  hint: string;
  route: string;
  value: () => number;
  spark: { line: string; area: string };
}

interface AttentionItem {
  icon: LucideIconInput;
  tone: AttentionTone;
  count: number;
  label: string;
  reason: string;
  route: string;
  capability: 'solicitacoes' | 'escalas' | 'tesouraria' | 'avisos';
}

@Component({
  selector: 'app-inicio-page',
  imports: [RouterLink, DatePipe, LucideDynamicIcon, KoPageHeaderComponent],
  template: `
    <ko-page-header [home]="true" [title]="saudacao()" [description]="dataHoje + ' · ' + context.profile().label" />

    <section class="metric-grid" aria-label="Resumo">
      @for (metric of metrics(); track metric.key; let first = $first) {
        <a class="metric-card" [class.metric-card--hero]="first" [routerLink]="metric.route">
          <strong>{{ metric.value() }}</strong>
          <span>{{ metric.label }}</span>
          <small>{{ metric.hint }}</small>
          <svg class="sparkline" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient [attr.id]="'spark-fill-' + metric.key" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="currentColor" stop-opacity=".16" />
                <stop offset="1" stop-color="currentColor" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path class="sparkline__area" [attr.d]="metric.spark.area" [attr.fill]="'url(#spark-fill-' + metric.key + ')'" />
            <path class="sparkline__line" [attr.d]="metric.spark.line" />
          </svg>
        </a>
      }
    </section>

    <div class="grid-2">
      <section class="panel">
        <header class="panel__header">
          <h2><svg class="panel__icon panel__icon--warning" [lucideIcon]="attentionIcon" [size]="15" [strokeWidth]="2" aria-hidden="true"></svg>Exige atenção</h2>
          <span class="mono">{{ atencao().length === 1 ? '1 pendência' : atencao().length + ' pendências' }}</span>
        </header>
        <div class="panel__body panel__body--flush">
          <div class="priority-list">
            @for (item of atencao(); track item.label) {
              <a class="priority-item" [routerLink]="item.route">
                <svg class="priority-item__icon" [class.priority-item__icon--warning]="item.tone === 'warning'" [class.priority-item__icon--danger]="item.tone === 'danger'" [class.priority-item__icon--info]="item.tone === 'info'" [lucideIcon]="item.icon" [size]="16" [strokeWidth]="1.9" aria-hidden="true"></svg>
                <span class="priority-item__count">{{ item.count }}</span>
                <span class="priority-item__copy"><strong>{{ item.label }}</strong><small>{{ item.reason }}</small></span>
                <svg class="priority-item__chevron" [lucideIcon]="chevronIcon" [size]="14" [strokeWidth]="2" aria-hidden="true"></svg>
              </a>
            } @empty {
              <p class="panel-empty">Nada pendente no momento.</p>
            }
          </div>
        </div>
      </section>
      @if (context.can('agenda')) { <section class="panel">
        <header class="panel__header">
          <h2><svg class="panel__icon" [lucideIcon]="calendarIcon" [size]="15" [strokeWidth]="1.9" aria-hidden="true"></svg>Próximos 7 dias</h2>
          <span class="mono">a partir de {{ today | date:'dd/MM' }}</span>
        </header>
        <div class="panel__body panel__body--flush">
          <div class="event-list">
            @for (event of proximosEventos(); track event.id) {
              <a class="event-item" routerLink="/gestao/agenda">
                <span class="event-item__date" aria-hidden="true"><strong>{{ event.data | date:'dd' }}</strong><small>{{ event.data | date:'MMM' }}</small></span>
                <span class="event-item__copy"><strong>{{ event.titulo }}</strong><small>{{ event.horario }} · {{ base.unitName(event.unidadeId) }}</small></span>
                <svg class="event-item__chevron" [lucideIcon]="chevronIcon" [size]="14" [strokeWidth]="2" aria-hidden="true"></svg>
              </a>
            } @empty {
              <p class="panel-empty">Nenhum evento nos próximos 7 dias.</p>
            }
          </div>
        </div>
      </section> }
    </div>

    <section class="panel">
      <header class="panel__header">
        <h2><svg class="panel__icon panel__icon--warm" [lucideIcon]="zapIcon" [size]="15" [strokeWidth]="1.9" aria-hidden="true"></svg>Ações rápidas</h2>
        <span class="mono">{{ context.profile().escopo }}</span>
      </header>
      <div class="panel__body panel__body--flush">
        <div class="action-strip">
          @for (action of actions(); track action.route) {
            <a class="action-chip" [routerLink]="action.route">
              <svg [lucideIcon]="action.icon" [size]="15" [strokeWidth]="1.9" aria-hidden="true"></svg>
              <span>{{ action.label }}</span>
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
  readonly base = inject(GestaoBaseRepository);
  readonly agenda = inject(AgendaRepository);
  readonly avisos = inject(AvisosRepository);
  readonly escalas = inject(EscalasRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly tesouraria = inject(TesourariaRepository);
  readonly today = MOCK_TODAY;

  readonly chevronIcon = LucideChevronRight;
  readonly attentionIcon = LucideTriangleAlert;
  readonly calendarIcon = LucideCalendarDays;
  readonly zapIcon = LucideZap;

  readonly dataHoje = new Date(MOCK_TODAY + 'T12:00:00')
    .toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  readonly saudacao = computed(() => {
    const hora = new Date().getHours();
    if (hora < 6) return 'Boa noite';
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  });

  readonly proximosEventos = computed(() => {
    const start = new Date(MOCK_TODAY + 'T00:00:00');
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return this.agenda.events()
      .filter(event => {
        const date = new Date(event.data + 'T00:00:00');
        return date >= start && date <= end;
      })
      .sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario))
      .slice(0, 6);
  });

  private seriesPorDia(datas: string[], inicio: Date, direcao: 'futuro' | 'passado'): number[] {
    const counts = Array.from({ length: 7 }, () => 0);
    for (const data of datas) {
      const dia = Math.round((new Date(data + 'T00:00:00').getTime() - inicio.getTime()) / 86400000);
      const index = direcao === 'futuro' ? dia : 6 + dia;
      if (index >= 0 && index < 7) counts[index]++;
    }
    return counts;
  }

  private readonly requestSparkSeries = computed(() => {
    const end = new Date(MOCK_TODAY + 'T00:00:00');
    return this.seriesPorDia(this.solicitacoes.requests().map(r => r.abertura), end, 'passado');
  });

  private readonly eventSparkSeries = computed(() => {
    const start = new Date(MOCK_TODAY + 'T00:00:00');
    return this.seriesPorDia(this.agenda.events().map(e => e.data), start, 'futuro');
  });

  private readonly peopleSparkSeries = computed(() => {
    const end = new Date(MOCK_TODAY + 'T00:00:00');
    return this.seriesPorDia(this.pessoas.people().map(p => p.atualizadoEm), end, 'passado');
  });

  private readonly scaleSparkSeries = computed(() => {
    const start = new Date(MOCK_TODAY + 'T00:00:00');
    return this.seriesPorDia(this.escalas.scales().map(s => s.data), start, 'futuro');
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

  readonly pendingCount = this.countUp(() => this.solicitacoes.pendingCount());
  readonly eventCount = this.countUp(() => this.proximosEventos().length);
  readonly peopleCount = this.countUp(() => this.pessoas.people().length);
  readonly scalesCount = this.countUp(() => this.escalas.scales().length);

  readonly metrics = computed<MetricItem[]>(() => {
    const all: (MetricItem & { capability: 'solicitacoes' | 'agenda' | 'pessoas' | 'escalas' })[] = [
      { capability: 'solicitacoes', key: 'requests', label: 'Solicitações pendentes', hint: 'aguardando tratamento', route: '/gestao/solicitacoes', value: this.pendingCount, spark: this.sparkPath(this.requestSparkSeries()) },
      { capability: 'agenda', key: 'events', label: 'Eventos nos próximos 7 dias', hint: 'na agenda da unidade', route: '/gestao/agenda', value: this.eventCount, spark: this.sparkPath(this.eventSparkSeries()) },
      { capability: 'pessoas', key: 'people', label: 'Pessoas cadastradas', hint: 'registros ativos e em revisão', route: '/gestao/pessoas', value: this.peopleCount, spark: this.sparkPath(this.peopleSparkSeries()) },
      { capability: 'escalas', key: 'scales', label: 'Escalas visíveis', hint: 'publicadas ou pendentes', route: '/gestao/escalas', value: this.scalesCount, spark: this.sparkPath(this.scaleSparkSeries()) }
    ];
    return all.filter(metric => this.context.can(metric.capability));
  });

  readonly atencao = computed<AttentionItem[]>(() => {
    const items: AttentionItem[] = [];
    const pendentes = this.solicitacoes.requests().filter(r => r.status === 'pendente').length;
    if (pendentes > 0) items.push({ icon: LucideInbox, tone: 'warning', count: pendentes, label: this.contagem(pendentes, 'solicitação pendente', 'solicitações pendentes'), reason: 'fila da secretaria', route: '/gestao/solicitacoes', capability: 'solicitacoes' });
    const escalasPendentes = this.escalas.scales().filter(s => s.status === 'pendente' && s.publicada).length;
    if (escalasPendentes > 0) items.push({ icon: LucideListChecks, tone: 'warning', count: escalasPendentes, label: this.contagem(escalasPendentes, 'escala sem confirmação', 'escalas sem confirmação'), reason: 'resposta operacional', route: '/gestao/escalas', capability: 'escalas' });
    const emSubstituicao = this.escalas.scales().filter(s => s.status === 'substituicao').length;
    if (emSubstituicao > 0) items.push({ icon: LucideRefreshCw, tone: 'info', count: emSubstituicao, label: this.contagem(emSubstituicao, 'escala em substituição', 'escalas em substituição'), reason: 'cobertura de evento', route: '/gestao/escalas', capability: 'escalas' });
    const txPendentes = this.tesouraria.transactions().filter(tx => tx.status === 'pendente').length;
    if (txPendentes > 0) items.push({ icon: LucideWallet, tone: 'danger', count: txPendentes, label: this.contagem(txPendentes, 'lançamento por conciliar', 'lançamentos por conciliar'), reason: 'bloqueia o fechamento', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria' });
    const prestAbertas = this.tesouraria.prestacoes().filter(pc => pc.status === 'aberta').length;
    if (prestAbertas > 0) items.push({ icon: LucideFileCheck, tone: 'warning', count: prestAbertas, label: this.contagem(prestAbertas, 'prestação aberta', 'prestações abertas'), reason: 'fechamento do período', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria' });
    const avisosBaixos = this.avisos.notices().filter(n => n.ciencia < 50).length;
    if (avisosBaixos > 0) items.push({ icon: LucideMegaphone, tone: 'info', count: avisosBaixos, label: this.contagem(avisosBaixos, 'aviso com ciência baixa', 'avisos com ciência baixa'), reason: 'comunicação institucional', route: '/gestao/avisos', capability: 'avisos' });
    return items.filter(item => this.context.can(item.capability));
  });

  private contagem(count: number, singular: string, plural: string): string {
    return count === 1 ? singular : plural;
  }

  readonly actions = computed(() => {
    const caps = this.context.profile().capabilities;
    const attentionRoutes = new Set(this.atencao().map(item => item.route));
    const all = [
      { capability: 'pessoas', icon: LucideUsers, label: 'Revisar pessoas e pendências cadastrais', route: '/gestao/pessoas' },
      { capability: 'solicitacoes', icon: LucideInbox, label: 'Tratar solicitações pendentes', route: '/gestao/solicitacoes' },
      { capability: 'escalas', icon: LucideCalendarCheck, label: 'Confirmar escalas da próxima semana', route: '/gestao/escalas' },
      { capability: 'tesouraria', icon: LucideChartLine, label: 'Conferir painel financeiro', route: '/gestao/tesouraria/painel' },
      { capability: 'acessos', icon: LucideShieldCheck, label: 'Revisar concessões de acesso', route: '/gestao/estrutura/acessos' },
      { capability: 'agenda', icon: LucideCalendarDays, label: 'Ver agenda institucional', route: '/gestao/agenda' }
    ];
    return all.filter(item => caps.includes(item.capability as never) && !attentionRoutes.has(item.route));
  });
}
