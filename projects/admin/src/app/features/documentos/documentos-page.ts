import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideArrowLeftRight,
  LucideAward,
  LucideDynamicIcon,
  LucideFileSymlink,
  LucideFileText,
  LucideFileUser,
  LucideMailCheck,
  LucideScrollText,
  type LucideIconInput
} from '@lucide/angular';
import { Popover } from 'primeng/popover';
import { Select } from 'primeng/select';
import { MOCK_TODAY, somarDias } from '../../core/clock';
import { AppContextService } from '../../core/context/app-context.service';
import { DocumentosRepository } from '../../core/data/documentos.repository';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { DocumentItem, NIVEL_EMISSOR_LABELS, RequestItem, TipoDocumental } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoDetailDrawerComponent } from '../../shared/components/ko-detail-drawer/ko-detail-drawer.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { KoErrorStateComponent } from '../../shared/components/ko-error-state/ko-error-state.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoPaginationComponent } from '../../shared/components/ko-pagination/ko-pagination.component';
import { KoStatusIndicatorComponent, KoStatusTone } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoViewTabsComponent } from '../../shared/components/ko-view-tabs/ko-view-tabs.component';
import { contagem } from '../../shared/plural';
import { arrayQueryParam, arrayQueryValue, pageQueryParam, pageQueryValue, syncQueryState } from '../../shared/query-state';

type DocumentView = 'todos' | 'pendente' | 'emitido';
type PeriodFilter = 'todos' | '30d' | '90d' | 'ano' | 'anteriores';
type SortOrder = 'recentes' | 'antigas' | 'tipo' | 'pessoa';
type FluxoDocumental = 'direto' | 'solicitacao' | 'origem-operacional';

const TYPE_ICONS: Record<string, LucideIconInput> = {
  'Certificado de batismo': LucideAward,
  'Carta de recomendação': LucideMailCheck,
  'Carta de transferência': LucideArrowLeftRight,
  'Carta de mudança': LucideFileSymlink,
  'Declaração de vínculo': LucideFileUser,
  'Ata de batismo': LucideScrollText
};

@Component({
  selector: 'app-documentos-page',
  imports: [DatePipe, FormsModule, RouterLink, LucideDynamicIcon, Popover, Select, KoButtonComponent, KoDetailDrawerComponent, KoDialogComponent, KoDialogActionsDirective, KoEmptyStateComponent, KoErrorStateComponent, KoPageHeaderComponent, KoPaginationComponent, KoStatusIndicatorComponent, KoViewTabsComponent],
  template: `
    <ko-page-header title="Documentos">
      <button type="button" class="quiet-action rules-action" (click)="rulesOpen.set(true)">
        <i class="pi pi-book" aria-hidden="true"></i>
        <span>Regras de emissão</span>
      </button>
      @if (canManage()) {
        <ko-button label="Novo documento" icon="pi pi-plus" size="small" (clicked)="startCreate()" />
      }
    </ko-page-header>

    <section class="document-catalog" aria-labelledby="document-catalog-title">
      <div class="catalog-head">
        <h2 id="document-catalog-title">Catálogo documental</h2>
        <p>Selecione um tipo para filtrar o arquivo.</p>
      </div>
      <div class="type-catalog">
        @for (item of typeSummaries(); track item.tipo.id) {
          <button type="button" class="type-card" [class.is-active]="typeFilter().includes(item.tipo.nome)" (click)="toggleSingleType(item.tipo.nome)" [attr.aria-pressed]="typeFilter().includes(item.tipo.nome)">
            <span class="type-card__icon"><svg [lucideIcon]="iconFor(item.tipo.nome)" [size]="18" [strokeWidth]="1.75" aria-hidden="true"></svg></span>
            <span class="type-card__copy">
              <strong>{{ item.tipo.nome }}</strong>
              <small class="type-card__flow">{{ fluxoResumo(fluxoDe(item.tipo)) }} · {{ emissorCurto(item.tipo) }}</small>
              <small class="type-card__stats" [class.has-pending]="item.pendentes > 0">{{ resumoTipo(item) }}</small>
            </span>
          </button>
        }
      </div>
    </section>

    <section class="archive-shell" aria-labelledby="archive-title">
      <div class="archive-topline">
        <h2 id="archive-title">Arquivo documental</h2>
        <ko-view-tabs class="archive-tabs" ariaLabel="Situação dos documentos" [flush]="true" [tabs]="viewTabOptions()" [value]="view()" (valueChange)="setView($event)" />
      </div>

      <div class="data-toolbar data-toolbar--inbox doc-toolbar" aria-label="Busca e filtros do arquivo documental">
        <label class="toolbar-search doc-search">
          <i class="pi pi-search" aria-hidden="true"></i>
          <input class="search-input" type="search" placeholder="Buscar documentos" [ngModel]="term()" (ngModelChange)="term.set($event); pagina.set(0)" aria-label="Buscar documentos" />
        </label>

        <div class="toolbar-filters">
          <button type="button" class="filter-trigger" [class.filter-trigger--active]="typeFilter().length > 0" (click)="typeMenu.toggle($event)" aria-haspopup="true">
            Tipo
            @if (typeFilter().length) { <span class="filter-trigger__count">{{ typeFilter().length }}</span> }
            <i class="pi pi-chevron-down" aria-hidden="true"></i>
          </button>
          @if (unitOptions().length > 1) {
            <button type="button" class="filter-trigger" [class.filter-trigger--active]="unitFilter().length > 0" (click)="unitMenu.toggle($event)" aria-haspopup="true">
              Igreja
              @if (unitFilter().length) { <span class="filter-trigger__count">{{ unitFilter().length }}</span> }
              <i class="pi pi-chevron-down" aria-hidden="true"></i>
            </button>
          }
          <button type="button" class="filter-trigger" [class.filter-trigger--active]="periodoFilter() !== 'todos'" (click)="periodMenu.toggle($event)" aria-haspopup="true">
            Período
            <i class="pi pi-chevron-down" aria-hidden="true"></i>
          </button>
        </div>

        <div class="toolbar-end">
          <button type="button" class="filter-trigger filter-trigger--sort doc-sort" (click)="sortMenu.toggle($event)" aria-haspopup="true" aria-label="Ordenar documentos" title="Ordenar documentos">
            <i class="pi pi-sort-alt" aria-hidden="true"></i>
            <span>{{ ordemLabel() }}</span>
            <i class="pi pi-chevron-down" aria-hidden="true"></i>
          </button>
          @if (showResultCount()) {
            <span class="result-count" aria-live="polite">{{ resultadoTexto() }}</span>
          }
        </div>
      </div>

      <p-popover #typeMenu [dismissable]="true">
        <div class="filter-menu filter-menu--wide">
          <div class="filter-menu__head">
            <strong>Tipo documental</strong>
            @if (typeFilter().length) { <button type="button" (click)="typeFilter.set([]); pagina.set(0)">Limpar</button> }
          </div>
          <div class="check-list">
            @for (tipo of documentos.tiposDocumentais(); track tipo.id) {
              <label class="check-row"><input type="checkbox" [ngModel]="typeFilter().includes(tipo.nome)" (ngModelChange)="toggleType(tipo.nome)" /><span>{{ tipo.nome }}</span></label>
            }
          </div>
        </div>
      </p-popover>

      <p-popover #unitMenu [dismissable]="true">
        <div class="filter-menu filter-menu--wide">
          <div class="filter-menu__head">
            <strong>Igreja</strong>
            @if (unitFilter().length) { <button type="button" (click)="unitFilter.set([]); pagina.set(0)">Limpar</button> }
          </div>
          <div class="check-list">
            @for (unit of unitOptions(); track unit.id) {
              <label class="check-row"><input type="checkbox" [ngModel]="unitFilter().includes(unit.id)" (ngModelChange)="toggleUnit(unit.id)" /><span>{{ unit.nome }}</span></label>
            }
          </div>
        </div>
      </p-popover>

      <p-popover #periodMenu [dismissable]="true">
        <div class="filter-menu filter-menu--compact">
          @for (period of periodOptions; track period.value) {
            <button type="button" class="menu-option" [class.menu-option--active]="periodoFilter() === period.value" (click)="periodoFilter.set(period.value); pagina.set(0); periodMenu.hide()">
              <span>{{ period.label }}</span>
              @if (periodoFilter() === period.value) { <i class="pi pi-check" aria-hidden="true"></i> }
            </button>
          }
        </div>
      </p-popover>

      <p-popover #sortMenu [dismissable]="true">
        <div class="filter-menu filter-menu--compact" role="menu" aria-label="Ordenação">
          @for (option of ordemOptions; track option.value) {
            <button type="button" class="menu-option" [class.menu-option--active]="ordem() === option.value" role="menuitemradio" [attr.aria-checked]="ordem() === option.value" (click)="ordem.set(option.value); sortMenu.hide()">
              <span>{{ option.label }}</span>
              @if (ordem() === option.value) { <i class="pi pi-check" aria-hidden="true"></i> }
            </button>
          }
        </div>
      </p-popover>

      @if (activeChips().length) {
        <div class="active-filters" aria-label="Filtros ativos">
          @for (chip of activeChips(); track chip.key) {
            <button type="button" (click)="removeChip(chip)">{{ chip.label }} <i class="pi pi-times" aria-hidden="true"></i></button>
          }
          <button type="button" class="clear-filters" (click)="clearFilters()">Limpar filtros</button>
        </div>
      }

      @if (base.simulacao() === 'erro') {
        <ko-error-state title="Não foi possível carregar o arquivo documental." description="A simulação de erro está ativa neste ambiente de demonstração." [compact]="true" />
      } @else {
        <div class="archive-table-wrap" [class.is-loading]="base.carregando()">
          <table class="dense-table archive-table">
            <thead>
              <tr><th>Documento</th><th>Pessoa</th><th>Situação</th><th>Data</th><th class="actions-column"><span class="sr-only">Ações</span></th></tr>
            </thead>
            <tbody>
              @if (base.carregando()) {
                @for (row of [1,2,3,4,5]; track row) {
                  <tr class="skeleton-row"><td colspan="5"><span></span></td></tr>
                }
              } @else {
                @for (doc of visibleDocuments(); track doc.id) {
                  <tr class="document-row" tabindex="0" (click)="openDocument(doc)" (keydown)="rowKeydown($event, doc)">
                    <td class="document-cell">
                      <div class="doc-identity">
                        <span class="doc-icon"><svg [lucideIcon]="iconFor(doc.tipo)" [size]="16" [strokeWidth]="1.75" aria-hidden="true"></svg></span>
                        <span class="doc-title">
                          <strong>{{ doc.tipo }}</strong>
                          <small class="doc-number-line">
                            <span class="meta">{{ numeroNaLista(doc) }}</span>
                            @if (doc.via && doc.via > 1) { <span class="doc-via">{{ doc.via }}ª via</span> }
                          </small>
                        </span>
                      </div>
                    </td>
                    <td class="person-cell">
                      <span class="person-name">{{ doc.referencia }}</span>
                      <small>{{ base.unitName(doc.unidadeId) }}</small>
                    </td>
                    <td class="status-cell">
                      <ko-status-indicator [label]="statusLabel(doc)" [status]="doc.status" [tone]="statusTone(doc)" [detail]="statusDetail(doc)" />
                    </td>
                    <td class="doc-date"><time [attr.datetime]="displayDate(doc)">{{ displayDate(doc) | date:'dd/MM/yyyy' }}</time><small>{{ dateLabel(doc) }}</small></td>
                    <td class="actions-cell" (click)="$event.stopPropagation()">
                      <div class="document-actions-row">
                        @if (documentos.podeEmitir(doc)) {
                          <button type="button" class="row-action row-action--primary" (click)="documentos.emitDocument(doc.id)">Emitir</button>
                        }
                        @if (admiteSegundaVia(doc)) {
                          <button type="button" class="row-action" (click)="documentos.emitirSegundaVia(doc.id)">2ª via</button>
                        }
                        <button type="button" class="open-document" [attr.aria-label]="'Abrir detalhes de ' + doc.tipo + ' de ' + doc.referencia" (click)="openDocument(doc)">
                          <i class="pi pi-chevron-right" aria-hidden="true"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr><td colspan="5" class="empty-cell">
                    <ko-empty-state
                      [title]="view() === 'pendente' ? 'Nenhum documento aguardando emissão.' : 'Nenhum documento encontrado.'"
                      [message]="activeChips().length || term() ? 'Revise a busca ou limpe os filtros aplicados.' : emptyText()"
                    >
                      @if (activeChips().length || term()) {
                        <ko-button label="Limpar filtros" appearance="outlined" size="small" (clicked)="clearFilters()" />
                      }
                    </ko-empty-state>
                  </td></tr>
                }
              }
            </tbody>
          </table>
        </div>
        @if (totalPages() > 1) {
          <ko-pagination [page]="pagina()" [totalPages]="totalPages()" (pageChange)="pagina.set($event)" />
        }
      }
    </section>

    <ko-detail-drawer
      [visible]="!!selectedDocument()"
      (visibleChange)="!$event && selectedId.set(null)"
      width="min(34rem, calc(100vw - 1rem))"
      panelClass="person-drawer document-drawer"
      [title]="documentDrawerTitle()"
      [subtitle]="documentDrawerSubtitle()"
      closeLabel="Fechar documento"
      ariaLabel="Detalhes do documento"
    >
      <span drawerIcon class="drawer-doc-icon"><svg [lucideIcon]="iconFor(selectedDocument()?.tipo ?? '')" [size]="21" [strokeWidth]="1.7" aria-hidden="true"></svg></span>
      @if (selectedDocument(); as doc) {
        <section class="document-overview">
          <div class="document-overview__status">
            <ko-status-indicator [label]="statusLabel(doc)" [status]="doc.status" [tone]="statusTone(doc)" />
            @if (doc.via && doc.via > 1) { <span class="document-via-text">{{ doc.via }}ª via{{ viaOrigemTexto(doc) }}</span> }
          </div>
          <p>{{ overviewText(doc) }}</p>
          @if (documentos.podeEmitir(doc) || admiteSegundaVia(doc)) {
            <div class="document-overview__actions">
              @if (documentos.podeEmitir(doc)) {
                <ko-button label="Emitir documento" size="small" (clicked)="documentos.emitDocument(doc.id)" />
              }
              @if (admiteSegundaVia(doc)) {
                <ko-button label="Emitir segunda via" size="small" appearance="outlined" (clicked)="documentos.emitirSegundaVia(doc.id)" />
              }
            </div>
          }
        </section>

        <section class="drawer-section"><h3>Informações documentais</h3>
          <dl class="drawer-list document-metadata">
            <div><dt>Pessoa relacionada</dt><dd><a class="person-link" routerLink="/gestao/pessoas" [queryParams]="{ pessoa: doc.referenciaId }" (click)="selectedId.set(null)">{{ doc.referencia }}</a><small>{{ base.unitName(doc.unidadeId) }}</small></dd></div>
            <div><dt>Número oficial</dt><dd class="meta">{{ doc.numero ?? 'Ainda não numerado' }}</dd></div>
            <div><dt>Data de emissão</dt><dd>{{ doc.emitidoEm ? (doc.emitidoEm | date:'dd/MM/yyyy') : 'Não emitido' }}</dd></div>
            <div><dt>Autoridade emissora</dt><dd>{{ doc.autoridadeEmissora ?? autoridadePrevista(doc) }}</dd></div>
            <div><dt>Igreja emissora</dt><dd>{{ base.unitName(doc.unidadeId) }}</dd></div>
            <div><dt>Validade</dt><dd>{{ validadeTexto(doc) }}</dd></div>
            <div><dt>Modelo</dt><dd>{{ doc.modeloVersao ?? 'Não informado' }}</dd></div>
            <div><dt>Identificador interno</dt><dd class="meta internal-id">{{ doc.id }}</dd></div>
          </dl>
        </section>

        @if (requestOf(doc); as request) {
          <section class="drawer-section"><h3>Solicitação relacionada</h3>
            <div class="request-summary">
              <div class="request-summary__head"><strong>{{ request.tipo }}</strong><span class="meta">{{ request.id }}</span></div>
              <p>{{ request.detalhe }}</p>
              <dl class="drawer-list">
                <div><dt>Situação</dt><dd>{{ requestStatusLabel(request) }}</dd></div>
                <div><dt>Responsável pela próxima etapa</dt><dd>{{ solicitacoes.custodyOfRequest(request).rotulo }}</dd></div>
                <div><dt>Abertura</dt><dd>{{ request.abertura | date:'dd/MM/yyyy' }}</dd></div>
                <div><dt>Igreja de origem</dt><dd>{{ base.unitName(request.unidadeId) }}</dd></div>
              </dl>
              <a class="text-action" routerLink="/gestao/solicitacoes" [queryParams]="{ status: request.status }" (click)="selectedId.set(null)">Consultar solicitação</a>
            </div>
          </section>
        }

        <section class="drawer-section"><h3>Emissões e vias</h3>
          <div class="document-chain">
            @for (item of chainOf(doc); track item.id) {
              <div class="chain-row" [class.is-current]="item.id === doc.id">
                <div class="chain-row__heading">
                  <strong>{{ item.via && item.via > 1 ? item.via + 'ª via' : 'Via original' }}</strong>
                  <span class="meta">{{ item.numero ?? 'Aguardando numeração' }}</span>
                </div>
                <small>{{ item.emitidoEm ? (item.emitidoEm | date:'dd/MM/yyyy') : 'Emissão pendente' }}@if (item.emitidoPor) { · {{ item.emitidoPor }} }@if (item.viaDeId) { · relacionada a {{ numeroDeDocumento(item.viaDeId) }} }</small>
              </div>
            } @empty { <p class="muted">Nenhuma emissão registrada.</p> }
          </div>
        </section>
      }
    </ko-detail-drawer>

    <ko-detail-drawer
      [visible]="rulesOpen()"
      (visibleChange)="rulesOpen.set($event)"
      width="min(32rem, calc(100vw - 1rem))"
      panelClass="person-drawer document-drawer rules-drawer"
      title="Regras de emissão"
      subtitle="Referência normativa por tipo documental"
      closeLabel="Fechar regras de emissão"
      ariaLabel="Regras de emissão"
    >
      <span drawerIcon class="drawer-doc-icon"><svg [lucideIcon]="fileIcon" [size]="21" [strokeWidth]="1.7" aria-hidden="true"></svg></span>
      <p class="rules-intro">Estas regras orientam a emissão, mas não substituem o processo de cada documento. Certificados e atas nascem do fluxo batismal; cartas de transferência e mudança dependem do trâmite correspondente.</p>
      @for (tipo of documentos.tiposDocumentais(); track tipo.id) {
        <article class="rule-type">
          <header><span class="type-card__icon"><svg [lucideIcon]="iconFor(tipo.nome)" [size]="17" [strokeWidth]="1.75" aria-hidden="true"></svg></span><div><h3>{{ tipo.nome }}</h3><p>{{ fluxoLabel(fluxoDe(tipo)) }}</p></div></header>
          <dl>
            <div><dt>Emissor</dt><dd>{{ emissorLabel(tipo) }}</dd></div>
            <div><dt>Numeração</dt><dd class="meta">{{ tipo.numerado ? tipo.prefixo + '-AAAA/0000' : 'Sem numeração' }}</dd></div>
            <div><dt>Validade</dt><dd>{{ tipo.validadeMeses ? tipo.validadeMeses + ' meses' : 'Sem prazo de validade' }}</dd></div>
            <div><dt>Segunda via</dt><dd>{{ tipo.segundaVia ? 'Admitida' : 'Não admitida' }}</dd></div>
          </dl>
          @if (tipo.observacao) { <p>{{ tipo.observacao }}</p> }
        </article>
      }
      @if (modelosDocumentais().length) {
        <section class="drawer-section modelos-section">
          <h3>Modelos institucionais</h3>
          @for (modelo of modelosDocumentais(); track modelo.id) {
            <p class="drawer-line modelo-line">
              <svg [lucideIcon]="fileIcon" [size]="14" [strokeWidth]="1.8" aria-hidden="true"></svg>
              <span><strong>{{ modelo.tipo }}</strong><small>{{ modelo.modeloVersao }} · atualizado em {{ modelo.data | date:'dd/MM/yyyy' }}</small></span>
            </p>
          }
        </section>
      }
    </ko-detail-drawer>

    <ko-dialog header="Novo documento" description="Escolha o tipo e identifique a pessoa. As regras do documento aparecem antes da confirmação." [(visible)]="createOpen" size="xl">
      <form class="create-form" (submit)="submitCreate(); $event.preventDefault()">
        <section class="create-section">
          <h3>Tipo documental</h3>
          <div class="type-choice-grid">
            @for (tipo of documentos.tiposDocumentais(); track tipo.id) {
              <button type="button" class="type-choice" [class.is-selected]="tipoEscolhido() === tipo.nome" [disabled]="fluxoDe(tipo) === 'origem-operacional'" (click)="chooseType(tipo)">
                <span class="type-card__icon"><svg [lucideIcon]="iconFor(tipo.nome)" [size]="17" [strokeWidth]="1.75" aria-hidden="true"></svg></span>
                <span class="type-choice__copy"><strong>{{ tipo.nome }}</strong><small>{{ fluxoLabel(fluxoDe(tipo)) }}</small></span>
                @if (tipoEscolhido() === tipo.nome) { <i class="pi pi-check type-choice__check" aria-hidden="true"></i> }
              </button>
            }
          </div>
        </section>

        @if (tipoSelecionado(); as tipo) {
          <section class="create-section create-details" [animate.enter]="'ko-enter-fade'">
            <h3>Identificação</h3>
            <div class="form-grid">
              <div class="field form-wide">
                <label for="doc-person">Pessoa relacionada</label>
                <p-select inputId="doc-person" name="pessoaDocumento" [options]="peopleOptions()" optionLabel="nome" optionValue="id" [filter]="true" filterBy="nome" placeholder="Busque pelo nome…" [ngModel]="pessoaId()" (ngModelChange)="pessoaId.set($event)" appendTo="body" />
              </div>
              @if (fluxoDe(tipo) === 'solicitacao' && (tipo.nome === 'Carta de transferência' || tipo.nome === 'Carta de mudança')) {
                <div class="field form-wide">
                  <label for="doc-destination">Igreja de destino</label>
                  <p-select inputId="doc-destination" name="destinoDocumento" [options]="destinationOptions()" optionLabel="nome" optionValue="id" placeholder="Selecione a igreja de destino…" [filter]="true" filterBy="nome" [ngModel]="destinoId()" (ngModelChange)="destinoId.set($event)" appendTo="body" />
                </div>
              }
              @if (fluxoDe(tipo) === 'solicitacao') {
                <div class="field form-wide">
                  <label for="doc-detail">Detalhe ou justificativa</label>
                  <textarea id="doc-detail" rows="3" [ngModel]="detalhe()" (ngModelChange)="detalhe.set($event)" name="detalhe"></textarea>
                </div>
              }
            </div>

            @if (selectedPerson(); as person) {
              <div class="review-box">
                <span class="type-card__icon"><svg [lucideIcon]="iconFor(tipo.nome)" [size]="17" [strokeWidth]="1.75" aria-hidden="true"></svg></span>
                <div>
                  <strong>{{ tipo.nome }} · {{ person.nome }}</strong>
                  <p>{{ base.unitName(person.unidadeId) }} · {{ flowExplanation(tipo) }}</p>
                  <small>{{ emissorLabel(tipo) }} · {{ tipo.validadeMeses ? 'validade de ' + tipo.validadeMeses + ' meses' : 'sem prazo de validade' }} · segunda via {{ tipo.segundaVia ? 'admitida' : 'não admitida' }}</small>
                  @if (duplicateRequest()) { <p class="review-warning">Já existe uma solicitação em aberto para este documento e pessoa: {{ duplicateRequest()!.id }}.</p> }
                  @if (duplicateDocument()) { <p class="review-warning">Já existe um documento aguardando emissão para esta pessoa e tipo.</p> }
                </div>
              </div>
            }
            @if (formError()) { <small class="field-error">{{ formError() }}</small> }
          </section>
        }
      </form>
      <ng-template koDialogActions>
        <ko-button [label]="submitLabel()" [disabled]="!canSubmit()" (clicked)="submitCreate()" />
      </ng-template>
    </ko-dialog>
  `,
  styles: [`
    :host{display:block}
    .rules-action{height:32px;padding:0 10px;border-color:var(--hairline);background:color-mix(in srgb,var(--color-surface-canvas) 78%,transparent);font-weight:650}
    .rules-action .pi{font-size:13px}
    .rules-action:hover{border-color:color-mix(in srgb,var(--color-brand-primary) 20%,var(--color-border-subtle));background:var(--color-surface-canvas)}

    .document-catalog{margin:0 0 18px}
    .catalog-head{display:flex;min-height:25px;align-items:baseline;justify-content:space-between;gap:16px;margin-bottom:8px}
    .catalog-head h2{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:14px;font-weight:700;letter-spacing:-.012em}
    .catalog-head p{margin:0;color:var(--color-text-tertiary);font-size:11.5px}
    .type-catalog{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;overflow:hidden;border:1px solid var(--hairline);border-radius:var(--radius-card);background:var(--hairline);box-shadow:0 1px 2px color-mix(in srgb,var(--color-brand-primary-strong) 4%,transparent)}
    .type-card{position:relative;min-width:0;display:grid;grid-template-columns:32px minmax(0,1fr);align-items:center;gap:10px;padding:11px 13px;border:0;border-radius:0;background:color-mix(in srgb,var(--color-surface-canvas) 94%,var(--color-surface-muted));color:var(--color-text-primary);text-align:left;cursor:pointer;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),box-shadow var(--motion-duration-fast) var(--motion-ease-standard)}
    .type-card:hover{background:var(--color-surface-canvas)}
    .type-card:focus-visible{z-index:1;outline:2px solid var(--color-focus-ring);outline-offset:-4px}
    .type-card.is-active{background:var(--accent-softer);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-brand-primary) 28%,transparent)}
    .type-card__icon{width:31px;height:31px;display:grid;place-items:center;border:0;border-radius:9px;background:color-mix(in srgb,var(--color-brand-primary) 7%,var(--color-surface-canvas));color:var(--color-brand-primary-strong);flex:0 0 auto}
    .type-card.is-active .type-card__icon,.type-choice.is-selected .type-card__icon{background:color-mix(in srgb,var(--color-brand-primary) 12%,var(--color-surface-canvas));color:var(--color-brand-primary)}
    .type-card__copy{min-width:0;display:flex;flex-direction:column;gap:1px;line-height:1.25}
    .type-card__copy strong{overflow:hidden;color:var(--color-text-primary);font-size:12.8px;font-weight:650;letter-spacing:-.004em;text-overflow:ellipsis;white-space:nowrap}
    .type-card__copy small{overflow:hidden;color:var(--color-text-tertiary);font-size:11px;text-overflow:ellipsis;white-space:nowrap}
    .type-card__flow{font-weight:500}
    .type-card__stats{margin-top:2px;color:var(--color-text-secondary);font-weight:650;font-variant-numeric:tabular-nums}
    .type-card__stats.has-pending{color:var(--color-brand-primary-strong)}
    .type-card__stats.has-pending::before{content:'';display:inline-block;width:6px;height:6px;margin-right:6px;border-radius:50%;background:var(--color-brand-primary);vertical-align:1px}

    .archive-shell{overflow:hidden;border:1px solid var(--hairline);border-radius:var(--radius-card);background:var(--color-surface-canvas);box-shadow:0 1px 2px color-mix(in srgb,var(--color-brand-primary-strong) 4%,transparent)}
    .archive-topline{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:end;gap:18px;padding:0 16px;border-bottom:1px solid var(--hairline)}
    .archive-topline h2{margin:0 0 10px;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:13px;font-weight:700;letter-spacing:-.005em;white-space:nowrap}
    .archive-tabs{min-width:0}
    .doc-toolbar{margin:10px 16px}
    .doc-search{flex-basis:min(17rem,100%)}
    .archive-shell .active-filters{margin:0;padding:9px 16px;border-bottom:1px solid var(--hairline)}
    .archive-table-wrap{overflow:auto;max-height:calc(100dvh - 285px)}
    .archive-table{min-width:800px}
    .archive-table th{position:sticky;top:0;z-index:2;padding:9px 16px;border-bottom-color:var(--hairline-strong);background:color-mix(in srgb,var(--color-surface-canvas) 88%,var(--color-surface-muted));font-size:11px;font-weight:650;letter-spacing:.018em}
    .archive-table th:first-child{width:32%}
    .archive-table th:nth-child(2){width:23%}
    .archive-table th:nth-child(3){width:23%}
    .archive-table th:nth-child(4){width:9rem}
    .archive-table .actions-column{width:8rem;text-align:right}
    .archive-table td{padding:9px 16px;border-bottom-color:var(--hairline);vertical-align:middle}
    .archive-table tbody tr{transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .document-row{cursor:pointer}
    .document-row:hover{background:color-mix(in srgb,var(--color-brand-primary) 2.2%,var(--color-surface-canvas))}
    .document-row:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px}
    .doc-identity{display:flex;min-width:240px;align-items:center;gap:10px}
    .doc-icon{width:31px;height:31px;display:grid;place-items:center;border:0;border-radius:9px;background:color-mix(in srgb,var(--color-brand-primary) 6%,var(--color-surface-canvas));color:var(--color-text-secondary);flex:0 0 auto}
    .document-row:hover .doc-icon{color:var(--color-brand-primary-strong);background:color-mix(in srgb,var(--color-brand-primary) 8%,var(--color-surface-canvas))}
    .doc-title{min-width:0;display:flex;flex-direction:column;gap:1px;line-height:1.28}
    .doc-title strong{overflow:hidden;color:var(--color-text-primary);font-size:13px;font-weight:650;letter-spacing:-.004em;text-overflow:ellipsis;white-space:nowrap}
    .doc-number-line{display:flex;min-width:0;align-items:baseline;gap:5px;overflow:hidden;color:var(--color-text-tertiary);font-size:11px;text-overflow:ellipsis;white-space:nowrap}
    .doc-number-line .meta{color:var(--color-text-tertiary);font-size:11px}
    .doc-via{flex:0 0 auto;color:var(--color-text-secondary);font-weight:650}
    .person-cell small,.doc-date small{display:block;margin-top:1px;color:var(--color-text-tertiary);font-size:11px;line-height:1.3}
    .person-name{display:block;overflow:hidden;color:var(--color-text-secondary);font-size:12.8px;font-weight:550;text-overflow:ellipsis;white-space:nowrap}
    .status-cell{min-width:12rem}
    .doc-date{color:var(--color-text-secondary);font-variant-numeric:tabular-nums;white-space:nowrap}
    .doc-date time{display:block;font-size:12.3px;font-variant-numeric:tabular-nums}
    .actions-cell{text-align:right}
    .document-actions-row{display:inline-flex;align-items:center;justify-content:flex-end;gap:4px;white-space:nowrap}
    .row-action{min-height:28px;padding:0 7px;border:0;border-radius:7px;background:transparent;color:var(--color-brand-primary-strong);font:inherit;font-size:12px;font-weight:650;cursor:pointer}
    .row-action:hover{background:var(--accent-soft)}
    .row-action--primary{color:var(--color-brand-primary)}
    .open-document{display:inline-flex;width:28px;height:28px;align-items:center;justify-content:center;border:0;border-radius:7px;background:transparent;color:var(--color-text-tertiary);cursor:pointer;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .document-row:hover .open-document,.open-document:hover{color:var(--color-text-primary);background:var(--color-surface-muted)}
    .empty-cell{padding:0}
    .skeleton-row td{padding:12px 16px}.skeleton-row span{display:block;height:30px;border-radius:8px;background:linear-gradient(90deg,var(--color-surface-muted),color-mix(in srgb,var(--color-surface-muted) 55%,var(--color-surface-canvas)),var(--color-surface-muted));background-size:200% 100%;animation:ko-shimmer 1.3s infinite}

    .drawer-doc-icon{width:42px;height:42px;display:grid;place-items:center;border:0;border-radius:11px;background:color-mix(in srgb,var(--color-brand-primary) 7%,var(--color-surface-canvas));color:var(--color-brand-primary-strong);flex:0 0 auto}
    .document-overview{margin:0 var(--space-5);padding:0 0 var(--space-4);border-bottom:1px solid var(--hairline)}
    .document-overview__status{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
    .document-via-text{color:var(--color-text-secondary);font-size:12px;font-weight:650}
    .document-overview>p{margin:7px 0 0;color:var(--color-text-secondary);font-size:12.8px;line-height:1.5}
    .document-overview__actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
    .document-metadata .internal-id{color:var(--color-text-tertiary);font-size:11px}
    .person-link{color:var(--color-text-primary);font-weight:650;text-decoration:none}.person-link:hover{color:var(--color-brand-primary-strong);text-decoration:underline;text-underline-offset:2px}
    .request-summary__head{display:flex;align-items:center;justify-content:space-between;gap:10px}.request-summary__head strong{font-size:13px}
    .request-summary>p{margin:7px 0 11px;color:var(--color-text-secondary);font-size:12.8px;line-height:1.5}
    .text-action{display:inline-flex;margin-top:10px;color:var(--color-brand-primary-strong);font-size:12.5px;font-weight:700;text-decoration:none}.text-action:hover{text-decoration:underline;text-underline-offset:2px}
    .document-chain{display:grid;gap:0}
    .chain-row{padding:9px 0;border-bottom:1px solid var(--hairline)}
    .chain-row:last-child{border-bottom:0}
    .chain-row.is-current .chain-row__heading strong{color:var(--color-brand-primary-strong)}
    .chain-row__heading{display:flex;align-items:baseline;justify-content:space-between;gap:10px}.chain-row__heading strong{font-size:12.8px}.chain-row__heading .meta{font-size:11.5px}
    .chain-row>small{display:block;margin-top:2px;color:var(--color-text-tertiary);font-size:11.5px;line-height:1.4}
    .rules-intro{margin:0 var(--space-5) 4px;padding-bottom:var(--space-4);color:var(--color-text-secondary);font-size:13px;line-height:1.55}
    .rule-type{margin:0 var(--space-5);padding:13px 0;border-top:1px solid var(--hairline)}
    .rule-type header{display:flex;align-items:center;gap:10px;margin-bottom:10px}.rule-type h3{margin:0;font-size:13.5px}.rule-type header p{margin:1px 0 0;color:var(--color-text-tertiary);font-size:11.5px}.rule-type dl{display:grid;grid-template-columns:1fr 1fr;gap:9px 13px;margin:0}.rule-type dt{color:var(--color-text-tertiary);font-size:11px}.rule-type dd{margin:1px 0 0;font-size:12.5px}.rule-type>p{margin:9px 0 0;color:var(--color-text-secondary);font-size:12px;line-height:1.45}

    .create-form{display:grid;gap:18px}.create-section h3{margin:0 0 9px;color:var(--color-text-secondary);font-family:var(--font-family-display);font-size:13px;font-weight:700;letter-spacing:-.006em}
    .type-choice-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;overflow:hidden;border:1px solid var(--hairline);border-radius:var(--radius-card);background:var(--hairline)}
    .type-choice{display:flex;min-height:62px;align-items:center;gap:10px;padding:11px 12px;border:0;border-radius:0;background:var(--color-surface-canvas);color:var(--color-text-primary);text-align:left;cursor:pointer;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),box-shadow var(--motion-duration-fast) var(--motion-ease-standard)}
    .type-choice:hover:not(:disabled){background:color-mix(in srgb,var(--color-brand-primary) 3%,var(--color-surface-canvas))}
    .type-choice:focus-visible{z-index:1;outline:2px solid var(--color-focus-ring);outline-offset:-4px}
    .type-choice__copy{display:flex;min-width:0;flex-direction:column;gap:2px}.type-choice strong{overflow:hidden;font-size:12.7px;font-weight:650;text-overflow:ellipsis;white-space:nowrap}.type-choice small{overflow:hidden;color:var(--color-text-tertiary);font-size:11px;text-overflow:ellipsis;white-space:nowrap}
    .type-choice.is-selected{background:color-mix(in srgb,var(--color-brand-primary) 7%,var(--color-surface-canvas));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-brand-primary) 34%,transparent)}
    .type-choice__check{margin-left:auto;color:var(--color-brand-primary);font-size:13px;font-weight:700}
    .type-choice:disabled{cursor:not-allowed;background:color-mix(in srgb,var(--color-surface-muted) 44%,var(--color-surface-canvas));opacity:.62}
    .create-details{padding-top:16px;border-top:1px solid var(--hairline)}
    .review-box{display:flex;gap:11px;margin-top:12px;padding:12px;border:0;border-radius:var(--radius-card);background:color-mix(in srgb,var(--color-brand-primary) 4%,var(--color-surface-canvas))}
    .review-box>div{min-width:0}.review-box strong{font-size:13px}.review-box p{margin:3px 0 0;color:var(--color-text-secondary);font-size:12.5px;line-height:1.45}.review-box small{display:block;margin-top:5px;color:var(--color-text-tertiary);font-size:11.3px;line-height:1.4}.review-box .review-warning{color:color-mix(in srgb,var(--color-status-warning) 76%,var(--color-text-primary));font-weight:650}

    @media (max-width:900px){
      .type-catalog{grid-template-columns:repeat(2,minmax(0,1fr))}
      .doc-toolbar{flex-wrap:wrap}
      .archive-topline{grid-template-columns:1fr;gap:0;padding-top:8px}.archive-topline h2{margin-bottom:0;padding-bottom:5px}
    }
    @media (max-width:640px){
      .document-catalog{margin-bottom:14px}.catalog-head p{display:none}
      .type-catalog{grid-template-columns:repeat(2,minmax(0,1fr))}
      .type-card{grid-template-columns:28px minmax(0,1fr);padding:9px 10px}
      .type-card__icon{width:28px;height:28px;border-radius:8px}
      .type-card__copy strong{font-size:12px;white-space:normal}
      .type-card__flow{display:none}
      .type-card__copy .type-card__stats{white-space:normal}
      .doc-search{flex-basis:100%;width:100%}
      .doc-toolbar{gap:5px}
      .doc-toolbar .toolbar-end{width:auto;margin-left:auto;padding:0 0 0 5px;border-top:0}
      .doc-sort{padding:0 6px}
      .doc-sort .pi-chevron-down{display:none}
      .archive-shell{border-radius:10px}
      .archive-table-wrap{max-height:none}
      .type-choice-grid{grid-template-columns:1fr}
      .document-actions-row{gap:1px}.row-action{padding-inline:5px}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DocumentosPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly base = inject(GestaoBaseRepository);
  readonly documentos = inject(DocumentosRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly context = inject(AppContextService);

  readonly fileIcon = LucideFileText;
  readonly view = signal<DocumentView>('todos');
  readonly term = signal('');
  readonly typeFilter = signal<string[]>([]);
  readonly unitFilter = signal<string[]>([]);
  readonly periodoFilter = signal<PeriodFilter>('todos');
  readonly ordem = signal<SortOrder>('recentes');
  readonly pagina = signal(0);
  readonly pageSize = 12;
  readonly selectedId = signal<string | null>(null);
  readonly rulesOpen = signal(false);
  readonly createOpen = signal(false);
  readonly tipoEscolhido = signal('');
  readonly pessoaId = signal('');
  readonly destinoId = signal('');
  readonly detalhe = signal('');
  readonly formError = signal('');

  readonly tabs: { id: DocumentView; label: string }[] = [
    { id: 'todos', label: 'Todos' },
    { id: 'pendente', label: 'Aguardando emissão' },
    { id: 'emitido', label: 'Emitidos' }
  ];
  readonly viewTabOptions = computed(() => this.tabs.map(tab => ({ value: tab.id, label: tab.label, count: this.countByView(tab.id) })));

  readonly periodOptions: { value: PeriodFilter; label: string }[] = [
    { value: 'todos', label: 'Todo o período' },
    { value: '30d', label: 'Últimos 30 dias' },
    { value: '90d', label: 'Últimos 90 dias' },
    { value: 'ano', label: 'Ano de 2026' },
    { value: 'anteriores', label: 'Anteriores a 2026' }
  ];
  readonly ordemOptions: { value: SortOrder; label: string }[] = [
    { value: 'recentes', label: 'Mais recentes' },
    { value: 'antigas', label: 'Mais antigas' },
    { value: 'tipo', label: 'Tipo documental' },
    { value: 'pessoa', label: 'Pessoa' }
  ];

  readonly canManage = computed(() => this.context.can('documentos:emitir'));
  readonly operationalDocuments = computed(() => this.documentos.documents().filter(doc => doc.status !== 'modelo'));
  readonly typeSummaries = computed(() => this.documentos.tiposDocumentais().map(tipo => {
    const docs = this.operationalDocuments().filter(doc => doc.tipo === tipo.nome);
    return { tipo, total: docs.length, pendentes: docs.filter(doc => doc.status === 'pendente').length };
  }));
  readonly unitOptions = computed(() => {
    const ids = new Set(this.operationalDocuments().map(doc => doc.unidadeId));
    return this.context.units.filter(unit => ids.has(unit.id)).sort((a, b) => a.nome.localeCompare(b.nome));
  });

  readonly filteredDocuments = computed(() => {
    const term = this.normalize(this.term());
    const ano = MOCK_TODAY.slice(0, 4);
    const docs = this.operationalDocuments().filter(doc => {
      if (this.view() !== 'todos' && doc.status !== this.view()) return false;
      if (this.typeFilter().length && !this.typeFilter().includes(doc.tipo)) return false;
      if (this.unitFilter().length && !this.unitFilter().includes(doc.unidadeId)) return false;
      if (!this.inPeriod(doc, this.periodoFilter(), ano)) return false;
      if (!term) return true;
      return this.normalize([doc.tipo, doc.numero ?? '', doc.referencia, doc.id, doc.solicitacaoId ?? '', this.base.unitName(doc.unidadeId)].join(' ')).includes(term);
    });
    return this.sortDocuments(docs);
  });
  readonly visibleDocuments = computed(() => this.filteredDocuments().slice(this.pagina() * this.pageSize, (this.pagina() + 1) * this.pageSize));
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredDocuments().length / this.pageSize)));
  readonly selectedDocument = computed(() => this.documentos.documents().find(doc => doc.id === this.selectedId()));
  protected readonly documentDrawerTitle = computed(() => this.selectedDocument()?.tipo ?? 'Documento');
  protected readonly documentDrawerSubtitle = computed(() => {
    const doc = this.selectedDocument();
    return doc ? doc.numero ?? 'Aguardando numeração oficial' : '';
  });
  readonly modelosDocumentais = computed(() => this.documentos.documents().filter(doc => doc.status === 'modelo'));
  readonly activeChips = computed(() => {
    const chips: { key: string; kind: 'tipo' | 'unidade' | 'periodo'; value: string; label: string }[] = [];
    for (const value of this.typeFilter()) chips.push({ key: `t-${value}`, kind: 'tipo', value, label: value });
    for (const value of this.unitFilter()) chips.push({ key: `u-${value}`, kind: 'unidade', value, label: this.base.unitName(value) });
    if (this.periodoFilter() !== 'todos') chips.push({ key: `p-${this.periodoFilter()}`, kind: 'periodo', value: this.periodoFilter(), label: this.periodOptions.find(item => item.value === this.periodoFilter())?.label ?? this.periodoFilter() });
    return chips;
  });
  readonly filterCount = computed(() => this.typeFilter().length + this.unitFilter().length + (this.periodoFilter() === 'todos' ? 0 : 1));
  readonly ordemLabel = computed(() => this.ordemOptions.find(item => item.value === this.ordem())?.label ?? 'Ordenar');
  readonly showResultCount = computed(() => Boolean(this.term().trim()) || this.typeFilter().length > 0 || this.unitFilter().length > 0 || this.periodoFilter() !== 'todos');
  readonly tipoSelecionado = computed(() => this.documentos.tiposDocumentais().find(tipo => tipo.nome === this.tipoEscolhido()));
  readonly selectedPerson = computed(() => this.pessoas.people().find(person => person.id === this.pessoaId()));
  readonly peopleOptions = computed(() => [...this.pessoas.people()].sort((a, b) => a.nome.localeCompare(b.nome)));
  readonly destinationOptions = computed(() => this.context.units.filter(unit => unit.tipo === 'igreja' && unit.operacional && unit.id !== this.selectedPerson()?.unidadeId).sort((a, b) => a.nome.localeCompare(b.nome)));
  readonly duplicateRequest = computed(() => {
    const tipo = this.tipoEscolhido();
    const pessoaId = this.pessoaId();
    if (!tipo || !pessoaId) return undefined;
    return this.solicitacoes.requests().find(request => request.tipo === tipo && request.pessoaId === pessoaId && request.status !== 'aprovada');
  });
  readonly duplicateDocument = computed(() => {
    const tipo = this.tipoEscolhido();
    const pessoaId = this.pessoaId();
    if (!tipo || !pessoaId) return undefined;
    return this.operationalDocuments().find(doc => doc.tipo === tipo && doc.referenciaId === pessoaId && doc.status === 'pendente');
  });
  readonly canSubmit = computed(() => {
    const tipo = this.tipoSelecionado();
    const person = this.selectedPerson();
    if (!tipo || !person || this.duplicateDocument() || this.duplicateRequest()) return false;
    if (this.fluxoDe(tipo) === 'direto') return true;
    if (this.detalhe().trim().length < 10) return false;
    if ((tipo.nome === 'Carta de transferência' || tipo.nome === 'Carta de mudança') && !this.destinoId()) return false;
    return true;
  });
  readonly submitLabel = computed(() => this.tipoSelecionado() && this.fluxoDe(this.tipoSelecionado()!) === 'solicitacao' ? 'Abrir solicitação' : 'Iniciar documento');

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const view = params.get('view') ?? params.get('status');
      this.view.set(view === 'pendente' || view === 'emitido' ? view : 'todos');
      this.term.set(params.get('q') ?? '');
      this.typeFilter.set(arrayQueryParam(params.get('tipo')));
      this.unitFilter.set(arrayQueryParam(params.get('unidade')));

      const periodo = params.get('periodo');
      this.periodoFilter.set(periodo === '30d' || periodo === '90d' || periodo === 'ano' || periodo === 'anteriores' ? periodo : 'todos');
      const ordem = params.get('ordem');
      this.ordem.set(ordem === 'antigas' || ordem === 'tipo' || ordem === 'pessoa' ? ordem : 'recentes');
      this.pagina.set(pageQueryParam(params.get('pagina')));
    });

    syncQueryState(this.route, this.router, () => ({
      view: this.view() === 'todos' ? null : this.view(),
      status: null,
      q: this.term().trim() || null,
      tipo: arrayQueryValue(this.typeFilter()),
      unidade: arrayQueryValue(this.unitFilter()),
      periodo: this.periodoFilter() === 'todos' ? null : this.periodoFilter(),
      ordem: this.ordem() === 'recentes' ? null : this.ordem(),
      pagina: pageQueryValue(this.pagina())
    }));
  }

  iconFor(tipo: string): LucideIconInput {
    return TYPE_ICONS[tipo] ?? LucideFileText;
  }

  fluxoDe(tipo: TipoDocumental): FluxoDocumental {
    if (tipo.emissaoDireta) return 'direto';
    if (tipo.exigeSolicitacao) return 'solicitacao';
    return 'origem-operacional';
  }

  fluxoLabel(fluxo: FluxoDocumental): string {
    if (fluxo === 'direto') return 'Inicia pela secretaria';
    if (fluxo === 'solicitacao') return 'Depende de solicitação';
    return 'Nasce do fluxo batismal';
  }

  fluxoResumo(fluxo: FluxoDocumental): string {
    if (fluxo === 'direto') return 'Emissão direta';
    if (fluxo === 'solicitacao') return 'Sob solicitação';
    return 'Fluxo batismal';
  }

  flowExplanation(tipo: TipoDocumental): string {
    const fluxo = this.fluxoDe(tipo);
    if (fluxo === 'direto') return 'será criado como documento aguardando emissão; a numeração acontece somente no ato de emissão';
    if (fluxo === 'solicitacao') return 'será registrado como solicitação pendente; a emissão só poderá ocorrer depois da aprovação';
    return 'é gerado pelo processo operacional correspondente';
  }

  emissorLabel(tipo: TipoDocumental): string {
    return NIVEL_EMISSOR_LABELS[tipo.emissor];
  }

  emissorCurto(tipo: TipoDocumental): string {
    if (tipo.emissor === 'igreja-local') return 'Igreja local';
    if (tipo.emissor === 'sede-setorial') return 'Sede Setorial';
    return 'Sede do Ministério';
  }

  resumoTipo(item: { total: number; pendentes: number }): string {
    if (item.pendentes) return item.pendentes === 1 ? '1 aguardando emissão' : `${item.pendentes} aguardando emissão`;
    if (item.total) return item.total === 1 ? '1 no arquivo' : `${item.total} no arquivo`;
    return 'Nenhum documento';
  }

  setView(view: string): void {
    if (!this.tabs.some(tab => tab.id === view)) return;
    this.view.set(view as DocumentView);
    this.pagina.set(0);
  }

  countByView(view: DocumentView): number {
    return this.operationalDocuments().filter(doc => view === 'todos' || doc.status === view).length;
  }

  resultadoTexto(): string {
    const total = this.filteredDocuments().length;
    if (!this.showResultCount()) return contagem(total, 'documento', 'documentos');
    const base = this.countByView(this.view());
    return `${total} de ${base} ${base === 1 ? 'documento' : 'documentos'}`;
  }

  emptyText(): string {
    if (this.view() === 'pendente') return 'Quando uma emissão estiver pendente, ela aparecerá nesta visão.';
    if (this.view() === 'emitido') return 'Os documentos emitidos aparecerão aqui.';
    return 'Os documentos aparecerão aqui.';
  }

  toggleType(tipo: string): void {
    this.typeFilter.update(items => items.includes(tipo) ? items.filter(item => item !== tipo) : [...items, tipo]);
    this.pagina.set(0);
  }

  toggleSingleType(tipo: string): void {
    this.typeFilter.set(this.typeFilter().length === 1 && this.typeFilter()[0] === tipo ? [] : [tipo]);
    this.pagina.set(0);
  }

  toggleUnit(unit: string): void {
    this.unitFilter.update(items => items.includes(unit) ? items.filter(item => item !== unit) : [...items, unit]);
    this.pagina.set(0);
  }

  removeChip(chip: { kind: string; value: string }): void {
    if (chip.kind === 'tipo') this.typeFilter.update(items => items.filter(item => item !== chip.value));
    if (chip.kind === 'unidade') this.unitFilter.update(items => items.filter(item => item !== chip.value));
    if (chip.kind === 'periodo') this.periodoFilter.set('todos');
    this.pagina.set(0);
  }

  clearFilters(): void {
    this.term.set('');
    this.typeFilter.set([]);
    this.unitFilter.set([]);
    this.periodoFilter.set('todos');
    this.pagina.set(0);
  }

  statusLabel(doc: DocumentItem): string {
    if (doc.status === 'pendente') return 'Aguardando emissão';
    if (doc.status === 'emitido') return 'Emitido';
    if (doc.status === 'revogado') return 'Revogado';
    return 'Modelo';
  }

  statusDetail(doc: DocumentItem): string {
    if (doc.status === 'pendente') return this.blockingRequest(doc) ? `aguarda aprovação · ${this.blockingRequest(doc)!.id}` : 'pronto para emissão';
    if (doc.status === 'emitido' && doc.validade) return doc.validade < MOCK_TODAY ? `validade encerrada em ${this.dataBr(doc.validade)}` : `válido até ${this.dataBr(doc.validade)}`;
    if (doc.status === 'emitido') return 'sem prazo de validade';
    return '—';
  }

  statusTone(doc: DocumentItem): KoStatusTone {
    if (doc.status === 'pendente') return 'progress';
    if (doc.status === 'revogado') return 'danger';
    if (doc.status === 'emitido' && this.validadeEncerrada(doc)) return 'warning';
    return 'neutral';
  }

  numeroNaLista(doc: DocumentItem): string {
    return doc.numero ?? 'Numeração na emissão';
  }

  openDocument(doc: DocumentItem): void {
    this.selectedId.set(doc.id);
  }

  rowKeydown(event: KeyboardEvent, doc: DocumentItem): void {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.openDocument(doc);
    }
  }

  validadeEncerrada(doc: DocumentItem): boolean {
    return doc.status === 'emitido' && Boolean(doc.validade && doc.validade < MOCK_TODAY);
  }

  displayDate(doc: DocumentItem): string {
    return doc.emitidoEm ?? doc.data;
  }

  dateLabel(doc: DocumentItem): string {
    return doc.emitidoEm ? 'emissão' : 'registro';
  }

  dataBr(iso: string): string {
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
  }

  numeroDeDocumento(id: string): string {
    const doc = this.documentos.documents().find(item => item.id === id);
    return doc?.numero ?? id;
  }

  viaOrigemTexto(doc: DocumentItem): string {
    return doc.viaDeId ? ` · de ${this.numeroDeDocumento(doc.viaDeId)}` : '';
  }

  overviewText(doc: DocumentItem): string {
    if (doc.status === 'pendente') {
      return this.blockingRequest(doc)
        ? 'A emissão será liberada depois da aprovação da solicitação relacionada. A numeração oficial ainda não foi atribuída.'
        : 'Documento pronto para conferência e emissão. A numeração oficial será atribuída somente no ato de emissão.';
    }
    if (doc.status === 'emitido') {
      const validade = doc.validade
        ? doc.validade < MOCK_TODAY
          ? `A validade terminou em ${this.dataBr(doc.validade)}.`
          : `A validade permanece vigente até ${this.dataBr(doc.validade)}.`
        : 'Não há prazo de validade.';
      return `Documento emitido em ${this.dataBr(doc.emitidoEm ?? doc.data)} pela ${doc.autoridadeEmissora ?? this.autoridadePrevista(doc)}. ${validade}`;
    }
    if (doc.status === 'revogado') return 'Documento revogado; consulte as emissões relacionadas antes de usar esta via.';
    return 'Consulte os dados documentais e as emissões relacionadas abaixo.';
  }

  validadeTexto(doc: DocumentItem): string {
    if (!doc.validade) return 'Sem prazo de validade';
    return doc.validade < MOCK_TODAY ? `Encerrada em ${this.dataBr(doc.validade)}` : `Vigente até ${this.dataBr(doc.validade)}`;
  }

  requestOf(doc: DocumentItem): RequestItem | undefined {
    return this.solicitacoes.requests().find(request => doc.solicitacaoId ? request.id === doc.solicitacaoId : request.pessoaId === doc.referenciaId && request.tipo === doc.tipo);
  }

  blockingRequest(doc: DocumentItem): RequestItem | undefined {
    const request = this.requestOf(doc);
    return request && request.status !== 'aprovada' ? request : undefined;
  }

  requestStatusLabel(request: RequestItem): string {
    if (request.status === 'pendente') return 'Pendente';
    if (request.status === 'aprovada') return 'Aprovada';
    return 'Devolvida para complementação';
  }

  admiteSegundaVia(doc: DocumentItem): boolean {
    if (!this.canManage() || doc.status !== 'emitido') return false;
    const tipo = this.documentos.tipoDocumentalDe(doc);
    return tipo?.segundaVia === true;
  }

  autoridadePrevista(doc: DocumentItem): string {
    const tipo = this.documentos.tipoDocumentalDe(doc);
    return tipo ? `${this.emissorLabel(tipo)} (prevista)` : 'Não definida';
  }

  chainOf(doc: DocumentItem): DocumentItem[] {
    const raiz = doc.viaDeId ?? doc.id;
    return this.documentos.documents()
      .filter(item => (item.viaDeId ?? item.id) === raiz && item.status !== 'modelo')
      .sort((a, b) => (a.via ?? 1) - (b.via ?? 1) || a.data.localeCompare(b.data));
  }

  startCreate(): void {
    this.tipoEscolhido.set('');
    this.pessoaId.set('');
    this.destinoId.set('');
    this.detalhe.set('');
    this.formError.set('');
    this.createOpen.set(true);
  }

  chooseType(tipo: TipoDocumental): void {
    if (this.fluxoDe(tipo) === 'origem-operacional') return;
    this.tipoEscolhido.set(tipo.nome);
    this.formError.set('');
  }

  submitCreate(): void {
    const tipo = this.tipoSelecionado();
    const person = this.selectedPerson();
    if (!tipo || !person) {
      this.formError.set('Escolha o tipo documental e a pessoa relacionada.');
      return;
    }
    if (!this.canSubmit()) {
      this.formError.set('Revise os dados obrigatórios antes de continuar.');
      return;
    }
    if (this.fluxoDe(tipo) === 'direto') {
      this.documentos.createDocument({ tipo: tipo.nome, pessoaId: person.id, unidadeId: person.unidadeId });
    } else {
      this.solicitacoes.createRequest({
        tipo: tipo.nome,
        pessoaId: person.id,
        unidadeId: person.unidadeId,
        detalhe: this.detalhe().trim(),
        ...(this.destinoId() ? { destinoId: this.destinoId() } : {})
      });
    }
    this.createOpen.set(false);
    this.view.set('pendente');
    this.pagina.set(0);
  }

  private normalize(value: string): string {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  private inPeriod(doc: DocumentItem, period: PeriodFilter, ano: string): boolean {
    if (period === 'todos') return true;
    const data = doc.data;
    if (period === '30d') return data >= somarDias(MOCK_TODAY, -30);
    if (period === '90d') return data >= somarDias(MOCK_TODAY, -90);
    if (period === 'ano') return data.startsWith(ano);
    return !data.startsWith(ano);
  }

  private sortDocuments(docs: DocumentItem[]): DocumentItem[] {
    const sorted = [...docs];
    if (this.ordem() === 'antigas') return sorted.sort((a, b) => a.data.localeCompare(b.data));
    if (this.ordem() === 'tipo') return sorted.sort((a, b) => a.tipo.localeCompare(b.tipo) || b.data.localeCompare(a.data));
    if (this.ordem() === 'pessoa') return sorted.sort((a, b) => a.referencia.localeCompare(b.referencia) || b.data.localeCompare(a.data));
    return sorted.sort((a, b) => b.data.localeCompare(a.data));
  }
}
