import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  type WritableSignal
} from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  LucideArrowDownUp,
  LucideArrowRightLeft,
  LucideAward,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideFileCheck,
  LucideFileText,
  LucideScrollText,
  LucideSearch,
  LucideSlidersHorizontal,
  LucideUndo2,
  LucideX,
  type LucideIconInput
} from '@lucide/angular';
import { Popover } from 'primeng/popover';
import { MOCK_TODAY } from '../../core/clock';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { DocumentosRepository } from '../../core/data/documentos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { DocumentItem, RequestItem } from '../../core/models/domain';
import { inputValue } from '../../shared/input-value';
import { arrayQueryParam, arrayQueryValue, pageQueryParam, pageQueryValue, syncQueryState } from '../../shared/query-state';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoDetailDrawerComponent } from '../../shared/components/ko-detail-drawer/ko-detail-drawer.component';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { KoErrorStateComponent } from '../../shared/components/ko-error-state/ko-error-state.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoPaginationComponent } from '../../shared/components/ko-pagination/ko-pagination.component';
import { KoViewTabsComponent } from '../../shared/components/ko-view-tabs/ko-view-tabs.component';

type ViewFilter = 'andamento' | 'minha-acao' | 'terceiros' | 'aprovadas' | 'devolvidas' | 'todas';
type PeriodFilter = 'todos' | '7d' | '30d' | '90d';
type SortOrder = 'recentes' | 'antigas' | 'pessoa' | 'tipo';
type FilterKind = 'pessoa' | 'tipo' | 'status' | 'etapa' | 'responsavel' | 'periodo';

interface ViewOption {
  value: ViewFilter;
  label: string;
  group?: string;
  attention?: boolean;
}

interface FilterChip {
  kind: FilterKind;
  value: string;
  label: string;
}

interface ResponsibleOption {
  value: string;
  label: string;
}

interface TimelineEvent {
  title: string;
  date?: string;
  actor?: string;
  unit?: string;
  detail?: string;
  tone: 'neutral' | 'success' | 'danger';
}

@Component({
  selector: 'app-solicitacoes-page',
  imports: [
    DatePipe,
    FormsModule,
    KoButtonComponent,
    KoDetailDrawerComponent,
    KoDialogActionsDirective,
    KoEmptyStateComponent,
    KoErrorStateComponent,
    KoStatusIndicatorComponent,
    KoDialogComponent,
    KoPageHeaderComponent,
    KoPaginationComponent,
    KoViewTabsComponent,
    LucideArrowDownUp,
    LucideChevronRight,
    LucideDynamicIcon,
    LucideSearch,
    LucideSlidersHorizontal,
    LucideUndo2,
    LucideX,
    Popover,
    ReactiveFormsModule
  ],
  template: `
    <ko-page-header title="Solicitações" />

    <div class="collection-shell requests-shell">
      <div class="collection-shell__nav requests-shell__nav">
        <ko-view-tabs
          ariaLabel="Visões operacionais"
          [tabs]="viewTabOptions()"
          [value]="view()"
          [flush]="true"
          (valueChange)="setView($event)"
        />
      </div>

    <div class="data-toolbar data-toolbar--inbox" aria-label="Busca e filtros">
      <label class="toolbar-search">
        <svg lucideSearch [size]="15" strokeWidth="1.9" aria-hidden="true"></svg>
        <input
          class="search-input"
          type="search"
          [value]="term()"
          (input)="updateTerm(inputValue($event))"
          placeholder="Buscar por pessoa, tipo ou igreja…"
          aria-label="Buscar solicitações"
        />
      </label>

      <div class="toolbar-filters" aria-label="Filtros principais">
        <button type="button" class="filter-trigger" [class.filter-trigger--active]="pessoaFilter().length > 0" (click)="pessoaMenu.toggle($event)">
          Pessoa
          @if (pessoaFilter().length > 0) { <span class="filter-trigger__count">{{ pessoaFilter().length }}</span> }
          <i class="pi pi-chevron-down" aria-hidden="true"></i>
        </button>

        <button type="button" class="filter-trigger" [class.filter-trigger--active]="tipoFilter().length > 0" (click)="tipoMenu.toggle($event)">
          Tipo
          @if (tipoFilter().length > 0) { <span class="filter-trigger__count">{{ tipoFilter().length }}</span> }
          <i class="pi pi-chevron-down" aria-hidden="true"></i>
        </button>

        <button type="button" class="filter-trigger" [class.filter-trigger--active]="responsavelFilter().length > 0" (click)="responsavelMenu.toggle($event)">
          Responsável
          @if (responsavelFilter().length > 0) { <span class="filter-trigger__count">{{ responsavelFilter().length }}</span> }
          <i class="pi pi-chevron-down" aria-hidden="true"></i>
        </button>

        <button type="button" class="filter-trigger filter-trigger--more" [class.filter-trigger--active]="advancedFilterCount() > 0" (click)="filtrosMenu.toggle($event)">
          <svg lucideSlidersHorizontal [size]="13" strokeWidth="1.9" aria-hidden="true"></svg>
          Mais filtros
          @if (advancedFilterCount() > 0) { <span class="filter-trigger__count">{{ advancedFilterCount() }}</span> }
        </button>
      </div>

      <div class="toolbar-end">
        <button type="button" class="filter-trigger filter-trigger--sort" (click)="ordemMenu.toggle($event)">
          <svg lucideArrowDownUp [size]="13" strokeWidth="1.9" aria-hidden="true"></svg>
          {{ ordemLabel() }}
        </button>
        <span class="result-count" aria-live="polite">{{ resultadoTexto() }}</span>
      </div>
    </div>

    @if (activeChips().length > 0) {
      <div class="active-filters" aria-label="Filtros ativos">
        @for (chip of activeChips(); track chip.kind + ':' + chip.value) {
          <button type="button" class="filter-chip" (click)="removeChip(chip)">
            <span>{{ chip.label }}</span>
            <svg lucideX [size]="12" strokeWidth="2" aria-hidden="true"></svg>
          </button>
        }
        <button type="button" class="clear-filters" (click)="clearFilters()">Limpar filtros</button>
      </div>
    }

    <p-popover #pessoaMenu>
      <div class="filter-menu filter-menu--wide">
        <div class="filter-menu__head">
          <strong>Pessoa relacionada</strong>
          @if (pessoaFilter().length > 0) {
            <button type="button" (click)="pessoaFilter.set([])">Limpar</button>
          }
        </div>
        <div class="check-list">
          @for (pessoa of pessoaOptions(); track pessoa.value) {
            <label class="check-row">
              <input type="checkbox" [checked]="pessoaFilter().includes(pessoa.value)" (change)="toggleList(pessoaFilter, pessoa.value)" />
              <span>{{ pessoa.label }}</span>
            </label>
          }
        </div>
      </div>
    </p-popover>

    <p-popover #tipoMenu>
      <div class="filter-menu filter-menu--wide">
        <div class="filter-menu__head">
          <strong>Tipo de solicitação</strong>
          @if (tipoFilter().length > 0) {
            <button type="button" (click)="tipoFilter.set([])">Limpar</button>
          }
        </div>
        <div class="check-list">
          @for (tipo of tiposDisponiveis(); track tipo) {
            <label class="check-row">
              <input type="checkbox" [checked]="tipoFilter().includes(tipo)" (change)="toggleList(tipoFilter, tipo)" />
              <span>{{ tipo }}</span>
            </label>
          }
        </div>
      </div>
    </p-popover>

    <p-popover #responsavelMenu>
      <div class="filter-menu filter-menu--wide">
        <div class="filter-menu__head">
          <strong>Unidade responsável</strong>
          @if (responsavelFilter().length > 0) {
            <button type="button" (click)="responsavelFilter.set([])">Limpar</button>
          }
        </div>
        <div class="check-list">
          @for (unidade of responsavelOptions(); track unidade.value) {
            <label class="check-row">
              <input type="checkbox" [checked]="responsavelFilter().includes(unidade.value)" (change)="toggleList(responsavelFilter, unidade.value)" />
              <span>{{ unidade.label }}</span>
            </label>
          }
        </div>
      </div>
    </p-popover>

    <p-popover #filtrosMenu>
      <div class="filter-menu filter-menu--advanced">
        <section class="filter-menu-section">
          <div class="filter-menu__head">
            <strong>Situação</strong>
            @if (statusFilter().length > 0) {
              <button type="button" (click)="statusFilter.set([])">Limpar</button>
            }
          </div>
          <div class="check-list">
            @for (status of statusOptions; track status.value) {
              <label class="check-row">
                <input type="checkbox" [checked]="statusFilter().includes(status.value)" (change)="toggleList(statusFilter, status.value)" />
                <span>{{ status.label }}</span>
              </label>
            }
          </div>
        </section>

        <section class="filter-menu-section">
          <div class="filter-menu__head">
            <strong>Etapa atual</strong>
            @if (etapaFilter().length > 0) {
              <button type="button" (click)="etapaFilter.set([])">Limpar</button>
            }
          </div>
          <div class="check-list">
            @for (etapa of etapaOptions; track etapa.value) {
              <label class="check-row">
                <input type="checkbox" [checked]="etapaFilter().includes(etapa.value)" (change)="toggleList(etapaFilter, etapa.value)" />
                <span>{{ etapa.label }}</span>
              </label>
            }
          </div>
        </section>

        <section class="filter-menu-section">
          <div class="filter-menu__head">
            <strong>Período</strong>
            @if (periodo() !== 'todos') {
              <button type="button" (click)="setPeriodo('todos')">Limpar</button>
            }
          </div>
          <div class="menu-list">
            @for (periodoOption of periodoOptions; track periodoOption.value) {
              <button
                type="button"
                class="menu-option"
                [class.menu-option--active]="periodo() === periodoOption.value"
                (click)="setPeriodo(periodoOption.value); filtrosMenu.hide()"
              >
                <span>{{ periodoOption.label }}</span>
                @if (periodo() === periodoOption.value) { <i class="pi pi-check" aria-hidden="true"></i> }
              </button>
            }
          </div>
        </section>
      </div>
    </p-popover>

    <p-popover #ordemMenu>
      <div class="filter-menu filter-menu--compact">
        @for (ordemOption of ordemOptions; track ordemOption.value) {
          <button
            type="button"
            class="menu-option"
            [class.menu-option--active]="ordem() === ordemOption.value"
            (click)="setOrdem(ordemOption.value); ordemMenu.hide()"
          >
            <span>{{ ordemOption.label }}</span>
            @if (ordem() === ordemOption.value) { <i class="pi pi-check" aria-hidden="true"></i> }
          </button>
        }
      </div>
    </p-popover>

    @if (base.simulacao() === 'erro') {
      <ko-error-state title="Não foi possível carregar as solicitações." description="A simulação de erro está ativa neste ambiente de demonstração." [compact]="true" />
    } @else {
    <section class="requests-panel collection-panel table-scroll" [class.requests-panel--empty]="pagedRequests().length === 0" aria-label="Lista de solicitações">
      <table class="dense-table requests-table">
        <thead>
          <tr>
            <th class="request-column">Solicitação</th>
            <th class="stage-column">Etapa atual</th>
            <th class="opening-column">Abertura</th>
            <th class="actions-column"><span class="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          @for (item of pagedRequests(); track item.id) {
            <tr
              class="request-row"
              [class.request-row--actionable]="showRowAction(item)"
              tabindex="0"
              (click)="openRequest(item)"
              (keydown)="rowKeydown($event, item)"
            >
              <td>
                <div class="request-identity">
                  <span class="request-icon" [class.request-icon--transfer]="isTransfer(item)" aria-hidden="true">
                    <svg [lucideIcon]="requestIcon(item)" [size]="16" strokeWidth="1.75"></svg>
                  </span>
                  <span class="request-copy">
                    <span class="request-titleline">
                      <strong>{{ item.tipo }}</strong>
                      <span class="request-person">{{ item.pessoa }}</span>
                    </span>
                    <small>{{ requestMeta(item) }}</small>
                  </span>
                </div>
              </td>
              <td>
                <div class="stage-copy">
                  <span class="stage-title">
                    <i class="stage-dot" [class]="stageDotClass(item)" aria-hidden="true"></i>
                    {{ etapaCliente(item) }}
                  </span>
                  <small [class.stage-copy__action]="showRowAction(item)">{{ responsavelTexto(item) }}</small>
                </div>
              </td>
              <td class="opening-cell">
                <time [attr.datetime]="item.abertura">{{ openingDate(item) }}</time>
              </td>
              <td class="actions-cell" (click)="$event.stopPropagation()">
                <div class="request-actions">
                  <button type="button" class="open-request" [attr.aria-label]="'Abrir detalhes de ' + item.tipo + ' de ' + item.pessoa" (click)="openRequest(item)">
                    <svg lucideChevronRight [size]="16" strokeWidth="2" aria-hidden="true"></svg>
                  </button>
                </div>
              </td>
            </tr>
          } @empty {
            <tr>
              <td colspan="4" class="empty-cell">
                <ko-empty-state [title]="emptyTitle()" [message]="emptyDescription()">
                  @if (hasActiveFilters()) {
                    <ko-button label="Limpar filtros" appearance="outlined" size="small" (clicked)="clearFilters()" />
                  }
                </ko-empty-state>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>
    }

    @if (totalPages() > 1) {
      <ko-pagination [page]="paginaAtual()" [totalPages]="totalPages()" (pageChange)="pagina.set($event)" />
    }
    </div>

    <ko-detail-drawer
      [visible]="selectedRequest() !== null"
      (visibleChange)="!$event && closeRequest()"
      width="min(32rem, calc(100vw - 1rem))"
      [title]="drawerTitle()"
      [subtitle]="drawerSubtitle()"
      panelClass="request-detail-panel"
      closeLabel="Fechar detalhes da solicitação"
      ariaLabel="Detalhes da solicitação"
    >
      <span drawerIcon class="drawer-icon" [class.request-icon--transfer]="drawerIsTransfer()" aria-hidden="true">
        <svg [lucideIcon]="drawerIconInput()" [size]="18" strokeWidth="1.9"></svg>
      </span>

      @if (selectedRequest(); as item) {
          <section class="request-overview">
            <div class="request-overview__status">
              <span class="request-state"><i class="stage-dot" [class]="stageDotClass(item)" aria-hidden="true"></i>{{ statusNarrativa(item) }}</span>
              <span class="request-stage">{{ etapaCliente(item) }}</span>
            </div>
            <p>{{ proximaAcaoTexto(item) }}</p>
          </section>

          @if (canDecide(item)) {
            <section class="drawer-decision" aria-label="Ações disponíveis">
              <ko-button [label]="approveLabel(item)" size="small" (clicked)="approve(item)" />
              <ko-button label="Devolver" appearance="text" severity="danger" size="small" icon="pi pi-undo" (clicked)="openReturn(item)" />
            </section>
          } @else if (item.status === 'pendente') {
            <p class="permission-note">
              <strong>Acompanhamento sem decisão.</strong>
              Seu perfil pode acompanhar esta solicitação, mas não registrar decisão na etapa atual.
            </p>
          }

          <section class="drawer-section">
            <h3>Resumo</h3>
            <p class="drawer-text">{{ item.detalhe }}</p>
            @if (item.devolucao) {
              <div class="return-note">
                <span class="return-note__icon" aria-hidden="true"><svg lucideUndo2 [size]="14" strokeWidth="2"></svg></span>
                <div>
                  <strong>Devolução registrada</strong>
                  <p>{{ item.devolucao }}</p>
                </div>
              </div>
            }
          </section>

          <section class="drawer-section">
            <h3>Pessoa e igrejas</h3>
            <dl class="drawer-list">
              <div>
                <dt>Pessoa</dt>
                <dd>
                  <strong>{{ item.pessoa }}</strong>
                  @if (personOf(item); as person) {
                    <small>{{ vinculoLabel(person.vinculo) }} · {{ situacaoPessoaLabel(person.situacao) }}</small>
                  } @else {
                    <small>{{ item.pessoaId }}</small>
                  }
                </dd>
              </div>
              <div>
                <dt>Igreja de origem</dt>
                <dd>{{ base.unitName(item.unidadeId) }}</dd>
              </div>
              @if (item.destinoId) {
                <div>
                  <dt>Igreja de destino</dt>
                  <dd>{{ base.unitName(item.destinoId) }}</dd>
                </div>
              }
              @if (showCustodyDetail(item)) {
                <div>
                  <dt>Responsável pela etapa</dt>
                  <dd>{{ custodyLabel(item) }}</dd>
                </div>
              }
            </dl>
          </section>

          <section class="drawer-section">
            <h3>Histórico</h3>
            @if (timeline(item).length > 0) {
              <ol class="timeline">
                @for (event of timeline(item); track event.title + (event.date ?? 'sem-data')) {
                  <li class="timeline-item">
                    <span class="timeline-marker" [class]="'timeline-marker--' + event.tone" aria-hidden="true"></span>
                    <div class="timeline-content">
                      <div class="timeline-heading">
                        <strong>{{ event.title }}</strong>
                        @if (event.date) {
                          <time [attr.datetime]="event.date">{{ event.date | date: 'dd/MM/yyyy' }}</time>
                        }
                      </div>
                      @if (timelineContext(event); as context) {
                        <p>{{ context }}</p>
                      }
                      @if (event.detail) {
                        <p class="timeline-detail">{{ event.detail }}</p>
                      }
                    </div>
                  </li>
                }
              </ol>
            } @else {
              <p class="muted-copy">Ainda não há eventos datados registrados para esta solicitação.</p>
            }
          </section>

          <section class="drawer-section">
            <h3>Documentos relacionados</h3>
            @if (documentsOf(item).length > 0) {
              <div class="document-list">
                @for (documento of documentsOf(item); track documento.id) {
                  <div class="document-line">
                    <div>
                      <strong>{{ documento.tipo }}</strong>
                      <small>{{ documento.id }}<span> · {{ documento.data | date: 'dd/MM/yyyy' }}</span></small>
                    </div>
                    <ko-status-indicator [label]="documentStatusLabel(documento)" [status]="documento.status" />
                  </div>
                }
              </div>
            } @else {
              <p class="muted-copy">Nenhum documento vinculado a esta solicitação.</p>
            }
          </section>
      }
    </ko-detail-drawer>

    @if (returning(); as item) {
      <ko-dialog
        [visible]="true"
        (visibleChange)="!$event && cancelReturn()"
        header="Devolver solicitação"
        [description]="'A justificativa fica registrada no histórico de ' + item.id + '.'"
        size="sm"
      >
        <label class="dialog-label" for="return-reason">Justificativa da devolução</label>
        <textarea
          id="return-reason"
          class="return-textarea"
          rows="5"
          [formControl]="returnControl"
          placeholder="Descreva o que precisa ser complementado ou corrigido"
        ></textarea>
        @if (returnControl.touched && returnControl.invalid) {
          <small class="field-error">Informe uma justificativa com pelo menos 8 caracteres.</small>
        }
        <ng-template koDialogActions>
          <ko-button label="Confirmar devolução" severity="danger" (clicked)="submitReturn()" />
        </ng-template>
      </ko-dialog>
    }
  `,
  styles: `
    :host {
      display: block;
    }

    .active-filters {
      margin: -2px 0 12px;
    }

    .filter-menu--advanced {
      width: 310px;
      max-height: min(520px, calc(100vh - 8rem));
      overflow: auto;
    }

    .filter-menu-section + .filter-menu-section {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid var(--hairline);
    }

    /* Listagem: painel documental denso, com divisores quietos e larguras
       pensadas para leitura em varredura. */
    .requests-panel {
      overflow: auto;
      background: var(--color-surface-canvas);
    }

    .requests-table {
      min-width: 46rem;
      font-size: 13px;
    }

    .requests-table thead th {
      padding: 10px 14px 9px;
      border-bottom: 1px solid color-mix(in srgb, var(--hairline-strong) 72%, transparent);
      background: color-mix(in srgb, var(--color-surface-muted) 38%, var(--color-surface-canvas));
      color: var(--color-text-secondary);
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.012em;
    }

    .requests-table tbody td {
      padding: 10px 14px;
      border-bottom: 1px solid color-mix(in srgb, var(--hairline) 62%, transparent);
      vertical-align: middle;
      transition: background-color var(--motion-duration-fast) var(--motion-ease-standard);
    }

    .requests-table th:first-child,
    .requests-table td:first-child {
      padding-left: 14px;
    }

    .request-column {
      width: 43%;
    }

    .stage-column {
      width: 31%;
    }

    .opening-column {
      width: 7.5rem;
    }

    .actions-column {
      width: 3rem;
    }

    .request-row {
      cursor: pointer;
    }

    .request-row:hover td {
      background: color-mix(in srgb, var(--color-surface-interactive) 55%, transparent);
    }

    .request-row:focus-visible {
      outline: 2px solid var(--color-focus-ring);
      outline-offset: -2px;
    }

    .request-row:focus-visible td {
      background: var(--accent-soft);
    }

    .request-identity {
      display: flex;
      min-width: 0;
      align-items: center;
      gap: 10px;
    }

    .request-icon {
      position: relative;
      display: inline-flex;
      width: 32px;
      height: 32px;
      align-items: center;
      justify-content: center;
      flex: 0 0 auto;
      overflow: hidden;
      border-radius: 8px;
      background: linear-gradient(145deg, color-mix(in srgb, var(--color-brand-primary) 7%, var(--color-surface-canvas)), color-mix(in srgb, var(--color-brand-primary) 4%, var(--color-surface-canvas)));
      color: var(--color-brand-primary-strong);
    }

    .request-icon::after {
      position: absolute;
      top: 4px;
      right: 4px;
      width: 6px;
      height: 6px;
      border-radius: 0 2px 0 1px;
      background: color-mix(in srgb, var(--color-brand-primary) 17%, transparent);
      clip-path: polygon(0 0, 100% 100%, 0 100%);
      content: '';
    }

    .request-icon svg {
      position: relative;
      z-index: 1;
      display: block;
    }

    .request-copy {
      display: grid;
      min-width: 0;
      gap: 2px;
      line-height: 1.28;
    }

    .request-titleline {
      display: flex;
      min-width: 0;
      align-items: baseline;
      gap: 8px;
    }

    .request-titleline strong {
      min-width: 0;
      overflow: hidden;
      color: var(--color-text-primary);
      flex: 0 1 auto;
      font-family: var(--font-family-display);
      font-size: 13.5px;
      font-weight: 600;
      letter-spacing: -0.004em;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .request-person {
      min-width: 0;
      overflow: hidden;
      color: color-mix(in srgb, var(--color-text-primary) 78%, var(--color-text-secondary));
      flex: 0 1 auto;
      font-size: 13px;
      font-weight: 650;
      letter-spacing: -0.003em;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .request-person::before {
      content: '·';
      margin-right: 8px;
      color: var(--color-text-tertiary);
      font-weight: 500;
    }

    .request-copy small {
      overflow: hidden;
      color: var(--color-text-tertiary);
      font-size: 11.5px;
      font-variant-numeric: tabular-nums slashed-zero;
      line-height: 1.3;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .stage-copy {
      display: grid;
      min-width: 0;
      gap: 2px;
      line-height: 1.28;
    }

    .stage-title {
      display: flex;
      min-width: 0;
      align-items: center;
      gap: 8px;
      color: var(--color-text-primary);
      font-size: 13px;
      font-weight: 600;
    }

    .stage-title > span:last-child {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .stage-copy small {
      overflow: hidden;
      padding-left: 15px;
      color: color-mix(in srgb, var(--color-text-secondary) 84%, var(--color-text-tertiary));
      font-size: 11.5px;
      line-height: 1.3;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .stage-copy small.stage-copy__action {
      color: var(--color-brand-primary-strong);
      font-weight: 650;
    }

    .stage-dot {
      display: inline-block;
      width: 7px;
      height: 7px;
      flex: 0 0 auto;
      border-radius: 50%;
    }

    .stage-dot--neutral {
      background: color-mix(in srgb, var(--color-text-tertiary) 78%, transparent);
    }

    .stage-dot--attention {
      background: var(--color-brand-primary);
    }

    .stage-dot--success {
      background: var(--color-status-success);
    }

    .stage-dot--danger {
      background: var(--color-status-danger);
    }

    .opening-cell {
      color: var(--color-text-secondary);
      font-size: 12.5px;
      font-variant-numeric: tabular-nums slashed-zero;
      white-space: nowrap;
    }

    .actions-cell {
      padding-right: 9px;
      text-align: right;
    }

    .open-request {
      display: inline-flex;
      width: 30px;
      height: 30px;
      align-items: center;
      justify-content: center;
      padding: 0;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--color-text-tertiary);
      cursor: pointer;
      transition: background-color var(--motion-duration-fast) var(--motion-ease-standard), color var(--motion-duration-fast) var(--motion-ease-standard), transform var(--motion-duration-fast) var(--motion-ease-standard);
    }

    .request-row:hover .open-request,
    .open-request:hover {
      background: color-mix(in srgb, var(--color-surface-interactive) 76%, transparent);
      color: var(--color-text-primary);
    }

    .request-row:hover .open-request svg {
      transform: translateX(1px);
    }

    .open-request svg {
      transition: transform var(--motion-duration-fast) var(--motion-ease-standard);
    }

    .open-request:focus-visible {
      outline: 2px solid var(--color-focus-ring);
      outline-offset: 2px;
    }

    .empty-cell {
      padding: 0;
    }

    .requests-panel--empty thead {
      display: none;
    }

    .requests-panel--empty tbody td {
      border-bottom: 0;
    }

    /* Detalhe: resumo operacional sem caixa aninhada; ações aparecem junto
       ao estado e as seções seguem ritmo editorial. */
    .request-overview {
      margin: 0 20px;
      padding: 0 0 15px;
      border-bottom: 1px solid var(--hairline);
    }

    .request-overview__status {
      display: flex;
      min-width: 0;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }

    .request-state {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      color: var(--color-text-primary);
      font-size: 13px;
      font-weight: 700;
    }

    .request-stage {
      color: var(--color-text-secondary);
      font-size: 13px;
      font-weight: 600;
    }

    .request-stage::before {
      content: '·';
      margin-right: 10px;
      color: var(--color-text-tertiary);
    }

    .request-overview p {
      margin: 6px 0 0 15px;
      max-width: 58ch;
      color: var(--color-text-secondary);
      font-size: 13px;
      line-height: 1.48;
    }

    .drawer-decision {
      display: flex;
      align-items: center;
      margin: 0 20px;
      padding: 13px 0 2px;
      gap: 8px;
      flex-wrap: wrap;
    }

    .permission-note {
      display: flex;
      margin: 12px 20px 0;
      align-items: flex-start;
      gap: 8px;
      color: var(--color-text-secondary);
      font-size: 12.5px;
      line-height: 1.45;
    }

    .permission-note svg {
      margin-top: 1px;
      color: var(--color-text-tertiary);
      flex: 0 0 auto;
    }

    .drawer-section {
      margin: 0 20px;
      padding: 17px 0;
    }

    .drawer-text {
      margin: 0;
      color: var(--color-text-primary);
      font-size: 13.5px;
      line-height: 1.55;
    }

    .return-note {
      display: flex;
      margin-top: 12px;
      padding: 10px 12px;
      align-items: flex-start;
      border-radius: 9px;
      background: color-mix(in srgb, var(--color-status-danger) 5%, var(--color-surface-canvas));
      color: var(--color-text-primary);
      font-size: 12.5px;
      gap: 8px;
      line-height: 1.45;
    }

    .return-note p {
      margin: 0;
    }

    .return-note strong {
      display: block;
      margin-bottom: 2px;
      font-size: 12.5px;
    }

    .return-note__icon {
      margin-top: 1px;
      color: var(--color-status-danger);
      flex: 0 0 auto;
    }

    .drawer-list {
      margin: 0;
    }

    .drawer-list dt {
      color: var(--color-text-tertiary);
      font-size: 11.5px;
    }

    .drawer-list dd {
      font-size: 13px;
      font-weight: 600;
    }

    .timeline {
      margin-top: 2px;
    }

    .timeline-item {
      gap: 10px;
    }

    .timeline-marker {
      width: 7px;
      height: 7px;
      margin-top: 5px;
      border: 0;
      box-shadow: none;
    }

    .timeline-content {
      padding-bottom: 12px;
    }

    .timeline-heading {
      align-items: baseline;
      font-size: 13px;
    }

    .timeline-heading time {
      font-size: 11.5px;
      font-variant-numeric: tabular-nums slashed-zero;
    }

    .timeline-detail {
      margin-top: 2px;
      font-size: 12px;
      line-height: 1.42;
    }

    .document-list {
      margin-top: -2px;
    }

    .document-line {
      display: flex;
      min-width: 0;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid var(--hairline);
      gap: 9px;
      font-size: 13px;
    }

    .document-line:last-child {
      border-bottom: 0;
    }

    .document-line > span {
      min-width: 0;
      overflow: hidden;
      flex: 1;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .document-line strong {
      margin-right: 2px;
      font-weight: 650;
    }

    .document-line small {
      color: var(--color-text-tertiary);
      flex: 0 0 auto;
      font-size: 11.5px;
      font-variant-numeric: tabular-nums slashed-zero;
    }

    .muted-copy {
      margin: 0;
      color: var(--color-text-tertiary);
      font-size: 12.5px;
    }

    .dialog-label {
      display: block;
      margin-bottom: 8px;
      color: var(--color-text-secondary);
      font-size: 12.5px;
      font-weight: 700;
    }

    .return-textarea {
      width: 100%;
      min-height: 132px;
      padding: 10px 11px;
      border: 1px solid var(--color-border-strong);
      border-radius: 8px;
      background: var(--color-surface-field);
      color: var(--color-text-primary);
      font: inherit;
      font-size: 13px;
      line-height: 1.45;
      resize: vertical;
    }

    .return-textarea:focus {
      border-color: var(--color-brand-primary);
      box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-focus-ring) 12%, transparent);
      outline: none;
    }

    .field-error {
      margin: 6px 0 0;
      color: var(--color-status-danger);
      font-size: 12px;
    }

    @media (max-width: 1100px) {
      .data-toolbar--inbox {
        flex-wrap: wrap;
      }

      .data-toolbar--inbox .toolbar-search {
        flex: 1 1 220px;
      }

      .data-toolbar--inbox .toolbar-end {
        border-left: 0;
      }
    }

    @media (max-width: 760px) {
      .requests-shell .data-toolbar--inbox {
        padding: 8px 10px;
      }

      .data-toolbar--inbox .toolbar-search {
        width: 100%;
        flex: 1 1 100%;
      }

      .data-toolbar--inbox .toolbar-filters {
        flex: 1 1 auto;
        overflow-x: auto;
        padding-left: 2px;
        border-left: 0;
      }

      .data-toolbar--inbox .toolbar-end {
        width: 100%;
        justify-content: space-between;
        margin-top: 2px;
        padding: 4px 2px 0;
        border-top: 1px solid var(--hairline);
      }

      .requests-table {
        min-width: 0;
        table-layout: fixed;
      }

      .request-column {
        width: auto;
      }

      .stage-column {
        width: 38%;
      }

      .opening-column {
        width: 5.5rem;
      }

      .actions-column {
        width: 2.5rem;
      }

      .requests-table thead th,
      .requests-table tbody td {
        padding-right: 8px;
        padding-left: 8px;
      }

      .request-icon,
      .opening-column,
      .opening-cell {
        display: none;
      }

      .request-titleline {
        display: grid;
        gap: 1px;
      }

      .request-person::before {
        content: none;
      }

      .request-person {
        font-size: 12.5px;
        font-weight: 600;
      }

      .stage-copy small {
        padding-left: 0;
      }

      .stage-dot {
        display: none;
      }

      .request-overview,
      .drawer-decision,
      .permission-note,
      .drawer-section {
        margin-right: 16px;
        margin-left: 16px;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SolicitacoesPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  protected readonly solicitacoes = inject(SolicitacoesRepository);
  protected readonly base = inject(GestaoBaseRepository);
  protected readonly context = inject(AppContextService);
  private readonly documentos = inject(DocumentosRepository);
  private readonly pessoas = inject(PessoasRepository);

  protected readonly view = signal<ViewFilter>('andamento');
  protected readonly term = signal('');
  protected readonly pessoaFilter = signal<string[]>([]);
  protected readonly tipoFilter = signal<string[]>([]);
  protected readonly statusFilter = signal<string[]>([]);
  protected readonly etapaFilter = signal<string[]>([]);
  protected readonly responsavelFilter = signal<string[]>([]);
  protected readonly periodo = signal<PeriodFilter>('todos');
  protected readonly ordem = signal<SortOrder>('recentes');
  protected readonly pagina = signal(0);
  protected readonly pageSize = 25;
  protected readonly selectedId = signal<string | null>(null);
  protected readonly returning = signal<RequestItem | null>(null);
  protected readonly returnControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(8)]
  });


  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const view = params.get('view');
      if (view === 'andamento' || view === 'minha-acao' || view === 'terceiros' || view === 'aprovadas' || view === 'devolvidas' || view === 'todas') {
        this.view.set(view);
      } else {
        this.view.set('andamento');
      }

      const status = arrayQueryParam(params.get('status')).filter((item): item is 'pendente' | 'aprovada' | 'devolvida' => item === 'pendente' || item === 'aprovada' || item === 'devolvida');
      this.statusFilter.set(status);
      if (!params.get('view') && status.length === 1) {
        const single = status[0];
        this.view.set(single === 'devolvida' ? 'devolvidas' : single === 'aprovada' ? 'aprovadas' : 'andamento');
      }

      this.term.set(params.get('q') ?? '');
      this.pessoaFilter.set(arrayQueryParam(params.get('pessoa')));
      this.tipoFilter.set(arrayQueryParam(params.get('tipo')));
      this.etapaFilter.set(arrayQueryParam(params.get('etapa')));
      this.responsavelFilter.set(arrayQueryParam(params.get('responsavel')));

      const periodo = params.get('periodo');
      this.periodo.set(periodo === '7d' || periodo === '30d' || periodo === '90d' ? periodo : 'todos');
      const ordem = params.get('ordem');
      this.ordem.set(ordem === 'antigas' || ordem === 'pessoa' || ordem === 'tipo' ? ordem : 'recentes');
      this.pagina.set(pageQueryParam(params.get('pagina')));
    });

    syncQueryState(this.route, this.router, () => ({
      view: this.view() === 'andamento' ? null : this.view(),
      q: this.term().trim() || null,
      pessoa: arrayQueryValue(this.pessoaFilter()),
      tipo: arrayQueryValue(this.tipoFilter()),
      status: arrayQueryValue(this.statusFilter()),
      etapa: arrayQueryValue(this.etapaFilter()),
      responsavel: arrayQueryValue(this.responsavelFilter()),
      periodo: this.periodo() === 'todos' ? null : this.periodo(),
      ordem: this.ordem() === 'recentes' ? null : this.ordem(),
      pagina: pageQueryValue(this.pagina())
    }));
  }

  protected readonly inputValue = inputValue;

  protected readonly viewOptions: ViewOption[] = [
    { value: 'andamento', label: 'Em andamento', group: 'fluxo' },
    { value: 'minha-acao', label: 'Requerem minha ação', group: 'fluxo', attention: true },
    { value: 'terceiros', label: 'Aguardando terceiros', group: 'fluxo' },
    { value: 'aprovadas', label: 'Aprovadas', group: 'estado' },
    { value: 'devolvidas', label: 'Devolvidas', group: 'estado' },
    { value: 'todas', label: 'Todas', group: 'estado' }
  ];

  protected readonly statusOptions = [
    { value: 'pendente', label: 'Em andamento' },
    { value: 'aprovada', label: 'Aprovada' },
    { value: 'devolvida', label: 'Devolvida' }
  ];

  protected readonly etapaOptions = [
    { value: 'triagem-origem', label: 'Análise na Igreja de origem' },
    { value: 'analise-setorial', label: 'Parecer da Sede Setorial' },
    { value: 'analise-ministerio', label: 'Registro da Sede do Ministério' },
    { value: 'aceite-destino', label: 'Confirmação da Igreja de destino' },
    { value: 'concluida', label: 'Sem etapa pendente' }
  ];

  protected readonly periodoOptions: { value: PeriodFilter; label: string }[] = [
    { value: 'todos', label: 'Todo o período' },
    { value: '7d', label: 'Últimos 7 dias' },
    { value: '30d', label: 'Últimos 30 dias' },
    { value: '90d', label: 'Últimos 90 dias' }
  ];

  protected readonly ordemOptions: { value: SortOrder; label: string }[] = [
    { value: 'recentes', label: 'Mais recentes' },
    { value: 'antigas', label: 'Mais antigas' },
    { value: 'pessoa', label: 'Pessoa (A–Z)' },
    { value: 'tipo', label: 'Tipo (A–Z)' }
  ];

  protected readonly selectedRequest = computed(() => {
    const id = this.selectedId();
    return id ? this.solicitacoes.requests().find((item) => item.id === id) ?? null : null;
  });

  protected readonly drawerTitle = computed(() => this.selectedRequest()?.tipo ?? 'Solicitação');

  protected readonly drawerSubtitle = computed(() => {
    const item = this.selectedRequest();
    return item ? `${item.pessoa} · ${item.id}` : '';
  });

  protected readonly drawerIconInput = computed(() => {
    const item = this.selectedRequest();
    return item ? this.requestIcon(item) : LucideFileText;
  });

  protected readonly drawerIsTransfer = computed(() => {
    const item = this.selectedRequest();
    return item ? this.isTransfer(item) : false;
  });

  protected readonly viewCounts = computed<Record<ViewFilter, number>>(() => {
    const counts: Record<ViewFilter, number> = {
      andamento: 0,
      'minha-acao': 0,
      terceiros: 0,
      aprovadas: 0,
      devolvidas: 0,
      todas: 0
    };

    for (const item of this.solicitacoes.requests()) {
      for (const option of this.viewOptions) {
        if (this.inView(item, option.value)) {
          counts[option.value] += 1;
        }
      }
    }
    return counts;
  });

  protected readonly headerSummary = computed(() => {
    const andamento = this.viewCounts().andamento;
    if (andamento === 0) {
      return 'Nenhuma solicitação em andamento.';
    }
    const minhas = this.viewCounts()['minha-acao'];
    const acao = minhas === 0
      ? 'nenhuma requer sua ação'
      : minhas === andamento
        ? 'todas requerem sua ação'
        : minhas === 1
          ? '1 requer sua ação'
          : `${minhas} requerem sua ação`;
    return `${andamento} em andamento · ${acao}.`;
  });

  protected readonly viewTabOptions = computed(() =>
    this.viewOptions.map((option) => ({ ...option, count: this.viewCounts()[option.value] }))
  );

  protected readonly filtered = computed(() => {
    const search = normalize(this.term());
    const pessoasSelecionadas = this.pessoaFilter();
    const tipos = this.tipoFilter();
    const status = this.statusFilter();
    const etapas = this.etapaFilter();
    const responsaveis = this.responsavelFilter();

    const rows = this.solicitacoes.requests()
      .filter((item) => this.inView(item, this.view()))
      .filter((item) => search.length === 0 || this.searchableText(item).includes(search))
      .filter((item) => pessoasSelecionadas.length === 0 || pessoasSelecionadas.includes(item.pessoaId))
      .filter((item) => tipos.length === 0 || tipos.includes(item.tipo))
      .filter((item) => status.length === 0 || status.includes(item.status))
      .filter((item) => etapas.length === 0 || etapas.includes(item.etapa))
      .filter((item) => responsaveis.length === 0 || responsaveis.includes(this.solicitacoes.custodyOfRequest(item).unidadeId))
      .filter((item) => this.withinPeriod(item));

    return rows.sort((a, b) => this.compareRequests(a, b));
  });


  protected readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));

  protected readonly paginaAtual = computed(() => Math.min(this.pagina(), this.totalPages() - 1));

  protected readonly pagedRequests = computed(() => {
    const start = this.paginaAtual() * this.pageSize;
    return this.filtered().slice(start, start + this.pageSize);
  });

  protected readonly pessoaOptions = computed<ResponsibleOption[]>(() => {
    const options = new Map<string, string>();
    for (const item of this.solicitacoes.requests()) {
      options.set(item.pessoaId, item.pessoa);
    }
    return [...options.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  });

  protected readonly tiposDisponiveis = computed(() =>
    [...new Set(this.solicitacoes.requests().map((item) => item.tipo))]
      .sort((a, b) => a.localeCompare(b, 'pt-BR'))
  );

  protected readonly responsavelOptions = computed<ResponsibleOption[]>(() => {
    const options = new Map<string, string>();
    for (const item of this.solicitacoes.requests()) {
      const custody = this.solicitacoes.custodyOfRequest(item);
      options.set(custody.unidadeId, custody.rotulo);
    }
    return [...options.entries()]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
  });

  protected readonly activeChips = computed<FilterChip[]>(() => {
    const chips: FilterChip[] = [];
    for (const value of this.pessoaFilter()) {
      const label = this.pessoaOptions().find((option) => option.value === value)?.label ?? value;
      chips.push({ kind: 'pessoa', value, label: `Pessoa: ${label}` });
    }
    for (const value of this.tipoFilter()) {
      chips.push({ kind: 'tipo', value, label: `Tipo: ${value}` });
    }
    for (const value of this.statusFilter()) {
      chips.push({ kind: 'status', value, label: `Situação: ${this.statusLabel(value)}` });
    }
    for (const value of this.etapaFilter()) {
      chips.push({ kind: 'etapa', value, label: `Etapa: ${this.etapaFilterLabel(value)}` });
    }
    for (const value of this.responsavelFilter()) {
      const label = this.responsavelOptions().find((option) => option.value === value)?.label ?? value;
      chips.push({ kind: 'responsavel', value, label: `Responsável: ${label}` });
    }
    if (this.periodo() !== 'todos') {
      const label = this.periodoOptions.find((option) => option.value === this.periodo())?.label ?? this.periodo();
      chips.push({ kind: 'periodo', value: this.periodo(), label: `Período: ${label}` });
    }
    return chips;
  });

  protected readonly hasActiveFilters = computed(() =>
    this.term().trim().length > 0 || this.activeChips().length > 0
  );

  protected readonly advancedFilterCount = computed(() =>
    this.statusFilter().length + this.etapaFilter().length + (this.periodo() === 'todos' ? 0 : 1)
  );

  protected readonly resultadoTexto = computed(() => {
    const total = this.solicitacoes.requests().length;
    const filtrado = this.filtered().length;
    return `${filtrado} de ${total}`;
  });


  protected setView(view: string): void {
    if (!this.viewOptions.some((option) => option.value === view)) return;
    this.view.set(view as ViewFilter);
    this.pagina.set(0);
  }

  protected updateTerm(value: string): void {
    this.term.set(value);
    this.pagina.set(0);
  }

  protected setPeriodo(periodo: PeriodFilter): void {
    this.periodo.set(periodo);
    this.pagina.set(0);
  }

  protected setOrdem(ordem: SortOrder): void {
    this.ordem.set(ordem);
    this.pagina.set(0);
  }

  protected openRequest(item: RequestItem): void {
    this.selectedId.set(item.id);
  }

  protected closeRequest(): void {
    this.selectedId.set(null);
  }

  protected rowKeydown(event: KeyboardEvent, item: RequestItem): void {
    if (event.target !== event.currentTarget) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openRequest(item);
    }
  }

  protected approve(item: RequestItem): void {
    this.solicitacoes.approveRequest(item.id);
  }

  protected canDecide(item: RequestItem): boolean {
    return item.status === 'pendente' && this.solicitacoes.canActOnRequest(item);
  }

  protected showRowAction(item: RequestItem): boolean {
    return this.canDecide(item);
  }

  protected openReturn(item: RequestItem): void {
    this.returning.set(item);
    this.returnControl.reset('');
  }

  protected cancelReturn(): void {
    this.returning.set(null);
    this.returnControl.reset('');
  }

  protected submitReturn(): void {
    const item = this.returning();
    if (!item) {
      return;
    }
    this.returnControl.markAsTouched();
    if (this.returnControl.invalid) {
      return;
    }
    this.solicitacoes.returnRequest(item.id, this.returnControl.value.trim());
    this.cancelReturn();
    this.closeRequest();
  }

  protected etapaCliente(item: RequestItem): string {
    if (item.status === 'devolvida') {
      return 'Devolvida para complementação';
    }
    if (item.etapa === 'concluida') {
      return item.status === 'aprovada' ? 'Solicitação aprovada' : 'Etapa concluída';
    }
    switch (item.etapa) {
      case 'triagem-origem':
        return 'Em análise na Igreja de origem';
      case 'analise-setorial':
        return 'Aguardando parecer da Sede Setorial';
      case 'analise-ministerio':
        return 'Aguardando registro da Sede do Ministério';
      case 'aceite-destino':
        return 'Aguardando confirmação da Igreja de destino';
    }
  }

  protected responsavelTexto(item: RequestItem): string {
    if (item.status === 'devolvida') {
      return 'Complementação na Igreja de origem';
    }
    if (item.status === 'aprovada') {
      return 'Sem etapa pendente';
    }
    if (this.canDecide(item)) {
      return 'Requer sua ação';
    }
    return `Responsável: ${this.custodyLabel(item)}`;
  }

  protected statusNarrativa(item: RequestItem): string {
    if (item.status === 'devolvida') {
      return 'Devolvida';
    }
    if (item.status === 'aprovada') {
      return 'Aprovada';
    }
    return 'Em andamento';
  }

  protected proximaAcaoTexto(item: RequestItem): string {
    if (item.status === 'devolvida') {
      return 'A Igreja de origem precisa complementar as informações antes de uma nova análise.';
    }
    if (item.status === 'aprovada') {
      return 'A solicitação não possui etapa pendente. Documentos vinculados aparecem abaixo quando emitidos.';
    }
    if (this.canDecide(item)) {
      return 'Esta etapa está sob sua responsabilidade.';
    }
    return `A próxima ação cabe à ${this.custodyLabel(item)}.`;
  }

  protected custodyLabel(item: RequestItem): string {
    return this.solicitacoes.custodyOfRequest(item).rotulo;
  }

  protected showCustodyDetail(item: RequestItem): boolean {
    if (item.status === 'aprovada') return false;
    return this.custodyLabel(item) !== this.base.unitName(item.unidadeId);
  }

  protected approveLabel(item: RequestItem): string {
    if (this.isIndication(item)) {
      if (item.etapa === 'triagem-origem') return 'Conferir origem';
      if (item.etapa === 'analise-setorial') return 'Registrar parecer';
      if (item.etapa === 'analise-ministerio') return 'Concluir registro';
    }
    if (this.isTransfer(item) && item.destinoId) {
      return item.etapa === 'triagem-origem' ? 'Aprovar origem' : 'Aceitar destino';
    }
    return 'Aprovar';
  }

  protected isTransfer(item: RequestItem): boolean {
    return item.tipo.includes('transferência') || item.tipo.includes('mudança');
  }

  protected requestIcon(item: RequestItem): LucideIconInput {
    if (this.isTransfer(item)) {
      return LucideArrowRightLeft;
    }
    if (item.tipo === 'Indicação ao ministério') {
      return LucideAward;
    }
    if (item.tipo === 'Ata de batismo') {
      return LucideScrollText;
    }
    if (item.tipo === 'Declaração de vínculo') {
      return LucideFileCheck;
    }
    return LucideFileText;
  }

  protected stageDotClass(item: RequestItem): string {
    if (item.status === 'devolvida') {
      return 'stage-dot stage-dot--danger';
    }
    if (item.status === 'aprovada') {
      return 'stage-dot stage-dot--success';
    }
    if (this.canDecide(item)) {
      return 'stage-dot stage-dot--attention';
    }
    return 'stage-dot stage-dot--neutral';
  }

  protected openingDate(item: RequestItem): string {
    const [year, month, day] = item.abertura.split('-');
    return `${day}/${month}/${year}`;
  }

  protected requestMeta(item: RequestItem): string {
    const units = this.unitSummary(item);
    return units ? `${item.id} · ${units}` : item.id;
  }

  protected unitSummary(item: RequestItem): string {
    const origem = this.base.unitName(item.unidadeId);
    if (item.destinoId) {
      return `${origem} → ${this.base.unitName(item.destinoId)}`;
    }
    return this.context.levelId() === 'igreja' && item.unidadeId === this.context.unitId() ? '' : origem;
  }

  protected personOf(item: RequestItem) {
    return this.pessoas.personById(item.pessoaId);
  }


  protected vinculoLabel(vinculo: string): string {
    const labels: Record<string, string> = {
      membro: 'Membro',
      congregado: 'Congregado',
      visitante: 'Visitante',
      'candidato-batismo': 'Candidato ao batismo'
    };
    return labels[vinculo] ?? vinculo;
  }

  protected situacaoPessoaLabel(situacao: string): string {
    const labels: Record<string, string> = {
      ativo: 'Ativo',
      afastado: 'Afastado',
      'em-revisao': 'Em revisão',
      transferido: 'Transferido',
      falecido: 'Falecido',
      excluido: 'Excluído'
    };
    return labels[situacao] ?? situacao;
  }

  protected documentsOf(item: RequestItem): DocumentItem[] {
    return this.documentos.documents().filter((documento) =>
      documento.solicitacaoId === item.id ||
      (!documento.solicitacaoId && documento.referenciaId === item.pessoaId && documento.tipo === item.tipo)
    );
  }

  protected documentStatusLabel(documento: DocumentItem): string {
    const labels: Record<DocumentItem['status'], string> = {
      modelo: 'Modelo',
      pendente: 'Pendente de emissão',
      emitido: 'Emitido',
      revogado: 'Revogado'
    };
    return labels[documento.status];
  }

  protected timeline(item: RequestItem): TimelineEvent[] {
    const events: TimelineEvent[] = [
      {
        title: 'Solicitação aberta',
        date: item.abertura,
        unit: this.base.unitName(item.unidadeId),
        tone: 'neutral'
      }
    ];

    if (item.devolvidaEm) {
      events.push({
        title: 'Solicitação devolvida',
        date: item.devolvidaEm,
        actor: item.devolvidaPor,
        unit: item.devolvidaUnidadeId ? this.base.unitName(item.devolvidaUnidadeId) : undefined,
        detail: item.devolucao,
        tone: 'danger'
      });
    }

    if (item.origemAprovadaEm) {
      events.push({
        title: this.isIndication(item) ? 'Conferência da origem concluída' : 'Origem aprovou a solicitação',
        date: item.origemAprovadaEm,
        actor: item.origemAprovadaPor,
        unit: item.origemAprovadaUnidadeId ? this.base.unitName(item.origemAprovadaUnidadeId) : undefined,
        tone: 'success'
      });
    }

    if (item.setorParecerEm) {
      events.push({
        title: 'Parecer setorial registrado',
        date: item.setorParecerEm,
        actor: item.setorParecerPor,
        unit: item.setorParecerUnidadeId ? this.base.unitName(item.setorParecerUnidadeId) : undefined,
        tone: 'success'
      });
    }

    if (item.ministerioAprovadoEm) {
      events.push({
        title: 'Registro ministerial concluído',
        date: item.ministerioAprovadoEm,
        actor: item.ministerioAprovadoPor,
        unit: item.ministerioAprovadoUnidadeId ? this.base.unitName(item.ministerioAprovadoUnidadeId) : undefined,
        tone: 'success'
      });
    }

    if (item.aceiteEm) {
      events.push({
        title: 'Destino confirmou o recebimento',
        date: item.aceiteEm,
        actor: item.aceitePor,
        unit: item.aceiteUnidadeId ? this.base.unitName(item.aceiteUnidadeId) : undefined,
        tone: 'success'
      });
    }

    return events
      .map((event, index) => ({ event, index }))
      .sort((a, b) => (b.event.date ?? '').localeCompare(a.event.date ?? '') || b.index - a.index)
      .map(({ event }) => event);
  }

  protected timelineContext(event: TimelineEvent): string | null {
    if (event.actor && event.unit) {
      return event.actor.includes(event.unit) ? event.actor : `${event.actor} · ${event.unit}`;
    }
    return event.actor ?? event.unit ?? null;
  }

  protected ordemLabel(): string {
    return this.ordemOptions.find((option) => option.value === this.ordem())?.label ?? 'Mais recentes';
  }

  protected toggleList(filter: WritableSignal<string[]>, value: string): void {
    filter.update((current) => current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value]
    );
    this.pagina.set(0);
  }

  protected removeChip(chip: FilterChip): void {
    this.pagina.set(0);
    switch (chip.kind) {
      case 'pessoa':
        this.pessoaFilter.update((items) => items.filter((item) => item !== chip.value));
        break;
      case 'tipo':
        this.tipoFilter.update((items) => items.filter((item) => item !== chip.value));
        break;
      case 'status':
        this.statusFilter.update((items) => items.filter((item) => item !== chip.value));
        break;
      case 'etapa':
        this.etapaFilter.update((items) => items.filter((item) => item !== chip.value));
        break;
      case 'responsavel':
        this.responsavelFilter.update((items) => items.filter((item) => item !== chip.value));
        break;
      case 'periodo':
        this.periodo.set('todos');
        break;
    }
  }

  protected clearFilters(): void {
    this.pagina.set(0);
    this.term.set('');
    this.pessoaFilter.set([]);
    this.tipoFilter.set([]);
    this.statusFilter.set([]);
    this.etapaFilter.set([]);
    this.responsavelFilter.set([]);
    this.periodo.set('todos');
  }

  protected emptyTitle(): string {
    if (this.hasActiveFilters()) {
      return 'Nenhum resultado para os filtros aplicados';
    }
    switch (this.view()) {
      case 'minha-acao':
        return 'Nenhuma solicitação requer sua ação agora';
      case 'andamento':
        return 'Nenhuma solicitação em andamento';
      case 'terceiros':
        return 'Nenhuma solicitação aguardando terceiros';
      case 'aprovadas':
        return 'Nenhuma solicitação aprovada';
      case 'devolvidas':
        return 'Nenhuma solicitação devolvida';
      case 'todas':
        return 'Nenhuma solicitação encontrada';
    }
  }

  protected emptyDescription(): string {
    if (this.hasActiveFilters()) {
      return 'Ajuste a busca ou remova filtros para ampliar o resultado.';
    }
    if (this.view() === 'minha-acao') {
      return 'Quando uma etapa estiver sob sua responsabilidade, ela aparecerá nesta visão.';
    }
    if (this.view() === 'terceiros') {
      return 'Solicitações pendentes com outras unidades aparecerão aqui.';
    }
    return 'Novas solicitações aparecerão nesta visão.';
  }

  private inView(item: RequestItem, view: ViewFilter): boolean {
    switch (view) {
      case 'andamento':
        return item.status === 'pendente';
      case 'minha-acao':
        return item.status === 'pendente' && this.solicitacoes.canActOnRequest(item);
      case 'terceiros':
        return item.status === 'pendente' && !this.solicitacoes.canActOnRequest(item);
      case 'aprovadas':
        return item.status === 'aprovada';
      case 'devolvidas':
        return item.status === 'devolvida';
      case 'todas':
        return true;
    }
  }

  private withinPeriod(item: RequestItem): boolean {
    if (this.periodo() === 'todos') {
      return true;
    }
    const days = Number.parseInt(this.periodo(), 10);
    const opening = Date.parse(`${item.abertura}T00:00:00Z`);
    const today = Date.parse(`${MOCK_TODAY}T00:00:00Z`);
    const elapsed = Math.floor((today - opening) / 86_400_000);
    return elapsed >= 0 && elapsed <= days;
  }

  private compareRequests(a: RequestItem, b: RequestItem): number {
    switch (this.ordem()) {
      case 'antigas':
        return a.abertura.localeCompare(b.abertura) || a.id.localeCompare(b.id);
      case 'pessoa':
        return a.pessoa.localeCompare(b.pessoa, 'pt-BR') || b.abertura.localeCompare(a.abertura);
      case 'tipo':
        return a.tipo.localeCompare(b.tipo, 'pt-BR') || b.abertura.localeCompare(a.abertura);
      case 'recentes':
        return b.abertura.localeCompare(a.abertura) || b.id.localeCompare(a.id);
    }
  }

  private searchableText(item: RequestItem): string {
    return normalize([
      item.id,
      item.tipo,
      item.pessoa,
      item.detalhe,
      this.base.unitName(item.unidadeId),
      item.destinoId ? this.base.unitName(item.destinoId) : '',
      this.custodyLabel(item)
    ].join(' '));
  }

  private statusLabel(status: string): string {
    return this.statusOptions.find((option) => option.value === status)?.label ?? status;
  }

  private etapaFilterLabel(etapa: string): string {
    return this.etapaOptions.find((option) => option.value === etapa)?.label ?? etapa;
  }

  private isIndication(item: RequestItem): boolean {
    return item.tipo === 'Indicação ao ministério';
  }
}

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}
