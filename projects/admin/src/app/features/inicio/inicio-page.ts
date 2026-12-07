import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideArrowRight,
  LucideBookOpen,
  LucideCalendarPlus,
  LucideChevronRight,
  LucideCircleCheck,
  LucideDroplets,
  LucideDynamicIcon,
  LucideFilePlus2,
  LucideFileText,
  LucideInbox,
  LucideListChecks,
  LucideMegaphone,
  LucideReceipt,
  LucideTriangleAlert,
  LucideUserPlus,
  LucideUsers,
  type LucideIconInput
} from '@lucide/angular';
import { MOCK_TODAY, somarDias } from '../../core/clock';
import { AppContextService } from '../../core/context/app-context.service';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { AvisosRepository } from '../../core/data/avisos.repository';
import { BatismoRepository } from '../../core/data/batismo.repository';
import { DocumentosRepository } from '../../core/data/documentos.repository';
import { EbdRepository } from '../../core/data/ebd.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { RelatoriosRepository } from '../../core/data/relatorios.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import type { Capability, EventItem, NoticeItem, Person } from '../../core/models';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { TesourariaHomeComponent } from '../tesouraria/tesouraria-home.component';
import { iniciaisDeNome } from '../../shared/iniciais';
import { KoRevealOnceDirective } from '../../shared/motion/reveal-once.directive';
import { pluralizar } from '../../shared/plural';

type PendencyTone = 'critical' | 'attention' | 'neutral';
type PendencyKind = 'acao' | 'acompanhamento';

interface PendencyItem {
  key: string;
  tone: PendencyTone;
  kind: PendencyKind;
  count: number;
  title: string;
  detail: string;
  action: string;
  route: string;
  queryParams?: Record<string, string>;
  capability: Capability;
}

interface PendencyGroup {
  key: PendencyKind;
  label: string;
  items: PendencyItem[];
}

interface QuickAction {
  key: string;
  icon: LucideIconInput;
  label: string;
  compactLabel?: string;
  route: string;
  queryParams?: Record<string, string>;
  capability: Capability;
  localOnly?: boolean;
}

interface AgendaEntry {
  event: EventItem;
  horario: string;
  meta: string;
}

interface AgendaDayOption {
  iso: string;
  numero: string;
  rotulo: string;
  inicial: string;
  count: number;
}

interface BirthdayEntry {
  id: string;
  nome: string;
  data: string;
  iniciais: string;
  foto?: string;
  unidade?: string;
}

interface FollowupItem {
  key: string;
  label: string;
  title: string;
  detail: string;
  route: string;
}

function trimestreSeguinte(iso: string): string {
  const [ano, mes] = iso.split('-').map(Number);
  const trimestre = Math.floor((mes - 1) / 3) + 1;
  return trimestre === 4 ? `${ano + 1}-T1` : `${ano}-T${trimestre + 1}`;
}

function dataCurta(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
}

function dataMesCurto(iso: string): string {
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  return `${iso.slice(8, 10)} ${meses[Number(iso.slice(5, 7)) - 1]}`;
}

function capitalizarInicial(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function idadeEm(nascimento: string, referencia: string): number {
  const anoNascimento = Number(nascimento.slice(0, 4));
  const anoReferencia = Number(referencia.slice(0, 4));
  const aindaNaoFezAniversario = referencia.slice(5) < nascimento.slice(5);
  return anoReferencia - anoNascimento - (aindaNaoFezAniversario ? 1 : 0);
}

function nomeAniversariante(person: Person, menor: boolean): string {
  if (!menor) return person.nome;
  const partes = person.nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length <= 1) return partes[0] ?? person.nome;
  return `${partes[0]} ${partes[partes.length - 1].charAt(0)}.`;
}

@Component({
  selector: 'app-inicio-page',
  imports: [KoRevealOnceDirective, RouterLink, LucideDynamicIcon, KoPageHeaderComponent, TesourariaHomeComponent],
  template: `
    @if (context.roleId() === 'tesouraria') {
      <app-tesouraria-home />
    } @else {
      <ko-page-header [home]="true" [title]="saudacao()" [description]="dataHoje" />

      @if (quickActions().length > 0) {
        <nav class="quick-actions" [class.quick-actions--single]="quickActions().length === 1" aria-label="Ações rápidas">
          @for (action of quickActions(); track action.key) {
            <a class="quick-action" [routerLink]="action.route" [queryParams]="action.queryParams" [attr.aria-label]="action.label">
              <svg class="quick-action__icon" [lucideIcon]="action.icon" [size]="20" [strokeWidth]="1.9" aria-hidden="true"></svg>
              <span>{{ action.label }}</span>
            </a>
          }
        </nav>
      }

      <div class="home-grid" [class.home-grid--no-side]="!temTrilhaLateral()">
        <div class="home-main" [koRevealOnce]="'inicio-operations'">
          @if (nivelSuperior()) {
            <section class="surface-card governance" aria-labelledby="governance-title">
              <header class="card-heading">
                <div>
                  <h2 id="governance-title">Governo da rede</h2>
                  <p>{{ rotuloGoverno() }}</p>
                </div>
                <span class="card-heading__meta">{{ unidadesGoverno().length === 1 ? '1 unidade com pendência' : unidadesGoverno().length + ' unidades com pendências' }}</span>
              </header>
              <div class="governance__stats">
                <a routerLink="/gestao/solicitacoes"><strong>{{ decisoesSolicitacoes() }}</strong><span>{{ pluralizar(decisoesSolicitacoes(), 'trâmite', 'trâmites') }} sob decisão deste nível</span><small>{{ supervisaoSolicitacoes() }} em supervisão</small></a>
                @if (context.can('tesouraria')) {
                  <a routerLink="/gestao/tesouraria/prestacao-contas"><strong>{{ prestacoesParaReceber() }}</strong><span>{{ pluralizar(prestacoesParaReceber(), 'prestação', 'prestações') }} para receber</span><small>{{ prestacoesParaHomologar() }} em conferência</small></a>
                }
                @if (context.can('relatorios:revisar')) {
                  <a routerLink="/gestao/relatorios"><strong>{{ relatoriosParaConferir() }}</strong><span>{{ pluralizar(relatoriosParaConferir(), 'relatório', 'relatórios') }} aguardando conferência</span><small>{{ relatoriosDevolvidos() }} devolvidos às unidades</small></a>
                }
                <a routerLink="/gestao/relatorios"><strong>{{ unidadesComPendenciaFormal() }}</strong><span>{{ pluralizar(unidadesComPendenciaFormal(), 'igreja', 'igrejas') }} com envio incompleto</span><small>cobertura média {{ coberturaMediaFormal() }}%</small></a>
              </div>
              @if (unidadesGoverno().length > 0) {
                <div class="governance__units" aria-label="Pendências por unidade">
                  @for (row of unidadesGoverno(); track row.unidadeId) {
                    <div class="governance-unit"><span>{{ base.unitName(row.unidadeId) }}</span><small>{{ resumoUnidadeGoverno(row) }}</small></div>
                  }
                </div>
              }
            </section>
          }

          <section class="surface-card pendencies" aria-labelledby="pendencies-title">
            <header class="card-heading">
              <div><h2 id="pendencies-title">Pendências</h2></div>
              @if (totalPendencias() > 0) {
                <span class="card-heading__meta">{{ totalPendencias() }} {{ totalPendencias() === 1 ? 'item' : 'itens' }}</span>
              }
            </header>

            @if (dadosIndisponiveis()) {
              <div class="data-error" role="alert">
                <svg [lucideIcon]="alertIcon" [size]="19" [strokeWidth]="1.8" aria-hidden="true"></svg>
                <span><strong>Não foi possível carregar as pendências</strong><small>Os dados operacionais estão indisponíveis no momento.</small></span>
              </div>
            } @else if (pendenciasOrdenadas().length > 0) {
              <div class="pendency-list">
                @for (item of pendenciasOrdenadas(); track item.key) {
                  <a class="pendency-item" [class.pendency-item--critical]="item.tone === 'critical'" [routerLink]="item.route" [queryParams]="item.queryParams" [attr.aria-label]="item.title + ', ' + item.detail + ', ' + item.action">
                    <span class="pendency-item__icon"><svg [lucideIcon]="iconePendencia(item)" [size]="17" [strokeWidth]="1.9" aria-hidden="true"></svg></span>
                    <span class="pendency-item__copy"><strong>{{ item.title }}</strong><small>{{ item.detail }}</small></span>
                    <span class="pendency-item__count">{{ item.count }}</span>
                    <svg class="pendency-item__chevron" [lucideIcon]="chevronIcon" [size]="15" [strokeWidth]="2" aria-hidden="true"></svg>
                  </a>
                }
              </div>
            } @else {
              <div class="pendency-empty">
                <svg [lucideIcon]="checkIcon" [size]="20" [strokeWidth]="1.8" aria-hidden="true"></svg>
                <span><strong>Nenhuma pendência operacional</strong><small>A rotina está em dia.</small></span>
              </div>
            }
          </section>

          @if (context.can('pessoas') && aniversariantesVisiveis().length > 0) {
            <section class="surface-card birthdays" aria-labelledby="birthdays-title">
              <header class="card-heading">
                <div><h2 id="birthdays-title">Aniversariantes da semana</h2></div>
                <a class="card-link" routerLink="/gestao/pessoas">Ver todos</a>
              </header>
              <div class="birthday-list">
                @for (item of aniversariantesVisiveis(); track item.id) {
                  <a class="birthday-item" routerLink="/gestao/pessoas">
                    <span class="birthday-item__avatar" [style.background-image]="item.foto ? 'url(' + item.foto + ')' : null">{{ item.foto ? '' : item.iniciais }}</span>
                    <span class="birthday-item__copy"><span class="birthday-item__name">{{ item.nome }}</span>@if (item.unidade) { <small>{{ item.unidade }}</small> }</span>
                    <time class="birthday-item__date">{{ item.data }}</time>
                  </a>
                }
              </div>
              @if (aniversariantesOcultos() > 0) {
                <a class="side-more" routerLink="/gestao/pessoas">+{{ aniversariantesOcultos() }} na semana</a>
              }
            </section>
          }
        </div>

        @if (temTrilhaLateral()) {
          <aside class="home-side" aria-label="Agenda e acompanhamento" [koRevealOnce]="'inicio-side'">
            @if (context.can('agenda')) {
              <section class="surface-card agenda-panel" aria-labelledby="agenda-title">
                <header class="card-heading">
                  <div>
                    <h2 id="agenda-title">Agenda</h2>
                    <p>Próximos 7 dias</p>
                  </div>
                </header>

                @if (!dadosIndisponiveis()) {
                  <div class="agenda-week" role="group" aria-label="Filtrar compromissos por dia">
                    @for (day of diasAgenda(); track day.iso) {
                      <button type="button" class="agenda-week__day" [class.agenda-week__day--today]="day.iso === today" [class.agenda-week__day--active]="diaAgendaSelecionado() === day.iso" [class.agenda-week__day--empty]="day.count === 0" [attr.aria-pressed]="diaAgendaSelecionado() === day.iso" [attr.aria-label]="rotuloDiaAgenda(day)" (click)="alternarDiaAgenda(day.iso)">
                        <span>{{ day.inicial }}</span>
                        <strong>{{ day.numero }}</strong>
                        <small>{{ day.count > 0 ? '•' : '' }}</small>
                      </button>
                    }
                  </div>
                }

                @if (!dadosIndisponiveis() && diaAgendaSelecionado()) {
                  <button type="button" class="agenda-reset" (click)="limparDiaAgenda()">Mostrar semana</button>
                }

                @if (dadosIndisponiveis()) {
                  <div class="data-error data-error--agenda" role="alert">
                    <svg [lucideIcon]="alertIcon" [size]="18" [strokeWidth]="1.8" aria-hidden="true"></svg>
                    <span><strong>Agenda indisponível</strong><small>Não foi possível carregar os compromissos desta semana.</small></span>
                  </div>
                } @else {
                  <div class="agenda-days" aria-live="polite">
                    @for (day of agendaResumo().groups; track day.iso) {
                      <section class="agenda-day">
                        <header class="agenda-day__heading"><h3>{{ day.rotuloCompleto }}</h3></header>
                        <div class="agenda-day__entries">
                          @for (entry of day.entradas; track entry.event.id) {
                            <a class="agenda-entry" routerLink="/gestao/agenda">
                              <span class="agenda-entry__time">{{ entry.horario }}</span>
                              <span class="agenda-entry__marker" aria-hidden="true"></span>
                              <span class="agenda-entry__copy"><strong>{{ entry.event.titulo }}</strong>@if (entry.meta) { <small>{{ entry.meta }}</small> }</span>
                            </a>
                          }
                        </div>
                      </section>
                    } @empty {
                      <div class="agenda-empty"><strong>{{ agendaVaziaTitulo() }}</strong><span>{{ agendaVaziaDetalhe() }}</span></div>
                    }
                  </div>
                }
                <a class="agenda-link" routerLink="/gestao/agenda">Abrir agenda<svg [lucideIcon]="arrowIcon" [size]="13" [strokeWidth]="2" aria-hidden="true"></svg></a>
              </section>
            }

            @if (acompanhamentos().length > 0) {
              <section class="surface-card followup" aria-labelledby="followup-title">
                <header class="card-heading"><div><h2 id="followup-title">Acompanhamento</h2></div></header>
                <div class="followup-list">
                  @for (item of acompanhamentos(); track item.key) {
                    <a class="followup-item" [routerLink]="item.route">
                      <span class="followup-item__icon"><svg [lucideIcon]="iconeAcompanhamento(item)" [size]="16" [strokeWidth]="1.9" aria-hidden="true"></svg></span>
                      <span class="followup-item__copy"><strong>{{ item.title }}</strong><span>{{ item.detail }}</span></span>
                      <svg [lucideIcon]="chevronIcon" [size]="14" [strokeWidth]="2" aria-hidden="true"></svg>
                    </a>
                  }
                </div>
              </section>
            }
          </aside>
        }
      </div>
    }
  `,
  styles: [`
    :host{display:block}
    .quick-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:20px}
    .quick-actions--single{grid-template-columns:minmax(160px,220px)}
    .quick-action{display:flex;min-height:88px;align-items:flex-start;flex-direction:column;justify-content:center;gap:10px;padding:14px 16px;border:1px solid color-mix(in srgb,var(--color-border-subtle) 70%,transparent);border-radius:12px;background:var(--color-surface-canvas);box-shadow:var(--shadow-card-proposed);color:var(--color-text-primary);font-size:13.5px;font-weight:600;line-height:1.25;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),border-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .quick-action__icon{color:var(--color-brand-primary)}
    .quick-action:hover{background:var(--accent-softer);border-color:color-mix(in srgb,var(--color-brand-primary) 18%,var(--color-border-subtle))}
    .quick-action:active{background:color-mix(in srgb,var(--color-brand-primary) 8%,var(--color-surface-canvas))}
    .home-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(320px,1fr);gap:24px;align-items:start}
    .home-grid--no-side{grid-template-columns:minmax(0,1fr)}
    .home-main,.home-side{display:grid;min-width:0;align-content:start;gap:20px}
    .surface-card{border:1px solid color-mix(in srgb,var(--color-border-subtle) 68%,transparent);border-radius:12px;background:var(--color-surface-canvas);box-shadow:var(--shadow-card-proposed)}
    .card-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;margin-bottom:15px}
    .card-heading>div{min-width:0}
    .card-heading h2{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:18px;font-weight:600;letter-spacing:-0.018em;line-height:1.2;text-wrap:balance}
    .card-heading p{margin:4px 0 0;color:var(--color-text-secondary);font-size:12.5px;line-height:1.35}
    .card-heading__meta{flex:0 0 auto;padding-top:3px;color:var(--color-text-tertiary);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
    .card-link{display:inline-flex;align-items:center;flex:0 0 auto;min-height:28px;color:var(--color-brand-primary);font-size:12.5px;font-weight:700;text-decoration:none}
    .card-link:hover{color:var(--color-brand-primary-strong)}
    .governance{padding:18px 20px}
    .governance__stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));border-top:1px solid var(--hairline)}
    .governance__stats a{display:block;padding:12px 13px 4px 0;color:inherit;text-decoration:none}
    .governance__stats a+a{padding-left:13px;border-left:1px solid var(--hairline)}
    .governance__stats a:hover strong{color:var(--color-brand-primary)}
    .governance__stats strong{display:block;color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:22px;font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:-0.03em;line-height:1;transition:color var(--motion-duration-fast) var(--motion-ease-standard)}
    .governance__stats span{display:block;margin-top:5px;color:var(--color-text-primary);font-size:12px;font-weight:700;line-height:1.28}
    .governance__stats small{display:block;margin-top:3px;color:var(--color-text-secondary);font-size:12px}
    .governance__units{display:grid;gap:5px;margin-top:10px}
    .governance-unit{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding-top:5px;border-top:1px solid var(--hairline);font-size:12px}
    .governance-unit span{overflow:hidden;font-weight:700;text-overflow:ellipsis;white-space:nowrap}
    .governance-unit small{flex:0 0 auto;color:var(--color-text-secondary);font-variant-numeric:tabular-nums}
    .pendencies{padding:20px 0 10px}
    .pendencies>.card-heading{padding:0 20px}
    .pendency-list{display:grid;border-top:1px solid var(--hairline)}
    .pendency-item{display:grid;grid-template-columns:36px minmax(0,1fr) auto 15px;align-items:center;min-height:72px;gap:12px;padding:10px 16px 10px 20px;border-bottom:1px solid var(--hairline);color:inherit;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .pendency-item:last-child{border-bottom:0}
    .pendency-item:hover{background:color-mix(in srgb,var(--color-text-primary) 2.2%,transparent)}
    .pendency-item:active{background:color-mix(in srgb,var(--color-text-primary) 4%,transparent)}
    .pendency-item__icon{display:inline-flex;width:34px;height:34px;align-items:center;justify-content:center;border-radius:9px;background:color-mix(in srgb,var(--color-brand-primary) 6%,var(--color-surface-canvas));color:var(--color-brand-primary)}
    .pendency-item__copy{display:grid;min-width:0;line-height:1.28}
    .pendency-item__copy strong{overflow:hidden;color:var(--color-text-primary);font-size:13.5px;font-weight:700;text-overflow:ellipsis;white-space:nowrap}
    .pendency-item__copy small{overflow:hidden;margin-top:3px;color:var(--color-text-secondary);font-size:12.5px;text-overflow:ellipsis;white-space:nowrap}
    .pendency-item__count{padding-left:10px;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:22px;font-variant-numeric:tabular-nums slashed-zero;font-weight:600;letter-spacing:-0.03em;line-height:1;text-align:right}
    .pendency-item--critical .pendency-item__count{color:var(--color-status-danger)}
    .pendency-item__chevron{color:var(--color-text-tertiary);transition:color var(--motion-duration-fast) var(--motion-ease-standard)}
    .pendency-item:hover .pendency-item__chevron{color:var(--color-brand-primary)}
    .pendency-empty{display:flex;align-items:center;gap:12px;margin:0 20px;padding:2px 0 12px;color:var(--color-text-secondary)}
    .pendency-empty svg{flex:0 0 auto;color:var(--color-status-success)}
    .pendency-empty span{display:grid;line-height:1.3}
    .pendency-empty strong{color:var(--color-text-primary);font-size:14px}
    .pendency-empty small{margin-top:2px;font-size:13px}
    .data-error{display:flex;align-items:center;gap:12px;margin:0 20px;padding:2px 0 14px;color:var(--color-text-secondary)}
    .data-error svg{flex:0 0 auto;color:var(--color-status-warning)}
    .data-error strong{display:block;color:var(--color-text-primary);font-size:13px;font-weight:600}
    .data-error small{display:block;margin-top:1px;font-size:12px;line-height:1.35}
    .data-error--agenda{margin:0;padding:8px 0 4px}
    .birthdays,.followup,.agenda-panel{padding:18px 20px}
    .birthday-list{display:grid;gap:2px}
    .birthday-item{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;min-height:44px;gap:11px;padding:6px 4px;border-radius:8px;color:inherit;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .birthday-item:hover{background:color-mix(in srgb,var(--color-text-primary) 2.2%,transparent)}
    .birthday-item__avatar{display:inline-flex;width:31px;height:31px;align-items:center;justify-content:center;flex:0 0 auto;border-radius:50%;background-color:color-mix(in srgb,var(--color-brand-primary) 8%,var(--color-surface-canvas));background-position:center;background-size:cover;color:var(--color-brand-primary-strong);font-size:9.5px;font-weight:700;letter-spacing:.02em;text-transform:uppercase}
    .birthday-item__copy{display:grid;min-width:0;line-height:1.25}
    .birthday-item__copy small{overflow:hidden;margin-top:1px;color:var(--color-text-secondary);font-size:11.5px;text-overflow:ellipsis;white-space:nowrap}
    .birthday-item__name{overflow:hidden;color:var(--color-text-primary);font-size:13px;font-weight:600;text-overflow:ellipsis;white-space:nowrap}
    .birthday-item__date{color:var(--color-text-secondary);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
    .side-more{display:inline-flex;margin-top:8px;padding-left:45px;color:var(--color-brand-primary);font-size:12px;font-weight:700;text-decoration:none}
    .side-more:hover{color:var(--color-brand-primary-strong)}
    .agenda-panel .card-heading{margin-bottom:12px}
    .agenda-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;padding-bottom:11px;border-bottom:1px solid var(--hairline)}
    .agenda-week__day{display:grid;min-height:56px;align-content:center;justify-items:center;padding:3px 1px;border:0;border-radius:8px;background:transparent;color:var(--color-text-secondary);cursor:pointer;font:inherit;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .agenda-week__day span{font-size:10.5px;font-weight:700;letter-spacing:.03em;line-height:1;text-transform:uppercase}
    .agenda-week__day strong{display:inline-flex;width:27px;height:27px;align-items:center;justify-content:center;margin-top:4px;border-radius:50%;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:13.5px;font-variant-numeric:tabular-nums;font-weight:600;line-height:1;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .agenda-week__day small{min-height:10px;margin-top:2px;color:var(--color-brand-primary);font-size:13px;line-height:.7}
    .agenda-week__day--empty small{color:transparent}
    .agenda-week__day--today strong{background:var(--color-brand-primary);color:var(--color-text-inverse)}
    .agenda-week__day:hover{background:color-mix(in srgb,var(--color-text-primary) 2.5%,transparent)}
    .agenda-week__day--active:not(.agenda-week__day--today) strong{background:var(--accent-softer);color:var(--color-brand-primary);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-brand-primary) 28%,transparent)}
    .agenda-reset{display:inline-flex;align-items:center;min-height:30px;margin:5px 0 0;padding:0;border:0;background:transparent;color:var(--color-brand-primary);cursor:pointer;font:inherit;font-size:12px;font-weight:700}
    .agenda-reset:hover{color:var(--color-brand-primary-strong)}
    .agenda-days{display:grid;margin-top:12px}
    .agenda-day+.agenda-day{margin-top:13px;padding-top:13px;border-top:1px solid var(--hairline)}
    .agenda-day__heading{margin-bottom:4px}
    .agenda-day__heading h3{margin:0;color:var(--color-text-primary);font-size:12.5px;font-weight:700;line-height:1.3}
    .agenda-day__entries{display:grid;gap:1px}
    .agenda-entry{display:grid;grid-template-columns:42px 2px minmax(0,1fr);align-items:stretch;min-height:43px;gap:10px;padding:5px 3px;border-radius:7px;color:inherit;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .agenda-entry:hover{background:color-mix(in srgb,var(--color-text-primary) 2.2%,transparent)}
    .agenda-entry__time{padding-top:2px;color:var(--color-text-primary);font-size:12.5px;font-variant-numeric:tabular-nums;font-weight:700;line-height:1.35}
    .agenda-entry__marker{width:2px;margin:3px 0;border-radius:2px;background:color-mix(in srgb,var(--color-brand-primary) 52%,transparent)}
    .agenda-entry__copy{display:grid;min-width:0;align-content:center;line-height:1.25}
    .agenda-entry__copy strong{overflow:hidden;color:var(--color-text-primary);font-size:13px;font-weight:600;text-overflow:ellipsis;white-space:nowrap}
    .agenda-entry__copy small{overflow:hidden;margin-top:2px;color:var(--color-text-secondary);font-size:12px;text-overflow:ellipsis;white-space:nowrap}
    .agenda-empty{display:grid;gap:3px;padding:10px 0 2px;color:var(--color-text-secondary);font-size:13px}
    .agenda-empty strong{color:var(--color-text-primary);font-size:13px}
    .agenda-link{display:inline-flex;align-items:center;gap:5px;margin-top:13px;padding-top:13px;border-top:1px solid var(--hairline);color:var(--color-brand-primary);font-size:12.5px;font-weight:700;text-decoration:none}
    .agenda-link:hover{color:var(--color-brand-primary-strong)}
    .followup-list{display:grid;gap:2px}
    .followup-item{display:grid;grid-template-columns:32px minmax(0,1fr) auto;align-items:center;min-height:54px;gap:11px;padding:7px 4px;border-radius:8px;color:inherit;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .followup-item:hover{background:color-mix(in srgb,var(--color-text-primary) 2.2%,transparent)}
    .followup-item__icon{display:inline-flex;width:30px;height:30px;align-items:center;justify-content:center;border-radius:8px;background:color-mix(in srgb,var(--color-brand-primary) 6%,var(--color-surface-canvas));color:var(--color-brand-primary)}
    .followup-item>svg{color:var(--color-text-tertiary)}
    .followup-item__copy{display:grid;min-width:0;line-height:1.25}
    .followup-item__copy strong{overflow:hidden;color:var(--color-text-primary);font-size:13px;font-weight:700;text-overflow:ellipsis;white-space:nowrap}
    .followup-item__copy span{overflow:hidden;margin-top:2px;color:var(--color-text-secondary);font-size:12px;text-overflow:ellipsis;white-space:nowrap}
    .quick-action,.pendency-item,.agenda-week__day,.agenda-reset,.agenda-entry,.birthday-item,.followup-item,.card-link,.agenda-link,.side-more,.governance__stats a{touch-action:manipulation}
    .quick-action:focus-visible,.pendency-item:focus-visible,.agenda-week__day:focus-visible,.agenda-reset:focus-visible,.agenda-entry:focus-visible,.birthday-item:focus-visible,.followup-item:focus-visible,.card-link:focus-visible,.agenda-link:focus-visible,.side-more:focus-visible,.governance__stats a:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px}
    .home-main.ko-reveal-once,.home-side.ko-reveal-once{animation:ko-rise-in var(--motion-duration-base) var(--motion-ease-fluid) both}
    .home-side.ko-reveal-once{animation-delay:60ms}
    @media (hover:none){.quick-action:hover,.pendency-item:hover,.agenda-entry:hover,.birthday-item:hover,.followup-item:hover{background:transparent}}
    @media (prefers-reduced-motion:reduce){.quick-action,.pendency-item,.pendency-item__chevron,.governance__stats strong,.agenda-week__day,.agenda-week__day strong,.agenda-reset,.agenda-entry,.birthday-item,.followup-item{transition:none}}
    @media (pointer:coarse){.agenda-reset,.card-link,.agenda-link,.side-more{min-height:44px;align-items:center;display:inline-flex}}
    @media (max-width:1180px){.home-grid{grid-template-columns:minmax(0,1fr)}}
    @media (max-width:900px){
      .governance__stats{grid-template-columns:repeat(2,minmax(0,1fr))}
      .governance__stats a:nth-child(odd){padding-left:0;border-left:0}
      .governance__stats a:nth-child(n+3){padding-top:10px;border-top:1px solid var(--hairline)}
    }
    @media (max-width:640px){
      .quick-actions{gap:10px;margin-bottom:18px}
      .quick-action{min-height:82px;padding:12px 13px;font-size:13px}
      .home-main,.home-side{gap:16px}
      .surface-card{border-radius:11px}
      .governance,.birthdays,.followup,.agenda-panel{padding:16px 15px}
      .pendencies{padding:16px 0 8px}
      .pendencies>.card-heading{padding:0 15px}
      .card-heading h2{font-size:17px}
      .pendency-item{grid-template-columns:32px minmax(0,1fr) auto 14px;min-height:66px;gap:10px;padding:9px 12px 9px 15px}
      .pendency-item__icon{width:30px;height:30px;border-radius:8px}
      .pendency-item__copy small{white-space:normal}
      .pendency-item__count{font-size:19px}
      .pendency-empty,.data-error{margin-right:15px;margin-left:15px}
      .agenda-entry{grid-template-columns:39px 2px minmax(0,1fr);gap:8px}
    }
    @media (max-width:420px){
      .quick-actions{grid-template-columns:repeat(2,minmax(0,1fr))}
      .agenda-week__day strong{width:25px;height:25px;font-size:13px}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InicioPage {
  readonly context = inject(AppContextService);
  readonly base = inject(GestaoBaseRepository);
  readonly agenda = inject(AgendaRepository);
  readonly avisos = inject(AvisosRepository);
  readonly batismo = inject(BatismoRepository);
  readonly documentos = inject(DocumentosRepository);
  readonly escalas = inject(EscalasRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly tesouraria = inject(TesourariaRepository);
  readonly relatorios = inject(RelatoriosRepository);
  readonly ebd = inject(EbdRepository);
  readonly today = MOCK_TODAY;
  readonly pluralizar = pluralizar;

  readonly arrowIcon = LucideArrowRight;
  readonly checkIcon = LucideCircleCheck;
  readonly alertIcon = LucideTriangleAlert;
  readonly chevronIcon = LucideChevronRight;

  readonly dataHoje = new Date(MOCK_TODAY + 'T12:00:00')
    .toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  readonly saudacao = computed(() => {
    const hora = new Date().getHours();
    if (hora < 6) return 'Boa noite';
    if (hora < 12) return 'Bom dia';
    if (hora < 18) return 'Boa tarde';
    return 'Boa noite';
  });

  readonly nivelSuperior = computed(() => this.context.levelId() !== 'igreja');
  readonly rotuloGoverno = computed(() => this.context.levelId() === 'sede-ministerio' ? 'Operação própria e igrejas vinculadas da Sede do Ministério' : 'Operação própria e igrejas vinculadas da Sede Setorial');
  readonly decisoesSolicitacoes = computed(() => this.solicitacoes.requests().filter(item => {
    if (item.status !== 'pendente' || !this.solicitacoes.canActOnRequest(item)) return false;
    const custodia = this.solicitacoes.custodyOfRequest(item).nivel;
    const nivelAtual = this.context.levelId() === 'igreja' ? 'igreja-local' : this.context.levelId();
    return custodia === nivelAtual && custodia !== 'igreja-local';
  }).length);
  readonly supervisaoSolicitacoes = computed(() => this.solicitacoes.requests().filter(item => item.status === 'pendente' && !this.solicitacoes.canActOnRequest(item)).length);
  readonly prestacoesParaReceber = computed(() => this.tesouraria.prestacoes().filter(item => this.tesouraria.canReceivePrestacao(item)).length);
  readonly prestacoesParaHomologar = computed(() => this.tesouraria.prestacoes().filter(item => this.tesouraria.canHomologatePrestacao(item)).length);
  readonly relatoriosParaConferir = computed(() => this.relatorios.reportSubmissions().filter(item => ['enviado', 'em-conferencia'].includes(item.status) && this.relatorios.canReviewReport(item)).length);
  readonly relatoriosDevolvidos = computed(() => this.relatorios.reportSubmissions().filter(item => item.status === 'devolvido').length);
  readonly unidadesComPendenciaFormal = computed(() => this.relatorios.reportCoverage().filter(row => row.pendentes > 0 || row.devolvidos > 0).length);
  readonly coberturaMediaFormal = computed(() => {
    const rows = this.relatorios.reportCoverage();
    if (rows.length === 0) return 0;
    return Math.round(rows.reduce((sum, row) => sum + row.cobertura, 0) / rows.length * 100);
  });
  readonly unidadesGoverno = computed(() => {
    if (!this.nivelSuperior()) return [];
    return this.context.allowedUnits()
      .filter(unit => unit.operacional && unit.tipo === 'igreja')
      .map(unit => {
        const solicitacoes = this.solicitacoes.requests().filter(item => item.status === 'pendente' && item.unidadeId === unit.id).length;
        const prestacao = this.tesouraria.prestacoes().find(item => item.unidadeId === unit.id);
        const relatoriosPendentes = this.relatorios.reportSubmissions().filter(item => item.unidadeId === unit.id && ['enviado', 'em-conferencia', 'devolvido'].includes(item.status)).length;
        return {
          unidadeId: unit.id,
          solicitacoes,
          prestacao: prestacao?.status ?? 'sem envio',
          relatorios: relatoriosPendentes,
          peso: solicitacoes + relatoriosPendentes + (prestacao && ['enviada', 'em-conferencia', 'devolvida', 'reaberta'].includes(prestacao.status) ? 1 : 0) + (!prestacao ? 1 : 0)
        };
      })
      .filter(row => row.peso > 0)
      .sort((a, b) => b.peso - a.peso || this.base.unitName(a.unidadeId).localeCompare(this.base.unitName(b.unidadeId)))
      .slice(0, 5);
  });

  private readonly solicitacoesPendentes = computed(() => this.solicitacoes.requests().filter(item => item.status === 'pendente'));
  private readonly solicitacoesDevolvidas = computed(() => this.solicitacoes.requests().filter(item => item.status === 'devolvida'));
  private readonly documentosPendentes = computed(() => this.documentos.documents().filter(item => item.status === 'pendente'));
  private readonly cadastrosPendentes = computed(() => this.pessoas.people().filter(person => this.pendenciasCadastro(person).length > 0 || person.situacao === 'em-revisao'));
  private readonly avisosBaixaCiencia = computed(() => this.avisos.notices().filter(item => this.cienciaAviso(item) < 50));

  readonly pendencias = computed<PendencyItem[]>(() => {
    const items: PendencyItem[] = [];
    const solicitacoesPendentes = this.solicitacoesPendentes();
    const solicitacoesAcionaveis = solicitacoesPendentes.filter(item => this.solicitacoes.canActOnRequest(item));
    if (solicitacoesAcionaveis.length > 0) {
      const maisAntiga = solicitacoesAcionaveis.map(item => item.abertura).sort()[0];
      items.push({ key: 'solicitacoes-pendentes', kind: 'acao', tone: 'attention', count: solicitacoesAcionaveis.length, title: 'Solicitações', detail: `Aguardando atendimento · mais antiga em ${dataCurta(maisAntiga)}`, action: 'Atender', route: '/gestao/solicitacoes', queryParams: { status: 'pendente' }, capability: 'solicitacoes' });
    }
    const solicitacoesEmTerceiros = solicitacoesPendentes.filter(item => !this.solicitacoes.canActOnRequest(item));
    if (solicitacoesEmTerceiros.length > 0) {
      items.push({ key: 'solicitacoes-em-analise', kind: 'acompanhamento', tone: 'neutral', count: solicitacoesEmTerceiros.length, title: 'Solicitações', detail: 'Aguardando decisão da autoridade responsável', action: 'Ver solicitações', route: '/gestao/solicitacoes', queryParams: { status: 'pendente' }, capability: 'solicitacoes' });
    }
    const devolvidas = this.solicitacoesDevolvidas();
    if (devolvidas.length > 0) {
      items.push({ key: 'solicitacoes-devolvidas', kind: 'acao', tone: 'critical', count: devolvidas.length, title: 'Solicitações', detail: 'Devolvidas para correção', action: 'Corrigir', route: '/gestao/solicitacoes', queryParams: { status: 'devolvida' }, capability: 'solicitacoes' });
    }
    const documentos = this.documentosPendentes();
    const documentosProntos = documentos.filter(doc => !this.documentos.emissaoBloqueada(doc));
    if (documentosProntos.length > 0) {
      items.push({ key: 'documentos-prontos', kind: 'acao', tone: 'attention', count: documentosProntos.length, title: 'Documentos', detail: 'Prontos para emissão', action: 'Emitir', route: '/gestao/documentos', queryParams: { status: 'pendente' }, capability: 'documentos:emitir' });
    }
    const documentosBloqueados = documentos.filter(doc => this.documentos.emissaoBloqueada(doc));
    if (documentosBloqueados.length > 0) {
      items.push({ key: 'documentos-bloqueados', kind: 'acompanhamento', tone: 'neutral', count: documentosBloqueados.length, title: 'Documentos', detail: 'Aguardando aprovação', action: 'Ver documentos', route: '/gestao/documentos', queryParams: { status: 'pendente' }, capability: 'documentos' });
    }
    const cadastros = this.cadastrosPendentes();
    if (cadastros.length > 0) {
      items.push({ key: 'cadastros-pendentes', kind: 'acao', tone: 'attention', count: cadastros.length, title: 'Cadastros', detail: 'Informações a revisar', action: 'Revisar', route: '/gestao/pessoas', queryParams: { completude: 'pendente' }, capability: 'pessoas' });
    }
    const avisosBaixos = this.avisosBaixaCiencia();
    if (avisosBaixos.length > 0) {
      items.push({ key: 'avisos-baixa-ciencia', kind: 'acompanhamento', tone: 'neutral', count: avisosBaixos.length, title: 'Avisos', detail: 'Baixa confirmação de leitura', action: 'Ver alcance', route: '/gestao/avisos', queryParams: { ciencia: 'baixa' }, capability: 'avisos' });
    }

    const rascunhos = this.escalas.scales().filter(s => !s.publicada && s.status !== 'cancelada').length;
    if (rascunhos > 0) items.push({ key: 'escalas-rascunho', kind: 'acao', tone: 'attention', count: rascunhos, title: 'Escalas', detail: 'Rascunhos aguardando publicação', action: 'Publicar', route: '/gestao/escalas', capability: 'escalas' });
    const escalasPendentes = this.escalas.scales().filter(s => s.status === 'pendente' && s.publicada).length;
    if (escalasPendentes > 0) items.push({ key: 'escalas-sem-confirmacao', kind: 'acompanhamento', tone: 'neutral', count: escalasPendentes, title: 'Escalas', detail: 'Confirmação operacional pendente', action: 'Acompanhar', route: '/gestao/escalas', capability: 'escalas' });
    const emSubstituicao = this.escalas.scales().filter(s => s.status === 'substituicao').length;
    if (emSubstituicao > 0) items.push({ key: 'escalas-substituicao', kind: 'acompanhamento', tone: 'neutral', count: emSubstituicao, title: 'Escalas', detail: 'Cobertura de evento em ajuste', action: 'Acompanhar', route: '/gestao/escalas', capability: 'escalas' });

    const txPendentes = this.tesouraria.transactions().filter(tx => tx.status === 'pendente').length;
    if (txPendentes > 0) items.push({ key: 'lancamentos-pendentes', kind: 'acao', tone: 'critical', count: txPendentes, title: 'Tesouraria', detail: 'Lançamentos por conciliar', action: 'Conciliar', route: '/gestao/tesouraria/lancamentos', capability: 'tesouraria' });
    const prestAbertas = this.tesouraria.prestacoes().filter(pc => pc.status === 'aberta' || pc.status === 'reaberta').length;
    if (prestAbertas > 0) items.push({ key: 'prestacoes-abertas', kind: 'acao', tone: 'attention', count: prestAbertas, title: 'Tesouraria', detail: 'Prestações de contas abertas', action: 'Fechar período', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria' });
    const prestDevolvidas = this.tesouraria.prestacoes().filter(pc => pc.status === 'devolvida').length;
    if (prestDevolvidas > 0) items.push({ key: 'prestacoes-devolvidas', kind: 'acao', tone: 'critical', count: prestDevolvidas, title: 'Tesouraria', detail: 'Prestações devolvidas para ajuste', action: 'Ajustar', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria' });
    const prestEnviadas = this.tesouraria.prestacoes().filter(pc => pc.status === 'enviada' || pc.status === 'em-conferencia').length;
    if (prestEnviadas > 0) items.push({ key: 'prestacoes-homologacao', kind: 'acompanhamento', tone: 'neutral', count: prestEnviadas, title: 'Tesouraria', detail: 'Prestações aguardando homologação', action: 'Acompanhar', route: '/gestao/tesouraria/prestacao-contas', capability: 'tesouraria:homologar' });

    const relatoriosConferir = this.relatorios.reportSubmissions().filter(item => ['enviado', 'em-conferencia'].includes(item.status) && this.relatorios.canReviewReport(item)).length;
    if (relatoriosConferir > 0) items.push({ key: 'relatorios-conferencia', kind: 'acao', tone: 'attention', count: relatoriosConferir, title: 'Relatórios', detail: 'Aguardando conferência', action: 'Conferir', route: '/gestao/relatorios', capability: 'relatorios:revisar' });

    if (this.context.can('ebd:gerir')) {
      const trimestre = trimestreSeguinte(MOCK_TODAY);
      const unidade = this.context.unitId();
      const temSalas = this.ebd.linhasPedidoRevistas(unidade, trimestre).length > 0;
      const pedido = this.ebd.pedidoRevistas(unidade, trimestre);
      if (temSalas && pedido?.status !== 'enviado') {
        items.push({ key: 'pedido-revistas', kind: 'acao', tone: 'attention', count: 1, title: 'EBD', detail: `Pedido de revistas do ciclo ${trimestre}`, action: 'Preparar', route: '/gestao/ebd', capability: 'ebd' });
      }
    }
    const visiveis = items.filter(item => this.context.can(item.capability));
    const ocorrencias = new Map<string, number>();
    for (const item of visiveis) ocorrencias.set(item.title, (ocorrencias.get(item.title) ?? 0) + 1);
    return visiveis.map(item => ocorrencias.get(item.title)! > 1 ? { ...item, title: this.tituloPendenciaDetalhado(item) } : item);
  });

  readonly pendenciaGrupos = computed<PendencyGroup[]>(() => {
    const items = this.pendencias();
    const acao = items.filter(item => item.kind === 'acao');
    const acompanhamento = items.filter(item => item.kind === 'acompanhamento');
    const groups: PendencyGroup[] = [];
    if (acao.length > 0) groups.push({ key: 'acao', label: 'Para agir', items: acao });
    if (acompanhamento.length > 0) groups.push({ key: 'acompanhamento', label: 'Acompanhar', items: acompanhamento });
    return groups;
  });

  readonly pendenciasOrdenadas = computed(() => this.pendenciaGrupos().flatMap(group => group.items));
  readonly totalPendencias = computed(() => this.pendencias().reduce((sum, item) => sum + item.count, 0));
  readonly dadosIndisponiveis = computed(() => this.base.simulacao() === 'erro');

  readonly quickActions = computed<QuickAction[]>(() => {
    const candidates: QuickAction[] = [
      { key: 'cadastrar-pessoa', icon: LucideUserPlus, label: 'Cadastrar pessoa', compactLabel: 'Nova pessoa', route: '/gestao/pessoas', queryParams: { acao: 'nova' }, capability: 'pessoas' },
      { key: 'consultar-solicitacoes', icon: LucideInbox, label: 'Consultar solicitações', compactLabel: 'Solicitações', route: '/gestao/solicitacoes', queryParams: { status: 'pendente' }, capability: 'solicitacoes' },
      { key: 'agendar-evento', icon: LucideCalendarPlus, label: 'Agendar evento', compactLabel: 'Novo evento', route: '/gestao/agenda', queryParams: { acao: 'novo-evento' }, capability: 'agenda:gerir', localOnly: true },
      { key: 'publicar-aviso', icon: LucideMegaphone, label: 'Publicar aviso', compactLabel: 'Novo aviso', route: '/gestao/avisos', queryParams: { acao: 'novo' }, capability: 'avisos' },
      { key: 'emitir-documento', icon: LucideFilePlus2, label: 'Emitir documento', compactLabel: 'Documento', route: '/gestao/documentos', queryParams: { status: 'pendente' }, capability: 'documentos:emitir' }
    ];
    return candidates.filter(action => {
      if (!this.context.can(action.capability) || (action.localOnly && this.context.levelId() !== 'igreja')) return false;
      if (action.key === 'emitir-documento') return this.documentosPendentes().some(doc => !this.documentos.emissaoBloqueada(doc));
      return true;
    });
  });

  private readonly eventosSemana = computed(() => {
    const start = new Date(MOCK_TODAY + 'T00:00:00');
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return this.agenda.events()
      .filter(event => {
        const date = new Date(event.data + 'T00:00:00');
        return date >= start && date <= end && event.status !== 'cancelado' && event.status !== 'remanejado';
      })
      .sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario));
  });

  readonly diasAgenda = computed<AgendaDayOption[]>(() => {
    const eventos = this.eventosSemana();
    return Array.from({ length: 7 }, (_, indice) => {
      const iso = somarDias(MOCK_TODAY, indice);
      const rotulo = new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
      return { iso, numero: String(Number(iso.slice(8, 10))), rotulo, inicial: rotulo.charAt(0).toUpperCase(), count: eventos.filter(event => event.data === iso).length };
    });
  });

  readonly intervaloAgenda = computed(() => {
    const inicio = new Date(MOCK_TODAY + 'T12:00:00');
    const fim = new Date(somarDias(MOCK_TODAY, 6) + 'T12:00:00');
    const diaInicio = inicio.getDate();
    const diaFim = fim.getDate();
    const mesInicio = inicio.toLocaleDateString('pt-BR', { month: 'long' });
    const mesFim = fim.toLocaleDateString('pt-BR', { month: 'long' });
    if (mesInicio === mesFim) return `${diaInicio}–${diaFim} de ${mesInicio}`;
    return `${diaInicio} de ${mesInicio} – ${diaFim} de ${mesFim}`;
  });

  readonly diaAgendaSelecionado = signal<string | null>(null);

  alternarDiaAgenda(iso: string): void {
    this.diaAgendaSelecionado.update(atual => atual === iso ? null : iso);
  }

  limparDiaAgenda(): void {
    this.diaAgendaSelecionado.set(null);
  }

  rotuloDiaAgenda(day: AgendaDayOption): string {
    const compromissos = day.count === 0 ? 'sem compromissos' : day.count === 1 ? '1 compromisso' : `${day.count} compromissos`;
    return `${day.rotulo}, dia ${Number(day.numero)}, ${compromissos}`;
  }

  readonly agendaResumo = computed(() => {
    const selecionado = this.diaAgendaSelecionado();
    const eventos = this.eventosSemana();
    const filtrados = selecionado ? eventos.filter(event => event.data === selecionado) : eventos;
    const shownEvents = filtrados.slice(0, 7);
    const groups = new Map<string, AgendaEntry[]>();
    for (const event of shownEvents) {
      const entry: AgendaEntry = { event, horario: event.horario, meta: this.eventoMeta(event) };
      groups.set(event.data, [...(groups.get(event.data) ?? []), entry]);
    }
    return {
      total: eventos.length,
      shown: shownEvents.length,
      groups: [...groups.entries()].map(([iso, entradas]) => ({
        iso,
        dataCurta: dataCurta(iso),
        rotulo: capitalizarInicial(new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' })),
        rotuloCompleto: capitalizarInicial(new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })),
        entradas
      }))
    };
  });

  readonly agendaVaziaTitulo = computed(() => {
    const selecionado = this.diaAgendaSelecionado();
    if (!selecionado) return 'Agenda livre nesta semana';
    const rotulo = new Date(selecionado + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long' });
    return `Agenda livre em ${rotulo}`;
  });

  readonly agendaVaziaDetalhe = computed(() => {
    const selecionado = this.diaAgendaSelecionado();
    if (selecionado) return `Nenhum compromisso em ${dataCurta(selecionado)}.`;
    return `Nenhum compromisso entre ${dataCurta(MOCK_TODAY)} e ${dataCurta(somarDias(MOCK_TODAY, 6))}.`;
  });

  readonly aniversariantesSemana = computed(() => {
    const inicio = MOCK_TODAY.slice(5);
    const fimDate = new Date(MOCK_TODAY + 'T00:00:00');
    fimDate.setDate(fimDate.getDate() + 6);
    const fim = fimDate.toISOString().slice(5, 10);
    return this.pessoas.people()
      .filter(person => person.nascimento && person.situacao !== 'falecido' && person.situacao !== 'excluido')
      .map(person => ({ person, mmdd: person.nascimento!.slice(5) }))
      .filter(item => fim >= inicio ? item.mmdd >= inicio && item.mmdd <= fim : item.mmdd >= inicio || item.mmdd <= fim)
      .sort((a, b) => a.mmdd.localeCompare(b.mmdd));
  });

  readonly aniversariantesVisiveis = computed<BirthdayEntry[]>(() => this.aniversariantesSemana().slice(0, 4).map(item => {
    const menor = idadeEm(item.person.nascimento!, MOCK_TODAY) < 18;
    return {
      id: item.person.id,
      nome: nomeAniversariante(item.person, menor),
      data: dataMesCurto(item.person.nascimento!),
      iniciais: iniciaisDeNome(item.person.nome),
      foto: menor ? undefined : item.person.foto,
      unidade: this.context.allowedUnits().filter(unit => unit.operacional).length > 1 ? this.base.unitName(item.person.unidadeId) : undefined
    };
  }));

  readonly aniversariantesOcultos = computed(() => Math.max(0, this.aniversariantesSemana().length - this.aniversariantesVisiveis().length));

  readonly batismoAtivos = computed(() => this.batismo.candidaturas().filter(item => !['batizado', 'nao-batizado'].includes(item.etapa)));
  readonly batismoResumoTitulo = computed(() => {
    const total = this.batismoAtivos().length;
    if (total === 0) return 'Nenhuma candidatura em preparação';
    return total === 1 ? '1 candidatura em preparação' : `${total} candidaturas em preparação`;
  });
  readonly batismoResumoDetalhe = computed(() => {
    const aptos = this.batismoAtivos().filter(item => item.etapa === 'apto').length;
    const proxima = this.batismo.edicoes().filter(item => item.status === 'planejada').sort((a, b) => a.data.localeCompare(b.data))[0];
    if (proxima) return `${aptos} ${aptos === 1 ? 'apto' : 'aptos'} · próxima edição em ${dataCurta(proxima.data)}`;
    return aptos > 0 ? `${aptos} aguardando encaminhamento` : 'sem edição planejada';
  });

  private readonly escalasPublicadas = computed(() => {
    const porEvento = new Map<string, { eventoId: string; evento: string; data: string; total: number }>();
    for (const item of this.escalas.scales()) {
      if (!item.publicada || item.status === 'cancelada' || item.data < MOCK_TODAY) continue;
      const atual = porEvento.get(item.eventoId);
      porEvento.set(item.eventoId, {
        eventoId: item.eventoId,
        evento: item.evento,
        data: item.data,
        total: (atual?.total ?? 0) + 1
      });
    }
    return [...porEvento.values()].sort((a, b) => (a.data + a.eventoId).localeCompare(b.data + b.eventoId));
  });

  readonly avisoRecente = computed(() => [...this.avisos.notices()].sort((a, b) => b.data.localeCompare(a.data))[0]);
  readonly avisoContextual = computed(() => {
    const aviso = this.avisoRecente();
    if (!aviso || this.cienciaAviso(aviso) < 50) return undefined;
    return aviso;
  });

  readonly acompanhamentos = computed<FollowupItem[]>(() => {
    const items: FollowupItem[] = [];
    if (this.context.can('batismo') && this.batismoAtivos().length > 0) {
      const total = this.batismoAtivos().length;
      items.push({ key: 'batismo', label: 'Batismo', title: 'Batismos em preparação', detail: `${total} ${pluralizar(total, 'candidatura', 'candidaturas')} · ${this.batismoResumoDetalhe()}`, route: '/gestao/batismo' });
    }
    if (this.context.can('escalas') && this.escalasPublicadas().length > 0) {
      const publicadas = this.escalasPublicadas();
      const proxima = publicadas[0];
      items.push({ key: 'escalas-publicadas', label: 'Escalas', title: 'Escalas publicadas', detail: `${publicadas.length === 1 ? '1 escala' : `${publicadas.length} escalas`} · próxima: ${proxima.evento}, ${dataCurta(proxima.data)}`, route: '/gestao/escalas' });
    }
    const aviso = this.avisoContextual();
    if (this.context.can('avisos') && aviso) {
      items.push({ key: 'aviso', label: 'Aviso', title: aviso.titulo, detail: `Aviso publicado em ${dataCurta(aviso.data)} · leitura de ${this.cienciaAviso(aviso)}%`, route: '/gestao/avisos' });
    }
    return items;
  });

  readonly temTrilhaLateral = computed(() => this.context.can('agenda'));

  cienciaAviso(notice: NoticeItem): number {
    if (notice.audiencia === 'Toda a igreja' || !notice.ciencias) return notice.ciencia;
    const destinatarios = this.avisos.destinatariosDoAviso(notice).length;
    if (destinatarios === 0) return 0;
    return Math.round(notice.ciencias.length / destinatarios * 100);
  }

  pendenciasCadastro(person: Person): string[] {
    const pendencias: string[] = [];
    if (!person.nascimento) pendencias.push('nascimento');
    if (!person.telefone && !person.email) pendencias.push('contato');
    return pendencias;
  }

  private tituloPendenciaDetalhado(item: PendencyItem): string {
    const titulos: Record<string, string> = {
      'solicitacoes-pendentes': 'Solicitações para atender',
      'solicitacoes-em-analise': 'Solicitações em análise',
      'solicitacoes-devolvidas': 'Solicitações devolvidas',
      'documentos-prontos': 'Documentos para emissão',
      'documentos-bloqueados': 'Documentos em aprovação',
      'escalas-rascunho': 'Escalas para publicar',
      'escalas-sem-confirmacao': 'Escalas sem confirmação',
      'escalas-substituicao': 'Escalas em substituição',
      'lancamentos-pendentes': 'Lançamentos pendentes',
      'prestacoes-abertas': 'Prestações abertas',
      'prestacoes-devolvidas': 'Prestações devolvidas',
      'prestacoes-homologacao': 'Prestações em homologação'
    };
    return titulos[item.key] ?? item.title;
  }

  iconePendencia(item: PendencyItem): LucideIconInput {
    if (item.key.startsWith('solicitacoes')) return LucideInbox;
    if (item.key.startsWith('documentos')) return LucideFileText;
    if (item.key.startsWith('cadastros')) return LucideUsers;
    if (item.key.startsWith('avisos')) return LucideMegaphone;
    if (item.key.startsWith('escalas')) return LucideListChecks;
    if (item.key.startsWith('lancamentos') || item.key.startsWith('prestacoes')) return LucideReceipt;
    if (item.key.startsWith('pedido-revistas')) return LucideBookOpen;
    return LucideFileText;
  }

  iconeAcompanhamento(item: FollowupItem): LucideIconInput {
    if (item.key === 'batismo') return LucideDroplets;
    if (item.key.startsWith('escalas')) return LucideListChecks;
    return LucideMegaphone;
  }

  resumoUnidadeGoverno(row: { solicitacoes: number; prestacao: string; relatorios: number }): string {
    const partes: string[] = [];
    if (row.solicitacoes > 0) partes.push(row.solicitacoes === 1 ? '1 solicitação' : `${row.solicitacoes} solicitações`);
    partes.push(`prestação ${this.rotuloPrestacao(row.prestacao)}`);
    if (row.relatorios > 0) partes.push(row.relatorios === 1 ? '1 relatório' : `${row.relatorios} relatórios`);
    return partes.join(' · ');
  }

  private rotuloPrestacao(status: string): string {
    const labels: Record<string, string> = {
      aberta: 'aberta',
      enviada: 'enviada',
      'em-conferencia': 'em conferência',
      devolvida: 'devolvida',
      reaberta: 'reaberta',
      homologada: 'homologada',
      'sem envio': 'sem envio'
    };
    return labels[status] ?? status;
  }

  private contagem(count: number, singular: string, plural: string): string {
    return count === 1 ? singular : plural;
  }

  private tipoNome(tipoId?: string): string {
    if (!tipoId) return 'Evento';
    return this.agenda.tiposProgramacao().find(item => item.id === tipoId)?.nome ?? 'Evento';
  }

  private eventoMeta(event: EventItem): string {
    const tipo = this.tipoNome(event.tipoId);
    const ownUnit = this.context.homeUnit();
    const eventUnitName = this.base.unitName(event.anfitriaoUnidadeId ?? event.unidadeId);
    const tituloRepeteTipo = event.titulo.trim().toLowerCase() === tipo.trim().toLowerCase();
    const tipoGenerico = tipo.trim().toLowerCase() === 'evento';
    const publico = event.publico?.trim() ?? '';
    const publicoUtil = publico.length > 0 && publico.toLowerCase() !== 'geral';
    if (event.unidadeId !== ownUnit.id) {
      return tipoGenerico || tituloRepeteTipo ? eventUnitName : `${tipo} · ${eventUnitName}`;
    }
    if (event.local && event.local !== ownUnit.nome) {
      return tipoGenerico || tituloRepeteTipo ? event.local : `${tipo} · ${event.local}`;
    }
    if (!tituloRepeteTipo && !tipoGenerico) return tipo;
    return publicoUtil ? publico : '';
  }
}
