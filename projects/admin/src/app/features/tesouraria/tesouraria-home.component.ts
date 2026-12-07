import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideArrowRightLeft,
  LucideChevronRight,
  LucideCircleCheck,
  LucideCircleMinus,
  LucideCirclePlus,
  LucideClipboardCheck,
  LucideDynamicIcon,
  LucideReceipt,
  type LucideIconInput
} from '@lucide/angular';
import { MOCK_TODAY } from '../../core/clock';
import { AppContextService } from '../../core/context/app-context.service';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { repasseValidoEntre } from '../../core/estrutura/unit-hierarchy';
import type { PrestacaoContas, PrestacaoStatus, TransactionItem } from '../../core/models';
import { UNITS } from '../../core/models';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoRevealOnceDirective } from '../../shared/motion/reveal-once.directive';
import { BrlCentavosPipe, formatarBrlCentavos } from '../../shared/pipes/brl-centavos.pipe';
import { competenciaAnterior, competenciaLabel } from './competencia';

type PendencyTone = 'critical' | 'attention' | 'neutral';
type StepState = 'done' | 'current' | 'blocked' | 'upcoming';

interface TreasuryPendency {
  key: string;
  tone: PendencyTone;
  count: number;
  title: string;
  detail: string;
  action: string;
  route: string;
  queryParams?: Record<string, string>;
}

interface TreasuryQuickAction {
  key: string;
  icon: LucideIconInput;
  label: string;
  route: string;
  queryParams?: Record<string, string>;
}

interface ClosingStep {
  key: string;
  label: string;
  detail: string;
  state: StepState;
}

function mesCurto(iso: string): string {
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return meses[Number(iso.slice(5, 7)) - 1] ?? iso.slice(5, 7);
}

function plural(count: number, singular: string, pluralLabel: string): string {
  return count === 1 ? singular : pluralLabel;
}

@Component({
  selector: 'app-tesouraria-home',
  imports: [RouterLink, LucideDynamicIcon, KoPageHeaderComponent, KoStatusIndicatorComponent, KoRevealOnceDirective, BrlCentavosPipe],
  template: `
    <ko-page-header [home]="true" [title]="saudacao()" [description]="dataHoje" />

    <section class="financial-ledger" aria-labelledby="financial-title" [koRevealOnce]="'treasury-financial-ledger'">
      <header class="financial-ledger__header">
        <div>
          <h2 id="financial-title">Situação financeira</h2>
          <p>{{ competenciaAtualRotulo }} · mês em andamento</p>
        </div>
        <a class="text-link" routerLink="/gestao/tesouraria/painel">Painel financeiro<svg [lucideIcon]="arrowIcon" [size]="13" [strokeWidth]="2" aria-hidden="true"></svg></a>
      </header>

      <div class="financial-ledger__measures">
        <div class="ledger-measure ledger-measure--balance">
          <span>Saldo registrado</span>
          @if (temHistoricoCaixa()) {
            <strong [class.ledger-measure__value--negative]="saldoRegistrado() < 0">{{ saldoRegistrado() | brlCentavos }}</strong>
          } @else {
            <strong class="ledger-measure__value--empty">—</strong>
          }
          <small>{{ nivelSuperior() ? 'posição consolidada nos registros do recorte' : 'posição acumulada nos registros do caixa' }}</small>
        </div>
        <div class="ledger-measure">
          <span>Entradas no mês</span>
          @if (temEntradasMes()) {
            <strong>{{ entradasMes() | brlCentavos }}</strong>
          } @else {
            <strong class="ledger-measure__value--empty">—</strong>
          }
          <small>{{ temEntradasMes() ? 'sem repasses ou estornos' : 'nenhuma entrada registrada no período' }}</small>
        </div>
        <div class="ledger-measure">
          <span>Saídas no mês</span>
          @if (temSaidasMes()) {
            <strong>{{ saidasMes() | brlCentavos }}</strong>
          } @else {
            <strong class="ledger-measure__value--empty">—</strong>
          }
          <small>{{ temSaidasMes() ? 'despesas operacionais' : 'nenhuma saída no período' }}</small>
        </div>
        <div class="ledger-measure">
          <span>Resultado do mês</span>
          @if (temMovimentoMes()) {
            <strong [class.ledger-measure__value--negative]="resultadoMes() < 0"><em>{{ resultadoMes() >= 0 ? '+' : '−' }}</em>{{ valorAbsoluto(resultadoMes()) | brlCentavos }}</strong>
          } @else {
            <strong class="ledger-measure__value--empty">—</strong>
          }
          <small>{{ temMovimentoMes() ? 'entradas − saídas no período' : 'sem movimento financeiro no período' }}</small>
        </div>
      </div>
    </section>

    <div class="treasury-layout">
      <div class="treasury-main">
        <section class="operations-panel" aria-label="Rotina operacional da tesouraria" [koRevealOnce]="'treasury-operations'">
          @if (quickActions().length > 0) {
            <nav class="treasury-actions" aria-label="Ações rápidas da tesouraria">
              @for (action of quickActions(); track action.key) {
                <a class="treasury-action" [routerLink]="action.route" [queryParams]="action.queryParams">
                  <svg [lucideIcon]="action.icon" [size]="16" [strokeWidth]="1.9" aria-hidden="true"></svg>
                  <span>{{ action.label }}</span>
                </a>
              }
            </nav>
          }

          <section class="treasury-pendencies" aria-labelledby="treasury-pendencies-title">
            <header class="section-heading">
              <div>
                <h2 id="treasury-pendencies-title">Pendências financeiras</h2>
              </div>
              @if (totalPendencias() > 0) {
                <span>{{ totalPendencias() }} {{ totalPendencias() === 1 ? 'item' : 'itens' }}</span>
              }
            </header>

            @if (pendencias().length > 0) {
              <div class="pendency-list">
                @for (item of pendencias(); track item.key) {
                  <a class="pendency-item" [class.pendency-item--critical]="item.tone === 'critical'" [routerLink]="item.route" [queryParams]="item.queryParams">
                    <span class="pendency-item__count">{{ item.count }}</span>
                    <span class="pendency-item__copy"><strong>{{ item.title }}</strong><small>{{ item.detail }}</small></span>
                    <span class="pendency-item__action"><span>{{ item.action }}</span><svg [lucideIcon]="chevronIcon" [size]="14" [strokeWidth]="2" aria-hidden="true"></svg></span>
                  </a>
                }
              </div>
            } @else {
              <div class="pendency-empty">
                <svg [lucideIcon]="checkIcon" [size]="20" [strokeWidth]="1.8" aria-hidden="true"></svg>
                <span><strong>Nenhuma pendência financeira</strong><small>Conciliação, comprovantes e fechamento estão em dia.</small></span>
              </div>
            }
          </section>
        </section>

        <section class="movements-panel" aria-labelledby="movements-title" [koRevealOnce]="'treasury-movements'">
          <header class="section-heading section-heading--panel">
            <div>
              <h2 id="movements-title">Movimentações recentes</h2>
              <p>Últimos registros do caixa no recorte atual</p>
            </div>
            <a class="text-link" routerLink="/gestao/tesouraria/lancamentos">Todos os lançamentos<svg [lucideIcon]="arrowIcon" [size]="13" [strokeWidth]="2" aria-hidden="true"></svg></a>
          </header>

          @if (movimentosRecentes().length > 0) {
            <div class="movement-list">
              @for (tx of movimentosRecentes(); track tx.id) {
                <a class="movement-item" routerLink="/gestao/tesouraria/lancamentos">
                  <time class="movement-item__date" [attr.datetime]="tx.data"><strong>{{ tx.data.slice(8, 10) }}</strong><small>{{ mesCurto(tx.data) }}</small></time>
                  <span class="movement-item__copy">
                    <strong>{{ tx.descricao }}</strong>
                    <small>{{ movimentoMeta(tx) }}</small>
                  </span>
                  <span class="movement-item__amount">
                    <strong [class.movement-item__amount--inactive]="tx.status === 'estornado'">{{ tx.tipo === 'saida' ? '−' : '+' }} {{ tx.valorCentavos | brlCentavos }}</strong>
                    <small>{{ transactionStatusLabel(tx.status) }}</small>
                  </span>
                </a>
              }
            </div>
          } @else {
            <div class="movement-empty">
              <svg [lucideIcon]="receiptIcon" [size]="22" [strokeWidth]="1.7" aria-hidden="true"></svg>
              <span><strong>Nenhuma movimentação registrada</strong><small>Os lançamentos do caixa aparecerão aqui.</small></span>
            </div>
          }
        </section>
      </div>

      <aside class="treasury-side" aria-label="Fechamento e prestação de contas" [koRevealOnce]="'treasury-closing'">
        <section class="closing-panel" aria-labelledby="closing-title">
          <header class="section-heading section-heading--side">
            <div>
              <h2 id="closing-title">Prestação de contas</h2>
              <p>Competência {{ competenciaFechamentoRotulo }}</p>
            </div>
            <a class="text-link" routerLink="/gestao/tesouraria/prestacao-contas">Ver prestação<svg [lucideIcon]="arrowIcon" [size]="13" [strokeWidth]="2" aria-hidden="true"></svg></a>
          </header>

          <div class="closing-focus">
            <div>
              <span class="closing-focus__label">Situação atual</span>
              @if (prestacaoFechamento(); as pc) {
                <ko-status-indicator [label]="prestacaoStatusLabel(pc.status)" [status]="pc.status" />
              } @else {
                <ko-status-indicator label="Não iniciada" tone="inactive" />
              }
            </div>
            <div class="closing-focus__count"><strong>{{ lancamentosFechamento().length }}</strong><span>{{ lancamentosFechamento().length === 1 ? 'lançamento' : 'lançamentos' }}</span></div>
          </div>

          <p class="closing-summary">{{ resumoPrestacao() }}</p>

          @if (prestacaoFechamento()?.motivoDevolucao) {
            <div class="closing-alert" role="status">
              <strong>Devolução registrada</strong>
              <span>{{ prestacaoFechamento()?.motivoDevolucao }}</span>
            </div>
          }

          <ol class="closing-steps" aria-label="Etapas do fechamento">
            @for (step of etapasFechamento(); track step.key) {
              <li class="closing-step" [class.closing-step--done]="step.state === 'done'" [class.closing-step--current]="step.state === 'current'" [class.closing-step--blocked]="step.state === 'blocked'">
                <span class="closing-step__marker" aria-hidden="true">@if (step.state === 'done') { <svg [lucideIcon]="checkIcon" [size]="11" [strokeWidth]="2.4"></svg> }</span>
                <span class="closing-step__copy"><strong>{{ step.label }}</strong><small>{{ step.detail }}</small></span>
              </li>
            }
          </ol>

          <dl class="closing-metrics">
            <div><dt>Conciliados</dt><dd>{{ conciliadosFechamento().length }}</dd></div>
            <div><dt>Pendentes</dt><dd [class.closing-metrics__dd--blocked]="pendentesFechamento().length > 0">{{ pendentesFechamento().length }}</dd></div>
            <div><dt>Resultado</dt><dd>@if (temMovimentoExternoFechamento()) { {{ movimentoFechamento() >= 0 ? '+' : '−' }} {{ valorAbsoluto(movimentoFechamento()) | brlCentavos }} } @else { — }</dd></div>
          </dl>

          <div class="closing-next">
            <span>Próximo passo</span>
            <a [routerLink]="proximaAcao().route" [queryParams]="proximaAcao().queryParams"><strong>{{ proximaAcao().label }}</strong><small>{{ proximaAcao().detail }}</small><svg [lucideIcon]="chevronIcon" [size]="15" [strokeWidth]="2" aria-hidden="true"></svg></a>
          </div>

          @if (nivelSuperior() && fechamentoRede(); as rede) {
            <div class="network-closing">
              <h3>Rede supervisionada</h3>
              <div>
                <span><strong>{{ rede.emRevisao }}</strong> em revisão</span>
                <span><strong>{{ rede.emAjuste }}</strong> em ajuste</span>
                <span><strong>{{ rede.homologadas }}</strong> homologadas</span>
              </div>
            </div>
          }
        </section>
      </aside>
    </div>
  `,
  styles: [`
    :host{display:block}
    .text-link{display:inline-flex;align-items:center;gap:5px;color:var(--color-brand-primary);font-size:12px;font-weight:700;line-height:1.2;text-decoration:none;white-space:nowrap}
    .text-link:hover{color:var(--color-brand-primary-strong)}
    .section-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
    .section-heading h2{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:16px;font-weight:600;letter-spacing:-0.015em;line-height:1.2;text-wrap:balance}
    .section-heading p{margin:4px 0 0;color:var(--color-text-secondary);font-size:13px;line-height:1.45;text-wrap:pretty}
    .section-heading>span{flex:0 0 auto;padding-top:2px;color:var(--color-text-tertiary);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
    .financial-ledger{margin-bottom:24px;padding:21px 24px 18px;border:1px solid var(--hairline);border-radius:16px;background:linear-gradient(180deg,var(--color-surface-canvas) 0%,color-mix(in srgb,var(--color-surface-muted) 26%,var(--color-surface-canvas)) 100%)}
    .financial-ledger__header{display:flex;align-items:flex-start;justify-content:space-between;gap:18px;padding-bottom:17px}
    .financial-ledger__header h2{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:17px;font-weight:600;letter-spacing:-0.018em;line-height:1.15}
    .financial-ledger__header p{margin:5px 0 0;color:var(--color-text-secondary);font-size:13px;line-height:1.35}
    .financial-ledger__measures{display:grid;grid-template-columns:minmax(220px,1.34fr) repeat(3,minmax(145px,.88fr));border-top:1px solid var(--hairline)}
    .ledger-measure{min-width:0;padding:17px 20px 0;border-left:1px solid var(--hairline)}
    .ledger-measure:first-child{padding-left:0;border-left:0}
    .ledger-measure>span{display:block;color:var(--color-text-secondary);font-size:12px;font-weight:650;line-height:1.25}
    .ledger-measure>strong{display:flex;min-height:38px;align-items:baseline;margin-top:7px;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:25px;font-variant-numeric:tabular-nums slashed-zero;font-weight:600;letter-spacing:-0.044em;line-height:1;white-space:nowrap}
    .ledger-measure--balance>strong{font-size:34px;letter-spacing:-0.052em}
    .ledger-measure>strong em{margin-right:4px;color:var(--color-text-tertiary);font-size:.68em;font-style:normal;font-weight:600;letter-spacing:-0.02em}
    .ledger-measure__value--negative{color:var(--color-status-danger)}
    .ledger-measure__value--empty{color:var(--color-text-tertiary);font-weight:500}
    .ledger-measure>small{display:block;margin-top:8px;color:var(--color-text-secondary);font-size:11.5px;line-height:1.35;text-wrap:pretty}
    .treasury-layout{display:grid;grid-template-columns:minmax(0,1.46fr) minmax(315px,.92fr);gap:24px;align-items:start}
    .treasury-main{min-width:0}
    .operations-panel,.movements-panel,.closing-panel{border:1px solid var(--hairline);border-radius:14px;background:var(--color-surface-canvas)}
    .operations-panel{overflow:hidden}
    .treasury-actions{display:flex;flex-wrap:wrap;gap:2px;padding:8px;border-bottom:1px solid var(--hairline);background:color-mix(in srgb,var(--color-surface-muted) 38%,var(--color-surface-canvas))}
    .treasury-action{display:flex;min-width:126px;min-height:42px;align-items:center;justify-content:center;flex:1 1 126px;gap:8px;padding:7px 10px;border-radius:9px;color:var(--color-text-secondary);font-size:13px;font-weight:700;line-height:1.2;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .treasury-action svg{flex:0 0 auto;color:var(--color-text-tertiary);transition:color var(--motion-duration-fast) var(--motion-ease-standard)}
    .treasury-action:hover{background:var(--accent-softer);color:var(--color-brand-primary-strong)}
    .treasury-action:hover svg{color:var(--color-brand-primary)}
    .treasury-action:active{background:color-mix(in srgb,var(--color-brand-primary) 10%,var(--color-surface-canvas))}
    .treasury-pendencies{padding:18px 0 8px}
    .treasury-pendencies>.section-heading{padding:0 20px 13px}
    .pendency-list{display:grid;border-top:1px solid var(--hairline)}
    .pendency-item{display:grid;grid-template-columns:43px minmax(0,1fr) auto;align-items:center;min-height:58px;gap:14px;padding:8px 20px;border-bottom:1px solid var(--hairline);color:inherit;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .pendency-item:last-child{border-bottom:0}
    .pendency-item:hover{background:color-mix(in srgb,var(--color-text-primary) 2.4%,transparent)}
    .pendency-item:active{background:color-mix(in srgb,var(--color-text-primary) 4.2%,transparent)}
    .pendency-item__count{color:var(--color-text-primary);font-family:var(--font-family-display);font-size:20px;font-variant-numeric:tabular-nums slashed-zero;font-weight:600;letter-spacing:-0.03em;line-height:1;text-align:right}
    .pendency-item--critical .pendency-item__count{color:var(--color-status-danger)}
    .pendency-item__copy{display:grid;min-width:0;line-height:1.25}
    .pendency-item__copy strong{overflow:hidden;color:var(--color-text-primary);font-size:13.5px;font-weight:700;text-overflow:ellipsis;white-space:nowrap}
    .pendency-item__copy small{display:-webkit-box;margin-top:2px;overflow:hidden;color:var(--color-text-secondary);font-size:12.5px;-webkit-box-orient:vertical;-webkit-line-clamp:2}
    .pendency-item__action{display:inline-flex;align-items:center;gap:3px;color:var(--color-brand-primary);font-size:12px;font-weight:700;white-space:nowrap}
    .pendency-item__action svg{color:var(--color-text-tertiary)}
    .pendency-empty{display:flex;align-items:center;gap:12px;margin:0 20px 12px;padding:15px 16px;border-radius:10px;background:color-mix(in srgb,var(--color-surface-muted) 48%,transparent);color:var(--color-text-secondary)}
    .pendency-empty svg{flex:0 0 auto;color:var(--color-status-success)}
    .pendency-empty span{display:grid;line-height:1.3}
    .pendency-empty strong{color:var(--color-text-primary);font-size:13px}
    .pendency-empty small{font-size:12px}
    .movements-panel{margin-top:24px;overflow:hidden}
    .section-heading--panel{padding:18px 20px 13px}
    .movement-list{display:grid;border-top:1px solid var(--hairline)}
    .movement-item{display:grid;grid-template-columns:45px minmax(0,1fr) auto;align-items:center;min-height:61px;gap:14px;padding:8px 20px;border-bottom:1px solid var(--hairline);color:inherit;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .movement-item:last-child{border-bottom:0}
    .movement-item:hover{background:color-mix(in srgb,var(--color-text-primary) 2.2%,transparent)}
    .movement-item__date{display:grid;justify-items:end;color:var(--color-text-tertiary);line-height:1.05;text-transform:lowercase}
    .movement-item__date strong{color:var(--color-text-primary);font-family:var(--font-family-display);font-size:17px;font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:-0.025em}
    .movement-item__date small{margin-top:3px;font-size:10.5px;font-weight:650}
    .movement-item__copy{display:grid;min-width:0;line-height:1.25}
    .movement-item__copy strong{overflow:hidden;color:var(--color-text-primary);font-size:13.5px;font-weight:700;text-overflow:ellipsis;white-space:nowrap}
    .movement-item__copy small{overflow:hidden;margin-top:2px;color:var(--color-text-secondary);font-size:12px;text-overflow:ellipsis;white-space:nowrap}
    .movement-item__amount{display:grid;justify-items:end;line-height:1.2;text-align:right}
    .movement-item__amount strong{color:var(--color-text-primary);font-size:13.5px;font-variant-numeric:tabular-nums slashed-zero;font-weight:700;white-space:nowrap}
    .movement-item__amount--inactive{color:var(--color-text-tertiary);text-decoration:line-through;text-decoration-thickness:1px}
    .movement-item__amount small{margin-top:3px;color:var(--color-text-tertiary);font-size:11px}
    .movement-empty{display:flex;align-items:center;gap:12px;margin:0 20px 18px;padding:16px;border-radius:10px;background:color-mix(in srgb,var(--color-surface-muted) 48%,transparent);color:var(--color-text-secondary)}
    .movement-empty svg{color:var(--color-text-tertiary)}
    .movement-empty span{display:grid;line-height:1.3}
    .movement-empty strong{color:var(--color-text-primary);font-size:13px}
    .movement-empty small{font-size:12px}
    .treasury-side{min-width:0}
    .closing-panel{padding:19px 20px 20px}
    .section-heading--side{padding-bottom:16px}
    .closing-focus{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:6px 16px;padding:15px 0 14px;border-top:1px solid var(--hairline)}
    .closing-focus>div{display:grid;gap:5px}
    .closing-focus__label{color:var(--color-text-tertiary);font-size:11px;font-weight:700;letter-spacing:.055em;text-transform:uppercase}
    .closing-focus__count{display:flex;align-items:baseline;justify-content:flex-end;gap:7px;min-width:0}
    .closing-focus__count strong{color:var(--color-text-primary);font-family:var(--font-family-display);font-size:28px;font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:-0.045em;line-height:.95}
    .closing-focus__count span{color:var(--color-text-secondary);font-size:11.5px;line-height:1.25;text-align:right}
    .closing-summary{margin:0;color:var(--color-text-secondary);font-size:13px;line-height:1.5;text-wrap:pretty}
    .closing-alert{display:grid;gap:3px;margin-top:13px;padding:11px 12px;border:1px solid color-mix(in srgb,var(--color-status-warning) 22%,transparent);border-radius:10px;background:color-mix(in srgb,var(--color-status-warning) 6%,var(--color-surface-canvas));color:var(--color-text-secondary);font-size:12.5px;line-height:1.4}
    .closing-alert strong{color:var(--color-text-primary);font-size:12.5px}
    .closing-steps{display:grid;margin:18px 0 0;padding:0;list-style:none}
    .closing-step{position:relative;display:grid;grid-template-columns:23px minmax(0,1fr);gap:10px;padding:0 0 15px}
    .closing-step:last-child{padding-bottom:2px}
    .closing-step:not(:last-child)::before{position:absolute;top:19px;bottom:-1px;left:8px;width:1px;background:var(--hairline);content:''}
    .closing-step__marker{z-index:1;display:inline-flex;width:17px;height:17px;align-items:center;justify-content:center;margin-top:1px;border:1px solid var(--color-border-strong);border-radius:50%;background:var(--color-surface-canvas);color:transparent}
    .closing-step--done .closing-step__marker{border-color:var(--color-brand-primary);background:var(--color-brand-primary);color:var(--color-text-inverse)}
    .closing-step--current .closing-step__marker{border-color:var(--color-brand-primary);box-shadow:inset 0 0 0 3px var(--color-surface-canvas);background:var(--color-brand-primary)}
    .closing-step--blocked .closing-step__marker{border-color:color-mix(in srgb,var(--color-status-warning) 78%,var(--color-text-primary));box-shadow:inset 0 0 0 3px var(--color-surface-canvas);background:color-mix(in srgb,var(--color-status-warning) 78%,var(--color-text-primary))}
    .closing-step__copy{display:grid;min-width:0;line-height:1.25}
    .closing-step__copy strong{color:var(--color-text-secondary);font-size:12.5px;font-weight:700}
    .closing-step--done .closing-step__copy strong,.closing-step--current .closing-step__copy strong,.closing-step--blocked .closing-step__copy strong{color:var(--color-text-primary)}
    .closing-step__copy small{margin-top:2px;color:var(--color-text-tertiary);font-size:11.5px;line-height:1.3}
    .closing-metrics{display:grid;grid-template-columns:repeat(3,1fr);margin:15px 0 0;padding:13px 0 0;border-top:1px solid var(--hairline)}
    .closing-metrics div{min-width:0;padding-left:12px;border-left:1px solid var(--hairline)}
    .closing-metrics div:first-child{padding-left:0;border-left:0}
    .closing-metrics dt{color:var(--color-text-tertiary);font-size:11px;font-weight:650;line-height:1.25}
    .closing-metrics dd{margin:4px 0 0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:17px;font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:-0.025em;line-height:1.1;white-space:nowrap}
    .closing-metrics__dd--blocked{color:var(--color-status-danger)}
    .closing-next{display:grid;gap:8px;margin-top:16px;padding-top:15px;border-top:1px solid var(--hairline)}
    .closing-next>span{color:var(--color-text-tertiary);font-size:11px;font-weight:700;letter-spacing:.055em;text-transform:uppercase}
    .closing-next a{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:2px 10px;padding:2px 0;color:inherit;text-decoration:none}
    .closing-next a strong{color:var(--color-brand-primary);font-size:13.5px;font-weight:750}
    .closing-next a small{grid-column:1;color:var(--color-text-secondary);font-size:12px;line-height:1.35}
    .closing-next a svg{grid-column:2;grid-row:1/span 2;color:var(--color-text-tertiary)}
    .closing-next a:hover strong{color:var(--color-brand-primary-strong)}
    .network-closing{margin-top:17px;padding-top:15px;border-top:1px solid var(--hairline)}
    .network-closing h3{margin:0;color:var(--color-text-tertiary);font-size:11px;font-weight:700;letter-spacing:.055em;text-transform:uppercase}
    .network-closing>div{display:flex;flex-wrap:wrap;gap:7px 13px;margin-top:8px;color:var(--color-text-secondary);font-size:12px}
    .network-closing strong{color:var(--color-text-primary);font-variant-numeric:tabular-nums}
    .treasury-action,.pendency-item,.movement-item,.text-link,.closing-next a{touch-action:manipulation}
    .treasury-action:focus-visible,.pendency-item:focus-visible,.movement-item:focus-visible,.text-link:focus-visible,.closing-next a:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px}
    .financial-ledger.ko-reveal-once,.operations-panel.ko-reveal-once,.movements-panel.ko-reveal-once,.closing-panel.ko-reveal-once,.treasury-side.ko-reveal-once{animation:ko-rise-in var(--motion-duration-base) var(--motion-ease-fluid) both}
    .operations-panel.ko-reveal-once{animation-delay:45ms}
    .movements-panel.ko-reveal-once{animation-delay:80ms}
    .treasury-side.ko-reveal-once{animation-delay:105ms}
    @media (hover:none){
      .treasury-action:hover,.pendency-item:hover,.movement-item:hover{background:transparent}
    }
    @media (max-width:1180px){
      .treasury-layout{grid-template-columns:minmax(0,1fr)}
      .treasury-side{max-width:720px}
      .ledger-measure>strong{min-height:0}
      .financial-ledger__measures{grid-template-columns:repeat(2,minmax(0,1fr))}
      .ledger-measure:nth-child(odd){padding-left:0;border-left:0}
      .ledger-measure:nth-child(n+3){margin-top:15px;padding-top:14px;border-top:1px solid var(--hairline)}
    }
    @media (max-width:640px){
      .financial-ledger{padding:18px 16px 15px}
      .financial-ledger__header{align-items:flex-start;flex-direction:column;gap:10px;padding-bottom:14px}
      .financial-ledger__measures{grid-template-columns:minmax(0,1fr)}
      .ledger-measure,.ledger-measure:first-child,.ledger-measure:nth-child(odd){margin-top:11px;padding:11px 0 0;border-top:1px solid var(--hairline);border-left:0}
      .ledger-measure:first-child{margin-top:0;padding-top:13px}
      .ledger-measure{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;column-gap:14px}
      .ledger-measure>strong{justify-self:end;margin-top:0;font-size:22px}
      .ledger-measure>small{grid-column:1/-1;margin-top:3px;font-size:11px}
      .ledger-measure--balance>strong{font-size:25px}
      .treasury-actions{padding:6px}
      .treasury-action{min-width:0;flex-basis:calc(50% - 2px);justify-content:flex-start;min-height:44px;padding:7px 9px}
      .treasury-action:nth-child(odd):last-child{flex-basis:100%}
      .treasury-pendencies>.section-heading,.section-heading--panel{padding-right:15px;padding-left:15px}
      .section-heading--panel{align-items:flex-start;flex-direction:column;gap:8px}
      .pendency-item{grid-template-columns:34px minmax(0,1fr) auto;gap:10px;padding:9px 15px}
      .pendency-item__copy small{white-space:normal}
      .pendency-item__count{font-size:18px}
      .pendency-item__action span{display:none}
      .movement-item{grid-template-columns:38px minmax(0,1fr) auto;gap:10px;padding:8px 15px}
      .movement-item__amount small{display:none}
      .closing-panel{padding:17px 15px}
      .closing-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}
      .closing-metrics dd{font-size:14px}
    }
    @media (max-width:430px){
      .movement-item{grid-template-columns:34px minmax(0,1fr)}
      .movement-item__amount{grid-column:2;justify-items:start;margin-top:4px;text-align:left}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TesourariaHomeComponent {
  readonly context = inject(AppContextService);
  readonly base = inject(GestaoBaseRepository);
  readonly tesouraria = inject(TesourariaRepository);

  readonly arrowIcon = LucideArrowRight;
  readonly checkIcon = LucideCircleCheck;
  readonly chevronIcon = LucideChevronRight;
  readonly receiptIcon = LucideReceipt;
  readonly mesCurto = mesCurto;

  readonly dataHoje = new Date(MOCK_TODAY + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  readonly competenciaAtual = MOCK_TODAY.slice(0, 7);
  readonly competenciaAtualRotulo = competenciaLabel(this.competenciaAtual);
  readonly competenciaFechamento = competenciaAnterior(this.competenciaAtual);
  readonly competenciaFechamentoRotulo = competenciaLabel(this.competenciaFechamento);

  readonly saudacao = computed(() => {
    const hora = new Date().getHours();
    if (hora < 6) return 'Boa noite';
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  });

  readonly nivelSuperior = computed(() => this.context.levelId() !== 'igreja');
  private readonly transacoesValidas = computed(() => this.tesouraria.transactions().filter(tx => tx.status !== 'estornado'));
  private readonly transacoesOperacionais = computed(() => this.transacoesValidas().filter(tx => tx.unidadeId === this.context.homeUnit().id));
  private readonly transacoesMes = computed(() => this.transacoesValidas().filter(tx => tx.data.startsWith(this.competenciaAtual)));

  readonly temHistoricoCaixa = computed(() => this.tesouraria.transactions().length > 0);
  readonly saldoRegistrado = computed(() => this.transacoesValidas().reduce((sum, tx) => sum + (tx.tipo === 'entrada' ? tx.valorCentavos : -tx.valorCentavos), 0));
  readonly entradasMes = computed(() => this.transacoesMes().filter(tx => tx.tipo === 'entrada' && !tx.movimentoInterno).reduce((sum, tx) => sum + tx.valorCentavos, 0));
  readonly saidasMes = computed(() => this.transacoesMes().filter(tx => tx.tipo === 'saida' && !tx.movimentoInterno).reduce((sum, tx) => sum + tx.valorCentavos, 0));
  readonly resultadoMes = computed(() => this.entradasMes() - this.saidasMes());
  readonly temEntradasMes = computed(() => this.transacoesMes().some(tx => tx.tipo === 'entrada' && !tx.movimentoInterno));
  readonly temSaidasMes = computed(() => this.transacoesMes().some(tx => tx.tipo === 'saida' && !tx.movimentoInterno));
  readonly temMovimentoMes = computed(() => this.transacoesMes().some(tx => !tx.movimentoInterno));

  readonly lancamentosFechamento = computed(() => this.transacoesOperacionais().filter(tx => tx.data.startsWith(this.competenciaFechamento)));
  readonly pendentesFechamento = computed(() => this.lancamentosFechamento().filter(tx => tx.status === 'pendente'));
  readonly conciliadosFechamento = computed(() => this.lancamentosFechamento().filter(tx => tx.status === 'conciliado'));
  readonly movimentoFechamento = computed(() => {
    const entradas = this.lancamentosFechamento().filter(tx => tx.tipo === 'entrada' && !tx.movimentoInterno).reduce((sum, tx) => sum + tx.valorCentavos, 0);
    const saidas = this.lancamentosFechamento().filter(tx => tx.tipo === 'saida' && !tx.movimentoInterno).reduce((sum, tx) => sum + tx.valorCentavos, 0);
    return entradas - saidas;
  });
  readonly temMovimentoExternoFechamento = computed(() => this.lancamentosFechamento().some(tx => !tx.movimentoInterno));
  readonly prestacaoFechamento = computed(() => this.tesouraria.prestacoes().find(pc => pc.unidadeId === this.context.homeUnit().id && pc.periodo === this.competenciaFechamento));

  readonly quickActions = computed<TreasuryQuickAction[]>(() => {
    const actions: TreasuryQuickAction[] = [];
    if (this.context.can('tesouraria:lancar')) {
      actions.push(
        { key: 'entrada', icon: LucideCirclePlus, label: 'Nova entrada', route: '/gestao/tesouraria/lancamentos', queryParams: { acao: 'novo', tipo: 'entrada' } },
        { key: 'saida', icon: LucideCircleMinus, label: 'Nova saída', route: '/gestao/tesouraria/lancamentos', queryParams: { acao: 'novo', tipo: 'saida' } }
      );
      if (UNITS.some(unit => repasseValidoEntre(UNITS, this.context.homeUnit().id, unit.id))) {
        actions.push({ key: 'repasse', icon: LucideArrowRightLeft, label: 'Novo repasse', route: '/gestao/tesouraria/lancamentos', queryParams: { acao: 'repasse' } });
      }
    }
    if (this.context.can('tesouraria:confirmar')) {
      actions.push({ key: 'conciliar', icon: LucideClipboardCheck, label: 'Conciliar', route: '/gestao/tesouraria/lancamentos', queryParams: { status: 'pendente' } });
    }
    return actions;
  });

  readonly pendencias = computed<TreasuryPendency[]>(() => {
    const items: TreasuryPendency[] = [];
    const operacao = this.transacoesOperacionais();
    const pendentes = operacao.filter(tx => tx.status === 'pendente');
    const operacionais = pendentes.filter(tx => !tx.movimentoInterno);
    const repasses = pendentes.filter(tx => tx.movimentoInterno);
    const impactoNoFechamento = (items: TransactionItem[]): string => {
      const total = items.filter(tx => tx.data.startsWith(this.competenciaFechamento)).length;
      return total > 0 ? ` · ${total === 1 ? 'bloqueia' : `${total} bloqueiam`} o envio de ${this.competenciaFechamentoRotulo}` : '';
    };

    for (const pc of this.tesouraria.prestacoes().filter(item => item.unidadeId === this.context.homeUnit().id && item.status === 'devolvida')) {
      items.push({ key: `prestacao-devolvida-${pc.id}`, tone: 'critical', count: 1, title: 'Prestação de contas devolvida', detail: pc.motivoDevolucao ?? 'exige ajuste antes do reenvio', action: 'Ajustar', route: '/gestao/tesouraria/prestacao-contas' });
    }
    if (operacionais.length > 0) {
      const valor = operacionais.reduce((sum, tx) => sum + tx.valorCentavos, 0);
      const semComprovanteOperacional = operacionais.filter(tx => !tx.comprovanteNome).length;
      const comprovante = semComprovanteOperacional > 0 ? ` · ${semComprovanteOperacional === 1 ? 'sem comprovante anexado' : `${semComprovanteOperacional} sem comprovante`}` : '';
      items.push({ key: 'lancamentos-pendentes', tone: operacionais.some(tx => tx.data.startsWith(this.competenciaFechamento)) ? 'critical' : 'attention', count: operacionais.length, title: plural(operacionais.length, 'Lançamento aguardando conciliação', 'Lançamentos aguardando conciliação'), detail: `${formatarBrlCentavos(valor)} em revisão${impactoNoFechamento(operacionais)}${comprovante}`, action: 'Conciliar', route: '/gestao/tesouraria/lancamentos', queryParams: { status: 'pendente' } });
    }
    if (repasses.length > 0) {
      const valor = repasses.reduce((sum, tx) => sum + tx.valorCentavos, 0);
      items.push({ key: 'repasses-pendentes', tone: repasses.some(tx => tx.data.startsWith(this.competenciaFechamento)) ? 'critical' : 'attention', count: repasses.length, title: plural(repasses.length, 'Repasse interno aguardando conciliação', 'Repasses internos aguardando conciliação'), detail: `${formatarBrlCentavos(valor)} em movimentação entre unidades${impactoNoFechamento(repasses)}`, action: 'Conciliar', route: '/gestao/tesouraria/lancamentos', queryParams: { status: 'pendente' } });
    }
    const semComprovante = operacao.filter(tx => !tx.movimentoInterno && !tx.comprovanteNome && tx.status !== 'pendente');
    if (semComprovante.length > 0) {
      items.push({ key: 'comprovantes-pendentes', tone: 'attention', count: semComprovante.length, title: plural(semComprovante.length, 'Lançamento sem comprovante', 'Lançamentos sem comprovante'), detail: 'anexar documento na edição do lançamento', action: 'Revisar', route: '/gestao/tesouraria/lancamentos', queryParams: { comprovante: 'pendente' } });
    }
    const reabertas = this.tesouraria.prestacoes().filter(pc => pc.unidadeId === this.context.homeUnit().id && pc.status === 'reaberta');
    if (reabertas.length > 0) {
      items.push({ key: 'prestacoes-reabertas', tone: 'attention', count: reabertas.length, title: plural(reabertas.length, 'Prestação reaberta para ajuste', 'Prestações reabertas para ajuste'), detail: 'corrigir o período e reenviar para revisão', action: 'Continuar', route: '/gestao/tesouraria/prestacao-contas' });
    }
    if (this.context.can('tesouraria:homologar')) {
      const divergentes = this.tesouraria.prestacoes().filter(pc => ['enviada', 'em-conferencia'].includes(pc.status) && this.divergencia(pc) !== 0);
      if (divergentes.length > 0) {
        items.push({ key: 'prestacoes-divergentes', tone: 'critical', count: divergentes.length, title: plural(divergentes.length, 'Prestação com divergência de valores', 'Prestações com divergência de valores'), detail: 'declarado e esperado precisam ser esclarecidos antes da homologação', action: 'Conferir', route: '/gestao/tesouraria/prestacao-contas' });
      }
    }
    return items;
  });

  readonly totalPendencias = computed(() => this.pendencias().reduce((sum, item) => sum + item.count, 0));

  readonly movimentosRecentes = computed(() => [...this.tesouraria.transactions()]
    .sort((a, b) => (b.data + b.id).localeCompare(a.data + a.id))
    .slice(0, 5));

  readonly resumoPrestacao = computed(() => {
    const pc = this.prestacaoFechamento();
    const pendentes = this.pendentesFechamento().length;
    if (!pc) return 'A prestação desta competência ainda não foi iniciada. O movimento registrado já compõe o fechamento.';
    if (pc.status === 'homologada') return 'Competência concluída. A prestação foi recebida e homologada pela tesouraria superior.';
    if (pc.status === 'em-conferencia') return 'A prestação foi recebida e está em conferência pela tesouraria superior.';
    if (pc.status === 'enviada') return 'A prestação foi enviada e aguarda recebimento pela tesouraria superior.';
    if (pc.status === 'devolvida') return 'A tesouraria superior devolveu a prestação. Reabra o período, ajuste o movimento e reenvie.';
    if (pc.status === 'reaberta') return 'O período foi reaberto para ajuste. O reenvio depende de conciliação concluída.';
    return pendentes > 0
      ? `O fechamento segue em elaboração, dentro do ciclo regular. O envio permanece bloqueado por ${pendentes === 1 ? '1 lançamento pendente' : `${pendentes} lançamentos pendentes`} de conciliação.`
      : 'O fechamento está em elaboração, sem bloqueios de conciliação no momento.';
  });

  readonly etapasFechamento = computed<ClosingStep[]>(() => {
    const pc = this.prestacaoFechamento();
    const status = pc?.status;
    const total = this.lancamentosFechamento().length;
    const conciliados = this.conciliadosFechamento().length;
    const pendentes = this.pendentesFechamento().length;
    const enviada = status === 'enviada' || status === 'em-conferencia' || status === 'homologada';
    const emRevisao = status === 'enviada' || status === 'em-conferencia';
    const homologada = status === 'homologada';
    const devolvida = status === 'devolvida';
    const registroState: StepState = total > 0 ? 'done' : 'current';
    const conciliacaoState: StepState = total === 0 ? 'upcoming' : pendentes === 0 ? 'done' : 'blocked';
    const envioState: StepState = enviada ? 'done' : devolvida ? 'blocked' : (status === 'aberta' || status === 'reaberta') && pendentes === 0 && total > 0 ? 'current' : 'upcoming';
    const revisaoState: StepState = homologada ? 'done' : emRevisao ? 'current' : 'upcoming';
    const homologacaoState: StepState = homologada ? 'done' : 'upcoming';
    return [
      { key: 'registro', label: 'Registro', detail: total === 0 ? 'sem lançamentos na competência' : 'movimento da competência registrado', state: registroState },
      { key: 'conciliacao', label: 'Conciliação', detail: total === 0 ? 'aguardando movimento' : pendentes === 0 ? 'sem pendências' : `${conciliados} de ${total} conciliados`, state: conciliacaoState },
      { key: 'envio', label: 'Envio', detail: enviada ? 'prestação encaminhada' : devolvida ? 'aguardando ajuste' : envioState === 'current' ? 'disponível após revisão' : 'depende da conciliação', state: envioState },
      { key: 'revisao', label: 'Revisão', detail: status === 'em-conferencia' ? 'com a tesouraria superior' : status === 'enviada' ? 'aguardando recebimento' : homologada ? 'conferência concluída' : 'ainda não iniciada', state: revisaoState },
      { key: 'homologacao', label: 'Homologação', detail: homologada ? 'competência concluída' : 'decisão final da revisão', state: homologacaoState }
    ];
  });

  readonly proximaAcao = computed(() => {
    const pc = this.prestacaoFechamento();
    const pendentes = this.pendentesFechamento().length;
    if (pc?.status === 'devolvida') return { label: 'Reabrir e ajustar a prestação', detail: 'a devolução precisa ser tratada antes do reenvio', route: '/gestao/tesouraria/prestacao-contas', queryParams: undefined };
    if (pendentes > 0) return { label: 'Conciliar pendências da competência', detail: pendentes === 1 ? '1 lançamento impede o envio' : `${pendentes} lançamentos impedem o envio`, route: '/gestao/tesouraria/lancamentos', queryParams: { status: 'pendente' } };
    if (!pc || pc.status === 'aberta' || pc.status === 'reaberta') return { label: 'Revisar fechamento da competência', detail: `conferir o movimento de ${this.competenciaFechamentoRotulo}`, route: '/gestao/tesouraria/prestacao-contas', queryParams: undefined };
    if (pc.status === 'enviada' || pc.status === 'em-conferencia') return { label: 'Acompanhar revisão superior', detail: 'o envio já foi realizado por esta igreja', route: '/gestao/tesouraria/prestacao-contas', queryParams: undefined };
    return { label: 'Consultar prestação homologada', detail: 'competência concluída', route: '/gestao/tesouraria/prestacao-contas', queryParams: undefined };
  });

  readonly fechamentoRede = computed(() => {
    if (!this.nivelSuperior()) return null;
    const rows = this.tesouraria.prestacoes().filter(pc => pc.periodo === this.competenciaFechamento);
    return {
      emRevisao: rows.filter(pc => pc.status === 'enviada' || pc.status === 'em-conferencia').length,
      emAjuste: rows.filter(pc => pc.status === 'devolvida' || pc.status === 'reaberta').length,
      homologadas: rows.filter(pc => pc.status === 'homologada').length
    };
  });

  valorAbsoluto(centavos: number): number {
    return Math.abs(centavos);
  }

  movimentoMeta(tx: TransactionItem): string {
    const natureza = tx.movimentoInterno ? 'Repasse interno' : tx.tipo === 'entrada' ? 'Entrada' : 'Saída';
    const conta = tx.conta ?? 'conta não informada';
    const categoria = tx.categoria === natureza ? '' : ` · ${tx.categoria}`;
    if (this.nivelSuperior()) return `${natureza}${categoria} · ${this.base.unitName(tx.unidadeId)}`;
    return `${natureza}${categoria} · ${conta}`;
  }

  transactionStatusLabel(status: TransactionItem['status']): string {
    return ({ pendente: 'Pendente', conciliado: 'Conciliado', estornado: 'Estornado' } as Record<TransactionItem['status'], string>)[status];
  }

  prestacaoStatusLabel(status: PrestacaoStatus): string {
    const labels: Record<PrestacaoStatus, string> = {
      aberta: 'Em elaboração',
      enviada: 'Enviada',
      'em-conferencia': 'Em conferência',
      devolvida: 'Devolvida',
      reaberta: 'Reaberta para ajuste',
      homologada: 'Homologada'
    };
    return labels[status];
  }

  divergencia(pc: PrestacaoContas): number {
    return (pc.valorEsperadoCentavos ?? 0) - (pc.valorRecebidoCentavos ?? 0);
  }
}
