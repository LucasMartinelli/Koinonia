import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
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
        <p>{{ context.profile().descricao }} Contexto atual: {{ context.unit().nome }}.</p>
      </div>
    </div>

    <section class="metric-grid" aria-label="Resumo fictício">
      @if (context.can('pessoas')) { <article class="metric-card"><strong>{{ data.people().length }}</strong><span>Pessoas no recorte</span><small>fixture determinística</small></article> }
      @if (context.can('solicitacoes')) { <article class="metric-card"><strong>{{ data.pendingCount() }}</strong><span>Solicitações pendentes</span><small>ação simulada disponível</small></article> }
      @if (context.can('agenda')) { <article class="metric-card"><strong>{{ proximosEventos().length }}</strong><span>Eventos nos próximos 7 dias</span><small>agenda mockada</small></article> }
      @if (context.can('escalas')) { <article class="metric-card"><strong>{{ data.scales().length }}</strong><span>Escalas visíveis</span><small>confirmações em memória</small></article> }
    </section>

    @if (data.lastMutation()) {
      <div class="notice"><span>{{ data.lastMutation() }}</span><span class="mono">mock</span></div>
    }

    <div class="grid-2">
      <section class="panel">
        <header class="panel__header"><h2>Exige atenção no recorte</h2><span class="mono">computado</span></header>
        <div class="panel__body">
          @for (item of atencao(); track item.label) {
            <p><a [routerLink]="item.route">{{ item.label }}</a><span class="muted"> — {{ item.reason }}</span></p>
          } @empty {
            <p class="muted">Nada pendente no recorte fictício — estado vazio de cockpit.</p>
          }
        </div>
      </section>
      @if (context.can('agenda')) { <section class="panel">
        <header class="panel__header"><h2>Próximos 7 dias</h2><span class="mono">a partir de {{ today | date:'dd/MM' }}</span></header>
        <div class="panel__body">
          @for (event of proximosEventos(); track event.id) {
            <p><a routerLink="/gestao/agenda"><strong>{{ event.data | date:'dd/MM' }}</strong> {{ event.horario }} — {{ event.titulo }}</a> <span class="muted event-unit">{{ data.unitName(event.unidadeId) }}</span></p>
          } @empty {
            <p class="muted">Nenhum evento fictício nos próximos 7 dias deste recorte.</p>
          }
        </div>
      </section> }
    </div>

    <div class="grid-2">
      <section class="panel">
        <header class="panel__header"><h2>Próximas ações do perfil</h2><span class="mono">{{ context.profile().id }}</span></header>
        <div class="panel__body">
          @for (action of actions(); track action.route) {
            <p><a [routerLink]="action.route">{{ action.label }}</a> <span class="muted">— {{ action.reason }}</span></p>
          } @empty {
            <p class="muted">Este perfil possui poucas ações operacionais nesta fatia.</p>
          }
        </div>
      </section>
      <section class="panel">
        <header class="panel__header"><h2>Contexto e limites do mock</h2></header>
        <div class="panel__body">
          <p><strong>Unidade:</strong> {{ context.unit().nome }}</p>
          <p><strong>Escopo:</strong> {{ context.profile().escopo }}</p>
          <p class="muted">Nenhum dado é real. Menus e ações são derivados de um preset de perfil, não de autenticação.</p>
        </div>
      </section>
    </div>
  `,
  styles: [`.event-unit::before{content:" ";white-space:pre}`],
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

  readonly atencao = computed(() => {
    const items: { label: string; reason: string; route: string; capability: 'solicitacoes' | 'escalas' | 'tesouraria' | 'avisos' }[] = [];
    const pendentes = this.data.requests().filter(r => r.status === 'pendente').length;
    if (pendentes > 0) items.push({ label: `${pendentes} solicitação(ões) pendente(s)`, reason: 'fila da secretaria', route: '/gestao/solicitacoes', capability: 'solicitacoes' });
    const escalasPendentes = this.data.scales().filter(s => s.status === 'pendente' && s.publicada).length;
    if (escalasPendentes > 0) items.push({ label: `${escalasPendentes} escala(s) sem confirmação`, reason: 'resposta operacional', route: '/gestao/escalas', capability: 'escalas' });
    const emSubstituicao = this.data.scales().filter(s => s.status === 'substituicao').length;
    if (emSubstituicao > 0) items.push({ label: `${emSubstituicao} escala(s) em substituição`, reason: 'cobertura de evento', route: '/gestao/escalas', capability: 'escalas' });
    const txPendentes = this.data.transactions().filter(tx => tx.status === 'pendente').length;
    if (txPendentes > 0) items.push({ label: `${txPendentes} lançamento(s) por conciliar`, reason: 'bloqueia fechamento fictício', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria' });
    const prestAbertas = this.data.prestacoes().filter(pc => pc.status === 'aberta').length;
    if (prestAbertas > 0) items.push({ label: `${prestAbertas} prestação(ões) aberta(s)`, reason: 'fechamento do período', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria' });
    const avisosBaixos = this.data.notices().filter(n => n.ciencia < 50).length;
    if (avisosBaixos > 0) items.push({ label: `${avisosBaixos} aviso(s) com ciência baixa`, reason: 'comunicação institucional', route: '/gestao/avisos', capability: 'avisos' });
    return items.filter(item => this.context.can(item.capability));
  });

  readonly actions = computed(() => {
    const caps = this.context.profile().capabilities;
    const all = [
      { capability: 'pessoas', label: 'Revisar pessoas e pendências cadastrais', route: '/gestao/pessoas', reason: 'rotina de secretaria' },
      { capability: 'solicitacoes', label: 'Tratar solicitações pendentes', route: '/gestao/solicitacoes', reason: `${this.data.pendingCount()} pendências fictícias` },
      { capability: 'escalas', label: 'Confirmar escalas da próxima semana', route: '/gestao/escalas', reason: 'simulação de resposta operacional' },
      { capability: 'tesouraria', label: 'Conferir painel financeiro fictício', route: '/gestao/tesouraria/painel', reason: 'vocabulário e navegação' },
      { capability: 'acessos', label: 'Revisar concessões de acesso', route: '/gestao/estrutura/acessos', reason: 'administração da instância' },
      { capability: 'agenda', label: 'Ver agenda institucional', route: '/gestao/agenda', reason: 'próximos eventos' }
    ];
    return all.filter(item => caps.includes(item.capability as never));
  });
}
