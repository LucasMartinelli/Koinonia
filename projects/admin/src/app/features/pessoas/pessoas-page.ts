import { ChangeDetectionStrategy, Component, computed, inject, signal, WritableSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AbstractControl, FormControl, FormGroup, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { DocumentosRepository } from '../../core/data/documentos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { Person, REQUEST_TYPES, VinculoPessoa } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoDetailDrawerComponent } from '../../shared/components/ko-detail-drawer/ko-detail-drawer.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoPaginationComponent } from '../../shared/components/ko-pagination/ko-pagination.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoViewTabsComponent } from '../../shared/components/ko-view-tabs/ko-view-tabs.component';
import { inputValue } from '../../shared/input-value';
import { pluralizar } from '../../shared/plural';
import { arrayQueryParam, arrayQueryValue, pageQueryParam, pageQueryValue, syncQueryState } from '../../shared/query-state';
import { MOCK_TODAY, somarDias } from '../../core/clock';
import { apenasDigitos, cpfValido, mascararCpf } from '../../core/identity/cpf';

const VINCULO_OPTIONS: { value: VinculoPessoa; label: string }[] = [
  { value: 'membro', label: 'Membro' },
  { value: 'congregado', label: 'Congregado' },
  { value: 'visitante', label: 'Visitante' },
  { value: 'candidato-batismo', label: 'Candidato a batismo' }
];

function nomeCompletoValidator(control: AbstractControl): ValidationErrors | null {
  const partes = String(control.value ?? '').trim().split(/\s+/).filter(Boolean);
  return partes.length >= 2 ? null : { nomeIncompleto: true };
}

function cpfOpcionalValidator(control: AbstractControl): ValidationErrors | null {
  const digitos = apenasDigitos(String(control.value ?? ''));
  if (digitos.length === 0) return null;
  return cpfValido(digitos) ? null : { cpfInvalido: true };
}

function normalizarNome(nome: string): string {
  return nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

@Component({
  selector: 'app-pessoas-page',
  imports: [DatePipe, RouterLink, FormsModule, ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoButtonComponent, KoDetailDrawerComponent, KoEmptyStateComponent, KoPageHeaderComponent, KoPaginationComponent, KoStatusIndicatorComponent, KoViewTabsComponent],
  host: { '(document:click)': 'closeMenus($event)', '(document:keydown.escape)': 'closeMenus()' },
  template: `
    <ko-page-header title="Pessoas">
      <span class="menu-anchor header-menu-anchor">
        <button type="button" class="quiet-action admin-menu-trigger" (click)="toggleMenu('admin', $event)" aria-haspopup="true" [attr.aria-expanded]="openMenu() === 'admin'">
          <span>Ações administrativas</span><i class="pi pi-chevron-down" aria-hidden="true"></i>
        </button>
        @if (openMenu() === 'admin') {
          <div class="menu-panel menu-panel--right menu-list people-menu" role="menu" aria-label="Ações administrativas de pessoas" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()" tabindex="-1" [animate.enter]="'ko-enter-pop'">
            <a role="menuitem" routerLink="/gestao/pessoas/pre-habilitar" (click)="closeMenus()"><i class="pi pi-key" aria-hidden="true"></i><span>Pré-habilitar acesso</span></a>
            <button type="button" role="menuitem" (click)="closeMenus(); openImport()"><i class="pi pi-upload" aria-hidden="true"></i><span>Importar lista</span></button>
          </div>
        }
      </span>
      <ko-button label="Nova pessoa" icon="pi pi-plus" size="small" (clicked)="openCreate()" />
    </ko-page-header>

    <div class="people-shell" [class.people-shell--birthdays]="view() === 'aniversariantes'">
      <div class="shell-nav">
        <ko-view-tabs ariaLabel="Visões do módulo Pessoas" [tabs]="moduleTabs()" [value]="view()" [flush]="true" (valueChange)="setModuleView($event)" />
        @if (view() === 'pessoas') {
          <div class="segment-strip">
            <div class="segmented-control" role="group" aria-label="Segmentos rápidos de vínculo">
              @for (item of segments(); track item.id) { <button type="button" [class.is-active]="segment() === item.id" (click)="segment.set(item.id); pagina.set(0)">{{ item.label }}@if (item.id !== 'todas') { <span>{{ item.count }}</span> }</button> }
            </div>
            <button type="button" class="review-filter" [class.is-active]="reviewOnly()" [attr.aria-pressed]="reviewOnly()" (click)="toggleReview()"><i aria-hidden="true"></i>Em revisão <span>{{ reviewCount() }}</span></button>
          </div>
        }
      </div>

      @if (view() === 'aniversariantes') {
        <section class="birthday-view" [animate.enter]="'ko-enter-fade'">
          <header class="birthday-head">
            <div class="birthday-heading">
              <h2>Aniversariantes de {{ mesReferenciaLabel() }}</h2>
              <p>{{ aniversariantesMes().length }} {{ pluralizar(aniversariantesMes().length, 'pessoa', 'pessoas') }} no mês · {{ aniversariantesSemana().length }} nesta semana</p>
            </div>
            <div class="section-actions">
              <div class="scope-switch" role="group" aria-label="Período">
                <button type="button" [class.is-active]="birthdayScope() === 'semana'" (click)="birthdayScope.set('semana')">Semana</button>
                <button type="button" [class.is-active]="birthdayScope() === 'mes'" (click)="birthdayScope.set('mes')">Mês</button>
              </div>
              <ko-button label="Exportar CSV" icon="pi pi-download" appearance="outlined" size="small" [disabled]="aniversariantesMes().length === 0" (clicked)="exportarAniversariantes()" />
            </div>
          </header>
          <div class="birthday-groups">
            @for (group of aniversariantesVisiveis(); track group.diaMes) {
              <section class="birthday-group" [class.birthday-group--week]="group.naSemana">
                <div class="birthday-date">
                  <strong>{{ diaNumero(group.diaMes) }}</strong>
                  <span>{{ mesAbreviado(group.diaMes) }}</span>
                  <small>{{ weekdayLabel(group.diaMes) }}</small>@if (group.naSemana) { <small class="week-tag">esta semana</small> }
                </div>
                <div class="birthday-people">
                  @for (item of group.itens; track item.person.id) {
                    <button type="button" class="birthday-person" (click)="selected.set(item.person)">
                      <span class="avatar avatar--sm" [class.avatar--tone-1]="avatarTone(item.person.nome) === 1" [class.avatar--tone-2]="avatarTone(item.person.nome) === 2" [class.avatar--tone-3]="avatarTone(item.person.nome) === 3" [class.avatar--tone-4]="avatarTone(item.person.nome) === 4" [style.background-image]="item.person.foto ? 'url(' + item.person.foto + ')' : null">{{ item.person.foto ? '' : iniciais(item.person.nome) }}</span>
                      <span class="birthday-name">{{ item.person.nome }}</span>
                      <span class="birthday-vinculo">{{ vinculoLabel(item.person.vinculo) }}</span>
                      @if (menorDeIdade(item.person)) { <span class="minor-note">· menor de idade</span> }
                      <small>{{ birthdayMeta(item) }}</small>
                    </button>
                  }
                </div>
              </section>
            } @empty {
              <ko-empty-state title="Nenhum aniversariante neste período." message="Altere o período ou complete datas de nascimento nos cadastros." />
            }
          </div>
          <footer class="privacy-note"><i class="pi pi-lock" aria-hidden="true"></i><span>Consulta operacional sem ano de nascimento e sem telefone. Divulgação mais ampla depende de preferência da pessoa e nunca inclui aniversário de menores.</span></footer>
        </section>
      } @else {
        <div class="collection-controls" aria-label="Busca e filtros">
          <div class="controls-primary">
            <label class="toolbar-search collection-search">
              <i class="pi pi-search" aria-hidden="true"></i>
              <input class="search-input" type="search" placeholder="Buscar por nome ou função…" aria-label="Buscar pessoa" [value]="term()" (input)="term.set(inputValue($event)); pagina.set(0)" />
            </label>

            <div class="filter-cluster" role="group" aria-label="Filtros da listagem">
              <span class="menu-anchor">
                <button type="button" class="filter-trigger" [class.has-value]="vinculoFilter().length" (click)="toggleMenu('vinculo', $event)" [attr.aria-expanded]="openMenu() === 'vinculo'">Vínculo @if (vinculoFilter().length) { <span class="filter-count">{{ vinculoFilter().length }}</span> }<i class="pi pi-chevron-down" aria-hidden="true"></i></button>
                @if (openMenu() === 'vinculo') {
                  <div class="menu-panel filter-menu-panel" aria-label="Filtrar por vínculo" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()" tabindex="-1" [animate.enter]="'ko-enter-pop'">
                    <div class="filter-menu-head"><strong>Vínculo</strong>@if (vinculoFilter().length) { <button type="button" (click)="vinculoFilter.set([])">Limpar</button> }</div>
                    <div class="check-list">@for (item of vinculoOptions; track item.value) {<label><input type="checkbox" [checked]="vinculoFilter().includes(item.value)" (change)="toggleList(vinculoFilter, item.value)"><span>{{ item.label }}</span></label>}</div>
                  </div>
                }
              </span>

              <span class="menu-anchor">
                <button type="button" class="filter-trigger" [class.has-value]="situacaoFilter().length" (click)="toggleMenu('situacao', $event)" [attr.aria-expanded]="openMenu() === 'situacao'">Situação @if (situacaoFilter().length) { <span class="filter-count">{{ situacaoFilter().length }}</span> }<i class="pi pi-chevron-down" aria-hidden="true"></i></button>
                @if (openMenu() === 'situacao') {
                  <div class="menu-panel filter-menu-panel" aria-label="Filtrar por situação" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()" tabindex="-1" [animate.enter]="'ko-enter-pop'">
                    <div class="filter-menu-head"><strong>Situação</strong>@if (situacaoFilter().length) { <button type="button" (click)="situacaoFilter.set([])">Limpar</button> }</div>
                    <div class="check-list">@for (item of situacaoFilterOptions; track item.value) {<label><input type="checkbox" [checked]="situacaoFilter().includes(item.value)" (change)="toggleList(situacaoFilter, item.value)"><span>{{ item.label }}</span></label>}</div>
                  </div>
                }
              </span>

              <span class="menu-anchor">
                <button type="button" class="filter-trigger" [class.has-value]="pendenciaFilter().length" (click)="toggleMenu('pendencia', $event)" [attr.aria-expanded]="openMenu() === 'pendencia'">Pendências @if (pendenciaFilter().length) { <span class="filter-count">{{ pendenciaFilter().length }}</span> }<i class="pi pi-chevron-down" aria-hidden="true"></i></button>
                @if (openMenu() === 'pendencia') {
                  <div class="menu-panel filter-menu-panel" aria-label="Filtrar por pendências" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()" tabindex="-1" [animate.enter]="'ko-enter-pop'">
                    <div class="filter-menu-head"><strong>Pendências cadastrais</strong>@if (pendenciaFilter().length) { <button type="button" (click)="pendenciaFilter.set([])">Limpar</button> }</div>
                    <div class="check-list">
                      <label><input type="checkbox" [checked]="pendenciaFilter().includes('nascimento')" (change)="toggleList(pendenciaFilter, 'nascimento')"><span>Data de nascimento não informada</span></label>
                      <label><input type="checkbox" [checked]="pendenciaFilter().includes('contato')" (change)="toggleList(pendenciaFilter, 'contato')"><span>Contato não informado</span></label>
                    </div>
                  </div>
                }
              </span>

              <span class="menu-anchor">
                <button type="button" class="filter-trigger" [class.has-value]="advancedFilterCount() > 0" (click)="toggleMenu('mais', $event)" [attr.aria-expanded]="openMenu() === 'mais'">Mais filtros @if (advancedFilterCount() > 0) { <span class="filter-count">{{ advancedFilterCount() }}</span> }<i class="pi pi-chevron-down" aria-hidden="true"></i></button>
                @if (openMenu() === 'mais') {
                  <div class="menu-panel filter-menu-panel filter-menu-panel--wide" aria-label="Mais filtros" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()" tabindex="-1" [animate.enter]="'ko-enter-pop'">
                    <div class="filter-menu-head"><strong>Mais filtros</strong>@if (advancedFilterCount() > 0) { <button type="button" (click)="cargoFilter.set([]); unidadeFilter.set([])">Limpar</button> }</div>
                    <section class="filter-section">
                      <h3>Cargo ou função</h3>
                      <div class="check-list">@for (item of cargosDisponiveis(); track item) {<label><input type="checkbox" [checked]="cargoFilter().includes(item)" (change)="toggleList(cargoFilter, item)"><span>{{ item }}</span></label>} @empty {<span class="menu-empty">Nenhuma função registrada.</span>}</div>
                    </section>
                    @if (multiplasUnidades()) {
                      <section class="filter-section">
                        <h3>Igreja</h3>
                        <div class="check-list">@for (item of unidadesVisiveis(); track item.id) {<label><input type="checkbox" [checked]="unidadeFilter().includes(item.id)" (change)="toggleList(unidadeFilter, item.id)"><span>{{ item.nome }}</span></label>}</div>
                      </section>
                    }
                  </div>
                }
              </span>
            </div>
          </div>

          <div class="controls-secondary">
            <span class="menu-anchor sort-anchor">
              <button type="button" class="filter-trigger sort-trigger" (click)="toggleMenu('ordem', $event)" [attr.aria-expanded]="openMenu() === 'ordem'" aria-label="Ordenar listagem"><i class="pi pi-sort-alt" aria-hidden="true"></i><span>{{ ordemLabel() }}</span><i class="pi pi-chevron-down" aria-hidden="true"></i></button>
              @if (openMenu() === 'ordem') {
                <div class="menu-panel menu-panel--right menu-list people-menu sort-menu" role="menu" aria-label="Ordenação" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()" tabindex="-1" [animate.enter]="'ko-enter-pop'">
                  @for (item of ordemOptions; track item.value) {<button type="button" [class.is-active]="ordem() === item.value" (click)="ordem.set(item.value); closeMenus()"><span>{{ item.label }}</span>@if (ordem() === item.value) { <i class="pi pi-check" aria-hidden="true"></i> }</button>}
                </div>
              }
            </span>
            @if (resultadoTexto(); as resultado) { <span class="result-count" aria-live="polite">{{ resultado }}</span> }
          </div>
        </div>


        @if (activeChips().length) {
          <div class="active-filters people-active-filters" aria-label="Filtros ativos">
            @for (chip of activeChips(); track chip.key) { <button type="button" (click)="removeChip(chip)">{{ chip.label }} <i class="pi pi-times" aria-hidden="true"></i></button> }
            <button type="button" class="clear-filters" (click)="clearFilters()">Limpar filtros</button>
          </div>
        }

        @if (base.carregando()) {
          <div class="people-loading" aria-live="polite"><span></span><span></span><span></span><span></span><span></span></div>
        }
        <section class="people-table-wrap table-scroll" [class.is-loading]="base.carregando()" aria-label="Listagem de pessoas">
          <table class="dense-table people-table" [class.people-table--multi]="multiplasUnidades()">
            <colgroup>
              <col class="col-person"><col class="col-vinculo"><col class="col-funcao"><col class="col-situacao"><col class="col-pendencias">@if (multiplasUnidades()) {<col class="col-unidade">}<col class="col-acoes">
            </colgroup>
            <thead><tr><th>Pessoa</th><th>Vínculo</th><th>Cargo ou função</th><th>Situação</th><th>Pendências</th>@if (multiplasUnidades()) {<th>Igreja</th>}<th class="num"><span class="sr-only">Ações</span></th></tr></thead>
            <tbody>
              @for (person of visiblePeople(); track person.id) {
                <tr class="person-row" [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'" tabindex="0" (click)="selected.set(person)" (keydown.enter)="selected.set(person)">
                  <td class="cell-person">
                    <span class="person-identity">
                      <span class="avatar avatar--sm" [class.avatar--tone-1]="avatarTone(person.nome) === 1" [class.avatar--tone-2]="avatarTone(person.nome) === 2" [class.avatar--tone-3]="avatarTone(person.nome) === 3" [class.avatar--tone-4]="avatarTone(person.nome) === 4" [style.background-image]="person.foto ? 'url(' + person.foto + ')' : null">{{ person.foto ? '' : iniciais(person.nome) }}</span>
                      <span class="person-copy"><button type="button" class="person-name-button" [title]="person.nome" (click)="$event.stopPropagation(); selected.set(person)">{{ person.nome }}</button></span>
                    </span>
                  </td>
                  <td class="cell-vinculo">{{ vinculoLabel(person.vinculo) }}</td>
                  <td class="cell-funcao">@if (funcaoExibida(person) !== '—') {<span [title]="funcaoExibida(person)">{{ funcaoExibida(person) }}</span>} @else {<span class="sr-only">Sem cargo ou função</span>}</td>
                  <td class="cell-situacao"><ko-status-indicator [label]="situacaoLabel(person.situacao)" [status]="person.situacao" /></td>
                  <td class="cell-pendencias">@if (pendenciasCadastro(person).length) {<span class="pending-count" [title]="pendenciasTexto(person)">{{ pendenciaResumo(person) }}</span>} @else {<span class="sr-only">Nenhuma pendência cadastral</span>}</td>
                  @if (multiplasUnidades()) {<td class="cell-unidade" [title]="base.unitName(person.unidadeId)">{{ base.unitName(person.unidadeId) }}</td>}
                  <td class="row-actions"><button type="button" class="icon-action" aria-label="Abrir ações de {{ person.nome }}" [attr.aria-expanded]="rowActionPerson()?.id === person.id" (click)="toggleRowMenu(person, $event)"><i class="pi pi-ellipsis-h" aria-hidden="true"></i></button>@if (rowActionPerson()?.id === person.id) {<div class="menu-panel menu-panel--right row-menu menu-list people-menu" role="menu" (click)="$event.stopPropagation()" (keydown)="$event.stopPropagation()" tabindex="-1" [animate.enter]="'ko-enter-pop'"><button type="button" role="menuitem" (click)="closeMenus(); selected.set(person)"><i class="pi pi-eye" aria-hidden="true"></i><span>Visualizar ficha</span></button><button type="button" role="menuitem" (click)="closeMenus(); openEdit(person)"><i class="pi pi-pencil" aria-hidden="true"></i><span>Editar cadastro</span></button><button type="button" role="menuitem" (click)="closeMenus(); openRequestFor(person)"><i class="pi pi-file-plus" aria-hidden="true"></i><span>Iniciar solicitação/documento</span></button></div>}</td>
                </tr>
              } @empty {
                <tr><td [attr.colspan]="multiplasUnidades() ? 7 : 6">
                  @if (base.simulacao() === 'erro') {
                    <ko-empty-state title="Não foi possível carregar a listagem." message="Use a ação de tentar novamente no aviso exibido no topo da área de trabalho." />
                  } @else if (pessoas.people().length === 0 && !term() && activeChips().length === 0 && segment() === 'todas') {
                    <ko-empty-state title="Nenhuma pessoa cadastrada." message="Cadastre a primeira pessoa ou importe uma lista para começar."><ko-button label="Nova pessoa" appearance="outlined" size="small" (clicked)="openCreate()" /><ko-button label="Importar lista" appearance="text" size="small" (clicked)="openImport()" /></ko-empty-state>
                  } @else {
                    <ko-empty-state title="Nenhuma pessoa encontrada." message="Revise a busca ou limpe os filtros aplicados.">@if (activeChips().length || term() || segment() !== 'todas') {<ko-button label="Limpar filtros" appearance="outlined" size="small" (clicked)="clearFilters()" />}</ko-empty-state>
                  }
                </td></tr>
              }
            </tbody>
          </table>
        </section>
      }
    </div>
    @if (view() === 'pessoas' && totalPages() > 1) {<ko-pagination [page]="pagina()" [totalPages]="totalPages()" (pageChange)="pagina.set($event)" />}


    <ko-detail-drawer
      [visible]="selected() !== null"
      (visibleChange)="!$event && closePerson()"
      width="min(28rem, calc(100vw - 1rem))"
      [title]="drawerTitle()"
      [subtitle]="drawerSubtitle()"
      closeLabel="Fechar ficha"
      ariaLabel="Ficha da pessoa"
    >
      <span drawerIcon class="avatar avatar--lg" [style.background-image]="selectedPhoto()">{{ selectedInitials() }}</span>
      @if (selected(); as person) {
        <div class="drawer-summary"><span><ko-status-indicator [label]="situacaoLabel(person.situacao)" [status]="person.situacao" /></span><span>{{ vinculoLabel(person.vinculo) }}</span>@if (funcaoExibida(person) !== '—') {<span>{{ funcaoExibida(person) }}</span>}</div>
        <section class="drawer-section"><h3>Dados cadastrais</h3><dl><div><dt>Nascimento</dt><dd [class.is-empty]="!person.nascimento">{{ person.nascimento ? dataBr(person.nascimento) : 'Não informada' }}</dd></div><div><dt>Telefone</dt><dd [class.is-empty]="!person.telefone">{{ person.telefone || 'Não informado' }}</dd></div><div><dt>E-mail</dt><dd [class.is-empty]="!person.email">{{ person.email || 'Não informado' }}</dd></div><div><dt>CPF</dt><dd [class.is-empty]="!person.cpf">{{ person.cpf ? mascararCpf(person.cpf) : 'Não informado' }}</dd></div><div><dt>Início do vínculo</dt><dd [class.is-empty]="!person.dataAdmissao">{{ person.dataAdmissao ? dataBr(person.dataAdmissao) : 'Não informado' }}</dd></div><div><dt>Código legado</dt><dd [class.is-empty]="!person.codigoLegado">{{ person.codigoLegado ?? 'Sem código legado' }}</dd></div></dl>@if (pendenciasCadastro(person).length) {<p class="drawer-pending"><i class="pi pi-exclamation-circle"></i>{{ pendenciasTexto(person) }}</p>}</section>
        <div class="drawer-actions"><ko-button label="Editar cadastro" appearance="outlined" size="small" (clicked)="openEdit(person)" /><ko-button label="Iniciar solicitação/documento" size="small" (clicked)="openRequestFor(person)" /></div>
        <section class="drawer-section"><h3>Solicitações</h3>@for (request of requestsOf(person); track request.id) {<p class="drawer-line"><span class="meta">{{ request.id }}</span>{{ request.tipo }} <ko-status-indicator [label]="requestStatusLabel(request.status)" [status]="request.status" /></p>} @empty {<p class="muted">Nenhuma solicitação vinculada.</p>}</section>
        <section class="drawer-section"><h3>Movimentações do rol</h3>@for (movement of movementsOf(person); track movement.id) {<p class="drawer-line"><span class="meta">{{ movement.id }}</span>{{ movement.tipo }}<small>{{ movement.data | date:'dd/MM/yyyy' }} · {{ movement.autoridade }}</small></p>} @empty {<p class="muted">Nenhuma movimentação registrada.</p>}</section>
        <section class="drawer-section"><h3>Documentos</h3>@for (doc of documentsOf(person); track doc.id) {<p class="drawer-line"><span class="meta">{{ doc.id }}</span>{{ doc.tipo }} <ko-status-indicator [label]="documentStatusLabel(doc.status)" [status]="doc.status" /></p>} @empty {<p class="muted">Nenhum documento vinculado.</p>}</section>
      }
    </ko-detail-drawer>

    <ko-dialog header="Nova solicitação" [(visible)]="requestOpen" size="lg">
      @if (requestPerson(); as person) {
        <form #requestFormRef [formGroup]="requestForm" (ngSubmit)="submitRequest()" class="form-grid">
          <p class="form-wide"><strong>{{ person.nome }}</strong> · {{ base.unitName(person.unidadeId) }}<br><small class="muted">A solicitação entra como pendente e fica visível para secretaria setorial e pastor/dirigente autorizado.</small></p>
          <div class="field">
            <label for="request-type">Tipo de trâmite</label>
            <p-select inputId="request-type" [options]="requestTypes" formControlName="tipo" appendTo="body" />
          </div>
          @if ((requestForm.controls.tipo.value === 'Carta de transferência' || requestForm.controls.tipo.value === 'Carta de mudança')) {
            <div class="field">
              <label for="request-destino">Unidade de destino</label>
              <p-select inputId="request-destino" [options]="destinoOptions()" optionLabel="nome" optionValue="id" formControlName="destinoId" placeholder="Selecione a igreja de destino…" appendTo="body" />
              @if (destinoMissing()) { <small class="field-error">Transferência exige unidade de destino.</small> }
            </div>
          }
          <div class="field form-wide">
            <label for="request-detail">Detalhe ou justificativa</label>
            <textarea id="request-detail" formControlName="detalhe" rows="3"></textarea>
            @if (requestForm.controls.detalhe.touched && requestForm.controls.detalhe.invalid) { <small class="field-error">Descreva o motivo com ao menos 10 caracteres.</small> }
          </div>
          <p class="muted form-wide">Tipos documentais emitem documento somente após aprovação autorizada. Cartas de transferência/mudança passam por <strong>aprovação da origem</strong> e depois <strong>aceite do destino</strong>; o vínculo só muda na segunda etapa.</p>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Abrir solicitação" [disabled]="requestForm.invalid" (clicked)="requestFormRef.requestSubmit()" />
        </ng-template>
      }
    </ko-dialog>

    <ko-dialog header="Importar pessoas" [(visible)]="importOpen" size="xl">
      <div class="form-grid">
        <p class="form-wide muted">Cole uma lista no formato <span class="meta">Nome; telefone</span>, uma pessoa por linha. A prévia aponta duplicados por nome exato, mas homônimos podem ser pessoas diferentes. Duplicados ficam fora da importação por padrão; revise linha a linha para incluir um homônimo como pessoa distinta.</p>
        <div class="field form-wide">
          <label for="import-paste">Lista de pessoas</label>
          <textarea id="import-paste" rows="5" [value]="importText()" (input)="parseImport(inputValue($event))" placeholder="Mariana Souza; (11) 98812-3401&#10;Felipe Oliveira; (11) 97745-2208"></textarea>
        </div>
        <div class="field">
          <label for="import-unit">Unidade de destino</label>
          <p-select inputId="import-unit" [options]="operationalUnits()" optionLabel="nome" optionValue="id" [ngModel]="importUnit()" (ngModelChange)="importUnit.set($event)" appendTo="body" />
        </div>
        <div class="field">
          <span class="field-label">Resumo da prévia</span>
          <p class="import-summary">
            <strong>{{ importValid().length }}</strong> válidas ·
            <strong>{{ importRows().filter(r => r.problema === 'duplicado').length }}</strong> duplicadas ·
            <strong>{{ importRows().filter(r => r.problema === 'inválido').length }}</strong> inválidas
          </p>
        </div>
        @if (importRows().length > 0) {
          <div class="form-wide import-preview table-scroll">
            <table class="dense-table">
              <thead><tr><th>Linha</th><th>Nome</th><th>Telefone</th><th>Situação</th></tr></thead>
              <tbody>
                @for (row of importRows(); track row.linha) {
                  <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                    <td class="meta">{{ row.linha }}</td>
                    <td>{{ row.nome || '—' }}</td>
                    <td class="meta">{{ row.telefone || '—' }}</td>
                    <td>
                      <ko-status-indicator [label]="importRowLabel(row)" [tone]="importRowTone(row)" />
                      @if (row.problema === 'duplicado') {
                        <button type="button" class="import-review" (click)="toggleImportRow(row.linha)">{{ row.incluir ? 'não importar' : 'importar como pessoa distinta' }}</button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
        <ng-template koDialogActions>
          <ko-button label="Confirmar importação" [disabled]="importValid().length === 0" (clicked)="submitImport()" />
        </ng-template>
      </div>
    </ko-dialog>

    <ko-dialog [header]="editingId() ? 'Editar dados cadastrais' : 'Nova pessoa'" [(visible)]="newOpen" size="lg">
      @if (dedupCandidatos(); as candidatos) {
        <div class="form-grid">
          <p class="form-wide"><strong>Possível cadastro já existente.</strong> Antes de gravar, confira se a pessoa já está cadastrada — duplicar cadastro fragmenta histórico, solicitações e movimentações do rol.</p>
          @for (candidato of candidatos; track candidato.id) {
            <p class="ficha-line form-wide">
              <span class="avatar avatar--sm" [style.background-image]="candidato.foto ? 'url(' + candidato.foto + ')' : null">{{ candidato.foto ? '' : iniciais(candidato.nome) }}</span>
              <span><strong>{{ candidato.nome }}</strong> <span class="meta">{{ candidato.id }}</span><br>
              <small class="muted">{{ base.unitName(candidato.unidadeId) }}@if (candidato.nascimento) { · nasc. {{ diaMes(candidato.nascimento) }} } · {{ motivoDedup(candidato) }}</small></span>
              <ko-button label="Abrir ficha" appearance="text" size="small" (clicked)="abrirExistente(candidato)" />
            </p>
          }
          <div class="form-wide header-actions">
            <ko-button label="Voltar e revisar" appearance="text" (clicked)="dedupCandidatos.set(null)" />
            <ko-button label="Não é a mesma pessoa — cadastrar" severity="danger" appearance="outlined" (clicked)="confirmarNovoMesmoAssim()" />
          </div>
        </div>
      } @else {
        <form #pessoaFormRef [formGroup]="form" (ngSubmit)="submitNewPerson()" class="form-grid">
          <div class="field form-wide foto-field">
            <span class="avatar avatar--lg" [style.background-image]="fotoPreview() ? 'url(' + fotoPreview() + ')' : null">@if (!fotoPreview()) { @if (form.controls.nome.value) {<span>{{ iniciais(form.controls.nome.value) }}</span>} @else {<i class="pi pi-user" aria-hidden="true"></i>} }</span>
            <span>
              <label for="person-foto" class="field-label">Foto cadastral</label>
              <input id="person-foto" type="file" accept="image/*" (change)="fotoSelecionada($event)" />
              <small class="muted">Uso interno da secretaria — identificação e carteira de membro. Não aparece em listas comemorativas.</small>
              @if (fotoPreview()) { <button type="button" class="import-review" (click)="fotoPreview.set(null)">remover foto</button> }
            </span>
          </div>
          <div class="field form-wide">
            <label for="person-nome">Nome completo</label>
            <input id="person-nome" formControlName="nome" autocomplete="off" />
            @if (form.controls.nome.touched && form.controls.nome.errors?.['required']) { <small class="field-error">Informe o nome completo.</small> }
            @if (form.controls.nome.touched && form.controls.nome.errors?.['nomeIncompleto']) { <small class="field-error">Informe nome e sobrenome.</small> }
          </div>
          <div class="field">
            <label for="person-vinculo">Categoria de vínculo</label>
            <p-select inputId="person-vinculo" [options]="vinculoOptions" optionLabel="label" optionValue="value" formControlName="vinculo" appendTo="body" />
          </div>
          <div class="field">
            <label for="person-inicio">Início do vínculo</label>
            <input id="person-inicio" type="date" formControlName="dataAdmissao" />
            @if (form.controls.dataAdmissao.touched && form.controls.dataAdmissao.invalid) { <small class="field-error">Confira a data de início do vínculo.</small> }
          </div>
          <div class="field">
            <label for="person-unit">Unidade</label>
            <p-select inputId="person-unit" [options]="operationalUnits()" optionLabel="nome" optionValue="id" formControlName="unidadeId" appendTo="body" />
          </div>
          <div class="field">
            <label for="person-nascimento">Data de nascimento</label>
            <input id="person-nascimento" type="date" formControlName="nascimento" />
          </div>
          <div class="field">
            <label for="person-telefone">Telefone</label>
            <input id="person-telefone" formControlName="telefone" autocomplete="off" />
          </div>
          <div class="field">
            <label for="person-email">E-mail</label>
            <input id="person-email" type="email" formControlName="email" autocomplete="off" />
            @if (form.controls.email.touched && form.controls.email.invalid) { <small class="field-error">Confira o endereço de e-mail.</small> }
          </div>
          <div class="field">
            <label for="person-cpf">CPF (opcional)</label>
            <input id="person-cpf" formControlName="cpf" autocomplete="off" placeholder="somente números" />
            @if (form.controls.cpf.touched && form.controls.cpf.invalid) { <small class="field-error">Confira os números digitados — este CPF não é válido.</small> }
          </div>
          <p class="muted form-wide">Telefone, e-mail e nascimento são opcionais no cadastro inicial, mas alimentam aniversariantes, contato e deduplicação — cadastros incompletos entram no relatório de pendências cadastrais. A pessoa entra com situação ativa.</p>
        </form>
        <ng-template koDialogActions>
          <ko-button [label]="editingId() ? 'Salvar alterações' : 'Cadastrar pessoa'" [disabled]="form.invalid" (clicked)="pessoaFormRef.requestSubmit()" />
        </ng-template>
      }
    </ko-dialog>
  `,
  styles: [`
    .people-shell{overflow:visible;border:1px solid color-mix(in srgb,var(--color-border-subtle) 72%,transparent);border-radius:var(--radius-card);background:var(--color-surface-canvas);box-shadow:var(--shadow-card-proposed)}
    .shell-nav{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:0 12px 0 1px;border-bottom:1px solid var(--hairline);border-radius:calc(var(--radius-card) - 1px) calc(var(--radius-card) - 1px) 0 0;background:linear-gradient(180deg,color-mix(in srgb,var(--color-surface-muted) 48%,var(--color-surface-canvas)),var(--color-surface-canvas))}
    .shell-nav ko-view-tabs{display:block;flex:0 1 auto;padding:0;background:transparent}
    .review-filter{display:inline-flex;height:29px;align-items:center;gap:6px;padding:0 9px;border:0;border-radius:8px;background:transparent;color:var(--color-text-secondary);font:inherit;font-size:12px;font-weight:650;white-space:nowrap;cursor:pointer;transition:color var(--motion-duration-fast) var(--motion-ease-standard),background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .review-filter i{width:6px;height:6px;border-radius:50%;background:color-mix(in srgb,var(--color-text-tertiary) 45%,transparent)}
    .review-filter span{color:var(--color-text-tertiary);font-size:10.5px;font-variant-numeric:tabular-nums slashed-zero}
    .review-filter:hover{background:color-mix(in srgb,var(--color-text-primary) 4%,transparent);color:var(--color-text-primary)}
    .review-filter.is-active{color:color-mix(in srgb,var(--color-status-warning) 38%,var(--color-text-primary));background:color-mix(in srgb,var(--warm-soft) 84%,var(--color-surface-canvas))}
    .review-filter.is-active i{background:color-mix(in srgb,var(--color-status-warning) 72%,var(--color-text-primary))}
    .people-active-filters{margin:0;padding:7px 14px;border-bottom:1px solid var(--hairline);background:color-mix(in srgb,var(--color-surface-muted) 24%,var(--color-surface-canvas))}
    .people-active-filters > button:not(.clear-filters){min-height:25px;border-radius:6px;background:color-mix(in srgb,var(--accent-softer) 74%,var(--color-surface-canvas));border-color:color-mix(in srgb,var(--color-brand-primary) 18%,transparent);color:var(--color-brand-primary-strong);font-size:11.5px}
    .header-menu-anchor{display:inline-flex}
    .admin-menu-trigger{height:36px;padding:0 8px;color:var(--color-text-secondary);font-family:var(--font-family-display);font-size:12.5px;font-weight:650;letter-spacing:-.002em}
    .admin-menu-trigger .pi{font-size:10px;color:var(--color-text-tertiary);transition:transform var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .admin-menu-trigger[aria-expanded='true']{color:var(--color-brand-primary-strong);background:var(--accent-softer)}
    .admin-menu-trigger[aria-expanded='true'] .pi{transform:rotate(180deg);color:var(--color-brand-primary)}
    .people-menu{min-width:214px;padding:5px}
    .people-menu button,.people-menu a{min-height:33px;padding:6px 8px;justify-content:flex-start;font-size:12.5px;font-weight:650}
    .people-menu button i,.people-menu a i{width:15px;color:var(--color-text-tertiary);font-size:12px;text-align:center}
    .people-menu button:hover i,.people-menu a:hover i{color:var(--color-brand-primary)}
    .people-menu .pi-check{margin-left:auto;color:var(--color-brand-primary);font-size:11px}
    .people-table-wrap{overflow:visible;border:0;background:transparent}
    .people-table{table-layout:fixed;font-size:13px}
    .people-table th,.people-table td{padding-right:12px;padding-left:12px;overflow:hidden;text-overflow:ellipsis}
    .people-table th:first-child,.people-table td:first-child{padding-left:14px}
    .people-table th:last-child,.people-table td:last-child{padding-right:9px}
    .people-table thead th{top:calc(var(--shell-topbar-height) - 1px);z-index:3;padding-top:9px;padding-bottom:9px;background:var(--color-surface-canvas);border-bottom:1px solid var(--hairline-strong);color:var(--color-text-tertiary);font-size:11.5px;font-weight:700;letter-spacing:.014em}
    .people-table tbody tr{cursor:pointer}
    .people-table tbody tr:hover{background:color-mix(in srgb,var(--color-brand-primary) 2.4%,var(--color-surface-canvas))}
    .people-table tbody tr:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px;background:color-mix(in srgb,var(--color-brand-primary) 3%,var(--color-surface-canvas))}
    .people-table tbody td{padding-top:7px;padding-bottom:7px;border-bottom-color:color-mix(in srgb,var(--hairline) 55%,transparent);font-size:13px}
    .people-table tbody tr:last-child td{border-bottom:0}
    .col-person{width:24%}.col-vinculo{width:16%}.col-funcao{width:18%}.col-situacao{width:13%}.col-pendencias{width:19%}.col-acoes{width:58px}
    .people-table--multi .col-person{width:22%}.people-table--multi .col-vinculo{width:11%}.people-table--multi .col-funcao{width:15%}.people-table--multi .col-situacao{width:12%}.people-table--multi .col-pendencias{width:16%}.people-table--multi .col-unidade{width:18%}
    .cell-vinculo{color:var(--color-text-secondary);font-weight:600;white-space:nowrap}
    .cell-funcao,.cell-unidade{color:var(--color-text-primary);font-weight:500;white-space:nowrap}
    .cell-funcao span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .cell-situacao,.cell-pendencias{white-space:nowrap}
    .person-identity{display:flex;min-width:0;align-items:center;gap:10px}
    .person-copy{display:grid;min-width:0;line-height:1.25}
    .person-name-button{display:block;max-width:100%;margin:0;padding:1px 0;border:0;background:transparent;color:var(--color-text-primary);font:inherit;font-family:var(--font-family-display);font-size:13px;font-weight:650;letter-spacing:-.008em;text-align:left;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;cursor:pointer;transition:color var(--motion-duration-fast) var(--motion-ease-standard)}
    .person-row:hover .person-name-button,.person-name-button:hover{color:var(--color-brand-primary-strong)}
    .person-name-button:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px;border-radius:3px}
    .avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:50%;background-color:color-mix(in srgb,var(--color-brand-primary) 11%,var(--color-surface-canvas));background-position:center;background-size:cover;color:var(--color-brand-primary-strong);font-weight:700;text-transform:uppercase;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-brand-primary) 10%,transparent)}
    .avatar--tone-1{background-color:color-mix(in srgb,var(--color-brand-accent) 13%,var(--color-surface-canvas));color:color-mix(in srgb,var(--color-brand-accent) 58%,var(--color-text-primary));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-brand-accent) 12%,transparent)}
    .avatar--tone-2{background-color:color-mix(in srgb,var(--color-brand-primary-strong) 12%,var(--color-surface-canvas));color:var(--color-brand-primary-strong);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-brand-primary-strong) 10%,transparent)}
    .avatar--tone-3{background-color:color-mix(in srgb,var(--color-brand-primary) 7%,var(--color-surface-canvas));color:color-mix(in srgb,var(--color-brand-primary-strong) 78%,var(--color-text-secondary));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-brand-primary) 7%,transparent)}
    .avatar--tone-4{background-color:color-mix(in srgb,var(--color-text-primary) 6%,var(--color-surface-canvas));color:var(--color-text-secondary);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--color-text-primary) 6%,transparent)}
    .avatar--sm{width:32px;height:32px;font-size:10.5px;letter-spacing:.015em}
    .avatar--lg{width:56px;height:56px;font-size:18px}
    .pending-count{display:inline-flex;align-items:center;gap:6px;color:color-mix(in srgb,var(--color-status-warning) 36%,var(--color-text-primary));font-size:12px;font-weight:650;white-space:nowrap}
    .pending-count::before{content:'';width:6px;height:6px;flex:0 0 auto;border-radius:50%;background:color-mix(in srgb,var(--color-status-warning) 78%,var(--color-text-primary))}
    .icon-action{display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--color-text-secondary);font-size:14px;cursor:pointer;transition:color var(--motion-duration-fast) var(--motion-ease-standard),background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .icon-action:hover,.icon-action:focus-visible,.icon-action[aria-expanded='true']{color:var(--color-text-primary);background:color-mix(in srgb,var(--color-text-primary) 5%,transparent)}
    .icon-action:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .row-actions{position:relative;text-align:right;white-space:nowrap}
    .people-table td.row-actions{overflow:visible}
    .row-menu{top:calc(100% - 2px);z-index:20}
    .people-loading{display:grid;gap:1px;overflow:hidden;border-top:0;background:var(--hairline)}
    .people-loading span{height:47px;background:linear-gradient(90deg,var(--color-surface-canvas),var(--color-surface-muted),var(--color-surface-canvas));animation:ko-loading-sheen 1.4s var(--motion-ease-standard) infinite}
    .people-table-wrap.is-loading{display:none}
    @keyframes ko-loading-sheen{0%{opacity:.55}50%{opacity:1}100%{opacity:.55}}
    .birthday-view{min-height:280px}
    .birthday-head{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:15px 16px 13px;border-bottom:1px solid var(--hairline)}
    .birthday-heading h2{margin:0;color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:17px;font-weight:650;letter-spacing:-.016em;line-height:1.2}
    .birthday-heading p{margin:4px 0 0;color:var(--color-text-tertiary);font-size:12px;font-weight:600;font-variant-numeric:tabular-nums slashed-zero}
    .section-actions{display:flex;align-items:center;gap:8px}
    .scope-switch{display:inline-flex;gap:1px;padding:2px;border-radius:10px;background:color-mix(in srgb,var(--color-text-primary) 4%,transparent)}
    .scope-switch button{height:32px;padding:0 10px;border:0;border-radius:7px;background:transparent;color:var(--color-text-secondary);font:inherit;font-size:12px;font-weight:650;cursor:pointer;transition:color var(--motion-duration-fast) var(--motion-ease-standard),background-color var(--motion-duration-fast) var(--motion-ease-standard),box-shadow var(--motion-duration-fast) var(--motion-ease-standard)}
    .scope-switch button.is-active{color:var(--color-brand-primary-strong);background:var(--color-surface-canvas);box-shadow:0 1px 2px color-mix(in srgb,var(--color-surface-inverse) 7%,transparent)}
    .birthday-groups{display:grid;padding:2px 0 5px}
    .birthday-group{display:grid;grid-template-columns:124px minmax(0,1fr);border-top:1px solid color-mix(in srgb,var(--hairline) 54%,transparent)}
    .birthday-group:first-child{border-top:0}
    .birthday-date{padding:15px 12px 12px 16px}
    .birthday-date strong{display:block;color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:20px;font-weight:650;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums slashed-zero}
    .birthday-date span{display:block;margin-top:3px;color:var(--color-text-secondary);font-size:11.5px;font-weight:700;letter-spacing:.012em}
    .birthday-date small{display:block;margin-top:5px;color:var(--color-text-tertiary);font-size:10.5px;font-weight:650;line-height:1.25}
    .birthday-date .week-tag{margin-top:2px;color:color-mix(in srgb,var(--color-brand-accent) 50%,var(--color-text-secondary))}
    .birthday-group--week .birthday-date{background:color-mix(in srgb,var(--warm-soft) 34%,transparent)}
    .birthday-people{min-width:0;padding:3px 0}
    .birthday-person{display:flex;width:100%;min-height:41px;align-items:center;gap:10px;padding:5px 16px 5px 10px;border:0;background:transparent;color:inherit;text-align:left;font-size:13px;cursor:pointer;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .birthday-person:hover{background:color-mix(in srgb,var(--color-brand-primary) 2.4%,transparent)}
    .birthday-person:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px}
    .birthday-person .avatar--sm{width:30px;height:30px;font-size:10px}
    .birthday-name{overflow:hidden;color:var(--color-text-primary);font-family:var(--font-family-display);font-weight:600;letter-spacing:-.006em;text-overflow:ellipsis;white-space:nowrap}
    .birthday-person small{margin-left:auto;color:var(--color-text-tertiary);font-size:11.5px;font-weight:600;white-space:nowrap}
    .birthday-vinculo{color:var(--color-text-tertiary);font-size:11.5px;font-weight:600;white-space:nowrap}
    .minor-note{color:var(--color-text-tertiary);font-size:11px;font-weight:650}
    .privacy-note{display:flex;gap:8px;margin:0;padding:10px 16px 12px;border-top:1px solid var(--hairline);color:var(--color-text-tertiary);font-size:11.5px;line-height:1.45}
    .privacy-note .pi{margin-top:2px;font-size:11px}
    .drawer-summary{display:flex;gap:6px;margin:13px 0 16px;flex-wrap:wrap;color:var(--color-text-secondary);font-size:12px;font-weight:650}
    .drawer-summary span{display:inline-flex;align-items:center;gap:6px;padding:4px 7px;border-radius:7px;background:var(--color-surface-muted)}
    .status-dot{width:7px;height:7px;border-radius:50%;background:var(--color-status-success)}
    .drawer-pending{display:flex;gap:7px;margin:12px 0 0;color:color-mix(in srgb,var(--color-status-warning) 45%,var(--color-text-primary));font-size:12px;font-weight:650}
    .import-review{display:block;margin-top:3px;border:0;background:transparent;padding:0;color:var(--color-brand-primary-strong);font-size:11px;font-weight:700;cursor:pointer;text-decoration:underline}
    .ficha-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .ficha-section h3{margin:0 0 var(--space-2);font-size:13px}
    .ficha-line{display:flex;align-items:center;gap:var(--space-2);margin:0 0 4px;font-size:13px}
    .foto-field{display:flex;align-items:center;gap:var(--space-3)}
    .foto-field input[type=file]{font-size:12px}
    @media (max-width:1100px){
      .collection-controls{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;column-gap:10px;row-gap:8px}
      .controls-primary,.controls-secondary{display:contents}
      .collection-search{grid-column:1;grid-row:1;width:auto;max-width:none;flex:none}
      .filter-cluster{grid-column:1;grid-row:2;width:max-content;max-width:100%;overflow-x:auto}
      .sort-anchor{grid-column:2;grid-row:1;align-self:center}
      .collection-controls .result-count{grid-column:2;grid-row:2;align-self:center;margin-left:0}
      .people-table th,.people-table td{padding-right:8px;padding-left:8px}
      .people-table th:first-child,.people-table td:first-child{padding-left:10px}
      .people-table .col-person{width:25%}.people-table .col-vinculo{width:18%}.people-table .col-funcao{width:16%}.people-table .col-pendencias{width:18%}
    }
    @media (max-width:900px){.shell-nav{align-items:flex-start;flex-direction:column;gap:0;padding-right:12px}.shell-nav .segment-strip{width:100%;padding:5px 0 7px;overflow-x:auto}.shell-nav .segmented-control,.shell-nav .review-filter{flex:0 0 auto}.shell-nav .review-filter{margin-left:0}.people-table-wrap{overflow-x:auto}.people-table{min-width:780px}.people-table thead th{top:0}.filter-cluster{max-width:100%;overflow-x:auto;scrollbar-width:none}.filter-cluster::-webkit-scrollbar{display:none}}
    @media (max-width:820px){
      .collection-controls{padding:10px 12px}.controls-primary{align-items:stretch;flex-direction:column}.collection-search{width:100%;flex:none}.filter-cluster{align-self:flex-start}.segment-strip{gap:8px}.review-filter{padding-right:4px}.people-active-filters{padding:7px 12px}.people-table{min-width:0}
      .people-table,.people-table tbody,.people-table tr,.people-table td{display:block;width:100%}
      .people-table colgroup,.people-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
      .people-table tbody tr{display:flex;align-items:center;flex-wrap:wrap;column-gap:10px;padding:9px 13px;border-bottom:1px solid var(--hairline)}
      .people-table tbody tr:last-child{border-bottom:0}
      .people-table tbody td{width:auto;padding:0;border-bottom:0}
      .people-table td.cell-person{order:1;flex:1 1 100%;min-width:0}
      .people-table td.cell-vinculo{order:2;flex:0 1 auto;margin-top:6px;margin-left:42px;color:var(--color-text-secondary);font-size:12px}
      .people-table td.cell-situacao{order:3;flex:0 0 auto;margin-top:6px;font-size:12px}
      .people-table td.cell-pendencias{order:4;flex:0 1 auto;margin-top:6px;margin-left:auto;font-size:12px}
      .people-table td.cell-pendencias:not(:has(.pending-count)){display:none}
      .people-table td.cell-funcao,.people-table td.cell-unidade,.people-table td.row-actions{display:none}
      .birthday-head{align-items:stretch;flex-direction:column;padding:14px 13px}.section-actions{justify-content:space-between}.birthday-group{grid-template-columns:88px minmax(0,1fr)}.birthday-date{padding:13px 9px 10px 13px}.birthday-person{padding:6px 12px 6px 8px}.privacy-note{padding:10px 13px 12px}
    }
    @media (max-width:767px){
      .admin-menu-trigger{height:44px;margin-left:-8px}
    }
    @media (hover:none),(pointer:coarse){
      .admin-menu-trigger{height:44px}
    }
    @media (max-width:600px){
      .sort-anchor{justify-self:end}
      .sort-trigger{width:36px;padding:0;justify-content:center}
      .sort-trigger>span,.sort-trigger .pi-chevron-down{display:none}
      .sort-trigger .pi-sort-alt{font-size:12px}
      .filter-cluster{grid-column:1/-1;grid-row:2;width:max-content;max-width:100%}
      .filter-cluster .filter-trigger{gap:6px;padding-right:7px;padding-left:7px}
      .collection-controls .result-count{grid-column:1/-1;grid-row:3;justify-self:end}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PessoasPage {
  readonly inputValue = inputValue;
  readonly pluralizar = pluralizar;
  readonly base = inject(GestaoBaseRepository);
  readonly documentos = inject(DocumentosRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly context = inject(AppContextService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly MOCK_TODAY = MOCK_TODAY;
  readonly mascararCpf = mascararCpf;
  readonly vinculoOptions = VINCULO_OPTIONS;
  readonly fimDaSemana = somarDias(MOCK_TODAY, 6);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const view = params.get('view');
      this.view.set(view === 'aniversariantes' ? 'aniversariantes' : 'pessoas');
      this.term.set(params.get('q') ?? '');

      const segment = params.get('segmento');
      this.segment.set(segment === 'membros' || segment === 'congregados' || segment === 'candidatos' ? segment : 'todas');
      const situacoes = arrayQueryParam(params.get('situacao')).filter((item): item is Person['situacao'] => this.situacaoOptions.some(option => option.value === item));
      this.reviewOnly.set(params.get('revisao') === '1' || segment === 'revisao' || situacoes.includes('em-revisao'));
      this.vinculoFilter.set(arrayQueryParam(params.get('vinculo')).filter((item): item is VinculoPessoa => VINCULO_OPTIONS.some(option => option.value === item)));
      this.cargoFilter.set(arrayQueryParam(params.get('cargo')));
      this.situacaoFilter.set(situacoes.filter(item => item !== 'em-revisao'));
      this.pendenciaFilter.set(arrayQueryParam(params.get('pendencia')).filter((item): item is 'nascimento' | 'contato' => item === 'nascimento' || item === 'contato'));
      if (params.get('completude') === 'pendente' && this.pendenciaFilter().length === 0) this.pendenciaFilter.set(['nascimento', 'contato']);
      this.unidadeFilter.set(arrayQueryParam(params.get('unidade')));

      const ordem = params.get('ordem');
      this.ordem.set(ordem === 'nome-desc' || ordem === 'atualizacao-desc' ? ordem : 'nome-asc');
      this.pagina.set(pageQueryParam(params.get('pagina')));

      if (params.get('acao') === 'nova' && !this.newOpen()) this.openCreate();
      const id = params.get('pessoa');
      if (!id) return;
      const person = this.pessoas.people().find(item => item.id === id);
      if (person) this.selected.set(person);
    });

    syncQueryState(this.route, this.router, () => ({
      view: this.view() === 'pessoas' ? null : this.view(),
      q: this.term().trim() || null,
      segmento: this.segment() === 'todas' ? null : this.segment(),
      revisao: this.reviewOnly() ? '1' : null,
      vinculo: arrayQueryValue(this.vinculoFilter()),
      cargo: arrayQueryValue(this.cargoFilter()),
      situacao: arrayQueryValue(this.situacaoFilter()),
      pendencia: arrayQueryValue(this.pendenciaFilter()),
      completude: null,
      unidade: arrayQueryValue(this.unidadeFilter()),
      ordem: this.ordem() === 'nome-asc' ? null : this.ordem(),
      pagina: pageQueryValue(this.pagina())
    }));
  }
  readonly term = signal('');
  readonly selected = signal<Person | null>(null);
  protected readonly drawerTitle = computed(() => this.selected()?.nome ?? 'Ficha da pessoa');
  protected readonly drawerSubtitle = computed(() => {
    const person = this.selected();
    return person ? this.base.unitName(person.unidadeId) : '';
  });
  protected readonly selectedPhoto = computed(() => {
    const foto = this.selected()?.foto;
    return foto ? `url(${foto})` : null;
  });
  protected readonly selectedInitials = computed(() => {
    const person = this.selected();
    return !person || person.foto ? '' : this.iniciais(person.nome);
  });
  readonly newOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly fotoPreview = signal<string | null>(null);
  readonly dedupCandidatos = signal<Person[] | null>(null);
  readonly requestOpen = signal(false);
  readonly requestPerson = signal<Person | null>(null);
  readonly requestTypes = [...REQUEST_TYPES];
  readonly form = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, nomeCompletoValidator] }),
    vinculo: new FormControl<VinculoPessoa>('membro', { nonNullable: true, validators: [Validators.required] }),
    dataAdmissao: new FormControl(MOCK_TODAY, { nonNullable: true, validators: [Validators.required] }),
    unidadeId: new FormControl(this.defaultOperationalUnit(), { nonNullable: true, validators: [Validators.required] }),
    nascimento: new FormControl('', { nonNullable: true }),
    telefone: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.email] }),
    cpf: new FormControl('', { nonNullable: true, validators: [cpfOpcionalValidator] })
  });
  readonly requestForm = new FormGroup({
    tipo: new FormControl<string>(REQUEST_TYPES[0], { nonNullable: true, validators: [Validators.required] }),
    destinoId: new FormControl('', { nonNullable: true }),
    detalhe: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10)] })
  });
  readonly importOpen = signal(false);
  readonly importText = signal('');
  readonly importUnit = signal(this.defaultOperationalUnit());
  readonly importRows = signal<{ linha: number; nome: string; telefone: string; problema?: 'duplicado' | 'inválido'; incluir?: boolean }[]>([]);

  readonly view = signal<'pessoas' | 'aniversariantes'>('pessoas');
  readonly birthdayScope = signal<'semana' | 'mes'>('mes');
  readonly segment = signal<'todas' | 'membros' | 'congregados' | 'candidatos'>('todas');
  readonly reviewOnly = signal(false);
  readonly vinculoFilter = signal<VinculoPessoa[]>([]);
  readonly cargoFilter = signal<string[]>([]);
  readonly situacaoFilter = signal<Person['situacao'][]>([]);
  readonly pendenciaFilter = signal<('nascimento' | 'contato')[]>([]);
  readonly unidadeFilter = signal<string[]>([]);
  readonly ordem = signal<'nome-asc' | 'nome-desc' | 'atualizacao-desc'>('nome-asc');
  readonly pagina = signal(0);
  readonly rowActionPerson = signal<Person | null>(null);
  readonly openMenu = signal<string | null>(null);
  readonly pageSize = 50;
  readonly situacaoOptions: { value: Person['situacao']; label: string }[] = [
    { value: 'ativo', label: 'Ativo' }, { value: 'em-revisao', label: 'Em revisão' }, { value: 'afastado', label: 'Afastado' },
    { value: 'transferido', label: 'Transferido' }, { value: 'falecido', label: 'Falecido' }, { value: 'excluido', label: 'Excluído' }
  ];
  readonly situacaoFilterOptions = this.situacaoOptions.filter(item => item.value !== 'em-revisao');
  readonly ordemOptions = [
    { value: 'nome-asc' as const, label: 'Nome A–Z' },
    { value: 'nome-desc' as const, label: 'Nome Z–A' },
    { value: 'atualizacao-desc' as const, label: 'Atualizadas recentemente' }
  ];

  readonly filtered = computed(() => {
    const term = this.term().toLowerCase().trim();
    const people = this.pessoas.people().filter(person => {
      if (this.segment() === 'membros' && person.vinculo !== 'membro') return false;
      if (this.segment() === 'congregados' && person.vinculo !== 'congregado') return false;
      if (this.segment() === 'candidatos' && person.vinculo !== 'candidato-batismo') return false;
      if (this.reviewOnly() && person.situacao !== 'em-revisao') return false;
      if (this.vinculoFilter().length && !this.vinculoFilter().includes(person.vinculo)) return false;
      if (this.cargoFilter().length && !this.cargoFilter().includes(person.papel)) return false;
      if (this.situacaoFilter().length && !this.situacaoFilter().includes(person.situacao)) return false;
      if (this.unidadeFilter().length && !this.unidadeFilter().includes(person.unidadeId)) return false;
      if (this.pendenciaFilter().length) {
        const semNascimento = !person.nascimento;
        const semContato = !person.telefone && !person.email;
        const corresponde = (this.pendenciaFilter().includes('nascimento') && semNascimento) || (this.pendenciaFilter().includes('contato') && semContato);
        if (!corresponde) return false;
      }
      return !term || [person.nome, person.papel, this.vinculoLabel(person.vinculo), this.base.unitName(person.unidadeId)].join(' ').toLowerCase().includes(term);
    });
    const direction = this.ordem() === 'nome-desc' ? -1 : 1;
    return [...people].sort((a, b) => this.ordem() === 'atualizacao-desc'
      ? (b.atualizadoEm ?? '').localeCompare(a.atualizadoEm ?? '') || a.nome.localeCompare(b.nome)
      : a.nome.localeCompare(b.nome) * direction);
  });

  readonly moduleTabs = computed(() => [
    { value: 'pessoas', label: 'Pessoas', count: this.pessoas.people().length },
    { value: 'aniversariantes', label: 'Aniversariantes', count: this.aniversariantesMes().length }
  ]);

  setModuleView(view: string): void {
    if (view !== 'pessoas' && view !== 'aniversariantes') return;
    this.closeMenus();
    this.view.set(view);
  }

  readonly segments = computed(() => {
    const people = this.pessoas.people();
    const count = (fn: (person: Person) => boolean) => people.filter(fn).length;
    return [
      { id: 'todas' as const, label: 'Todas', count: people.length },
      { id: 'membros' as const, label: 'Membros', count: count(p => p.vinculo === 'membro') },
      { id: 'congregados' as const, label: 'Congregados', count: count(p => p.vinculo === 'congregado') },
      { id: 'candidatos' as const, label: 'Candidatos a batismo', count: count(p => p.vinculo === 'candidato-batismo') }
    ];
  });

  readonly visiblePeople = computed(() => this.filtered().slice(this.pagina() * this.pageSize, (this.pagina() + 1) * this.pageSize));
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / this.pageSize)));
  readonly cargosDisponiveis = computed(() => [...new Set(this.pessoas.people().map(p => p.papel).filter(papel => papel !== 'Membro'))].sort((a, b) => a.localeCompare(b)));
  readonly unidadesVisiveis = computed(() => this.operationalUnits());
  readonly multiplasUnidades = computed(() => this.unidadesVisiveis().length > 1);
  readonly ordemLabel = computed(() => this.ordemOptions.find(item => item.value === this.ordem())?.label ?? 'Ordenar');
  readonly reviewCount = computed(() => this.pessoas.people().filter(person => person.situacao === 'em-revisao').length);
  readonly advancedFilterCount = computed(() => this.cargoFilter().length + this.unidadeFilter().length);
  readonly activeChips = computed(() => {
    const chips: { key: string; kind: string; value: string; label: string }[] = [];
    if (this.reviewOnly()) chips.push({ key: 'revisao', kind: 'revisao', value: '1', label: 'Em revisão' });
    for (const value of this.vinculoFilter()) chips.push({ key: 'v' + value, kind: 'vinculo', value, label: this.vinculoLabel(value) });
    for (const value of this.cargoFilter()) chips.push({ key: 'c' + value, kind: 'cargo', value, label: value });
    for (const value of this.situacaoFilter()) chips.push({ key: 's' + value, kind: 'situacao', value, label: this.situacaoLabel(value) });
    for (const value of this.pendenciaFilter()) chips.push({ key: 'p' + value, kind: 'pendencia', value, label: value === 'nascimento' ? 'Falta nascimento' : 'Falta contato' });
    for (const value of this.unidadeFilter()) chips.push({ key: 'u' + value, kind: 'unidade', value, label: this.base.unitName(value) });
    return chips;
  });

  readonly aniversariantesVisiveis = computed(() => {
    const fonte = this.birthdayScope() === 'semana' ? this.aniversariantesSemana() : this.aniversariantesMes();
    const semana = new Set(this.aniversariantesSemana().map(item => item.person.id));
    const grupos = new Map<string, { diaMes: string; naSemana: boolean; itens: typeof fonte }>();
    for (const item of fonte) {
      const grupo = grupos.get(item.diaMes) ?? { diaMes: item.diaMes, naSemana: semana.has(item.person.id), itens: [] as typeof fonte };
      grupo.itens.push(item);
      grupos.set(item.diaMes, grupo);
    }
    return [...grupos.values()];
  });

  readonly destinoOptions = computed(() => {
    const person = this.requestPerson();
    return this.context.units.filter(unit => unit.tipo === 'igreja' && unit.operacional && unit.id !== person?.unidadeId);
  });

  readonly importValid = computed(() => this.importRows().filter(row => !row.problema || (row.problema === 'duplicado' && row.incluir)));

  private readonly aniversariantesDe = computed(() => this.pessoas.people()
    .filter(person => person.nascimento && person.situacao !== 'falecido' && person.situacao !== 'excluido')
    .map(person => ({ person, mmdd: person.nascimento!.slice(5), diaMes: this.diaMes(person.nascimento!) }))
  );

  readonly aniversariantesSemana = computed(() => {
    const inicio = MOCK_TODAY.slice(5);
    const fim = this.fimDaSemana.slice(5);
    return this.aniversariantesDe()
      .filter(item => item.mmdd >= inicio && item.mmdd <= fim)
      .sort((a, b) => a.mmdd.localeCompare(b.mmdd));
  });

  readonly aniversariantesRestanteMes = computed(() => {
    const mes = MOCK_TODAY.slice(5, 7);
    const semana = new Set(this.aniversariantesSemana().map(item => item.person.id));
    return this.aniversariantesDe()
      .filter(item => item.mmdd.startsWith(mes) && !semana.has(item.person.id))
      .sort((a, b) => a.mmdd.localeCompare(b.mmdd));
  });

  readonly aniversariantesMes = computed(() => [...this.aniversariantesSemana(), ...this.aniversariantesRestanteMes()]);

  readonly semNascimento = computed(() => this.pessoas.people().filter(person => !person.nascimento).length);

  diaMes(iso: string): string {
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  }

  dataBr(iso: string): string {
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
  }

  iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return '?';
    const primeira = partes[0][0];
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
    return `${primeira}${ultima}`;
  }

  idade(person: Person): number | null {
    if (!person.nascimento) return null;
    const ano = Number(person.nascimento.slice(0, 4));
    const mmddNasc = person.nascimento.slice(5);
    const mmddHoje = MOCK_TODAY.slice(5);
    let idade = Number(MOCK_TODAY.slice(0, 4)) - ano;
    if (mmddHoje < mmddNasc) idade -= 1;
    return idade;
  }

  menorDeIdade(person: Person): boolean {
    const idade = this.idade(person);
    return idade !== null && idade < 18;
  }

  pendenciasCadastro(person: Person): string[] {
    const pendencias: string[] = [];
    if (!person.nascimento) pendencias.push('nascimento');
    if (!person.telefone && !person.email) pendencias.push('contato');
    return pendencias;
  }

  pendenciasTexto(person: Person): string {
    return this.pendenciasCadastro(person).map(item => item === 'nascimento' ? 'Data de nascimento não informada' : 'Contato não informado').join(' · ');
  }

  pendenciaResumo(person: Person): string {
    const pendencias = this.pendenciasCadastro(person);
    if (pendencias.length === 2) return 'Falta nascimento e contato';
    return pendencias[0] === 'nascimento' ? 'Falta nascimento' : 'Falta contato';
  }

  vinculoLabel(vinculo: VinculoPessoa): string {
    return this.vinculoOptions.find(item => item.value === vinculo)?.label ?? vinculo;
  }

  requestStatusLabel(status: 'pendente' | 'aprovada' | 'devolvida'): string {
    return status === 'pendente' ? 'Pendente' : status === 'aprovada' ? 'Aprovada' : 'Devolvida';
  }

  documentStatusLabel(status: 'modelo' | 'pendente' | 'emitido' | 'revogado'): string {
    return status === 'modelo' ? 'Modelo' : status === 'pendente' ? 'Pendente' : status === 'emitido' ? 'Emitido' : 'Revogado';
  }

  situacaoLabel(situacao: Person['situacao']): string {
    return this.situacaoOptions.find(item => item.value === situacao)?.label ?? situacao;
  }

  funcaoExibida(person: Person): string {
    return person.papel === 'Membro' ? '—' : person.papel;
  }

  resultadoTexto(): string {
    const total = this.pessoas.people().length;
    const filtrado = this.filtered().length;
    const refinado = filtrado !== total || this.term().trim().length > 0;
    if (refinado) return `${filtrado} de ${total} ${pluralizar(total, 'pessoa', 'pessoas')}`;
    if (this.totalPages() > 1) {
      const inicio = this.pagina() * this.pageSize + 1;
      const fim = Math.min((this.pagina() + 1) * this.pageSize, filtrado);
      return `${inicio}–${fim} de ${total} ${pluralizar(total, 'pessoa', 'pessoas')}`;
    }
    return '';
  }

  toggleReview(): void {
    this.reviewOnly.update(active => !active);
    this.pagina.set(0);
  }

  avatarTone(nome: string): number {
    let hash = 0;
    for (const char of nome.trim().toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) % 997;
    return hash % 5;
  }

  diaNumero(diaMes: string): string {
    return String(Number(diaMes.slice(0, 2)));
  }

  mesAbreviado(diaMes: string): string {
    return ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][Number(diaMes.slice(3, 5)) - 1] ?? '';
  }

  birthdayRelative(diaMes: string): string {
    const ocorrencia = new Date(Number(MOCK_TODAY.slice(0, 4)), Number(diaMes.slice(3, 5)) - 1, Number(diaMes.slice(0, 2)), 12);
    const hoje = new Date(`${MOCK_TODAY}T12:00:00`);
    const dias = Math.round((ocorrencia.getTime() - hoje.getTime()) / 86400000);
    if (dias === 0) return 'hoje';
    if (dias === 1) return 'amanhã';
    if (dias > 1) return `em ${dias} dias`;
    if (dias === -1) return 'há 1 dia';
    return `há ${Math.abs(dias)} dias`;
  }

  birthdayMeta(item: { person: Person; diaMes: string }): string {
    const relativo = this.birthdayRelative(item.diaMes);
    return this.multiplasUnidades() ? `${this.base.unitName(item.person.unidadeId)} · ${relativo}` : relativo;
  }

  mesReferenciaLabel(): string {
    return ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][Number(MOCK_TODAY.slice(5, 7)) - 1] ?? '';
  }

  weekdayLabel(diaMes: string): string {
    const data = new Date(Number(MOCK_TODAY.slice(0, 4)), Number(diaMes.slice(3, 5)) - 1, Number(diaMes.slice(0, 2)));
    return ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][data.getDay()] ?? '';
  }

  toggleMenu(menu: string, event: Event): void {
    event.stopPropagation();
    this.rowActionPerson.set(null);
    this.openMenu.update(open => open === menu ? null : menu);
  }

  toggleRowMenu(person: Person, event: Event): void {
    event.stopPropagation();
    this.openMenu.set(null);
    this.rowActionPerson.update(current => current?.id === person.id ? null : person);
  }

  closeMenus(event?: Event): void {
    if (event && (event.target as HTMLElement).closest('.menu-panel')) return;
    this.openMenu.set(null);
    this.rowActionPerson.set(null);
  }

  toggleList<T>(target: WritableSignal<T[]>, value: T): void {
    target.update(items => items.includes(value) ? items.filter(item => item !== value) : [...items, value]);
    this.pagina.set(0);
  }

  removeChip(chip: { kind: string; value: string }): void {
    const targets: Record<string, WritableSignal<string[]>> = {
      vinculo: this.vinculoFilter as WritableSignal<string[]>, cargo: this.cargoFilter, situacao: this.situacaoFilter as WritableSignal<string[]>,
      pendencia: this.pendenciaFilter as WritableSignal<string[]>, unidade: this.unidadeFilter
    };
    if (chip.kind === 'revisao') this.reviewOnly.set(false);
    else targets[chip.kind]?.update(items => items.filter(item => item !== chip.value));
    this.pagina.set(0);
  }

  clearFilters(): void {
    this.term.set(''); this.vinculoFilter.set([]); this.cargoFilter.set([]); this.situacaoFilter.set([]); this.pendenciaFilter.set([]); this.unidadeFilter.set([]); this.segment.set('todas'); this.reviewOnly.set(false); this.pagina.set(0);
  }

  exportarAniversariantes(): void {
    const linhas = ['Dia/mes;Nome;Unidade;Menor de idade'];
    for (const item of this.aniversariantesMes()) {
      linhas.push(`${item.diaMes};${item.person.nome};${this.base.unitName(item.person.unidadeId)};${this.menorDeIdade(item.person) ? 'sim' : 'nao'}`);
    }
    const blob = new Blob(['\uFEFF' + linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aniversariantes-2026-12.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  destinoMissing(): boolean {
    return (this.requestForm.controls.tipo.value === 'Carta de transferência' || this.requestForm.controls.tipo.value === 'Carta de mudança') && !this.requestForm.controls.destinoId.value && this.requestForm.controls.destinoId.touched;
  }

  openImport(): void {
    this.importText.set('');
    this.importRows.set([]);
    this.importUnit.set(this.defaultOperationalUnit());
    this.importOpen.set(true);
  }

  parseImport(text: string): void {
    this.importText.set(text);
    const existing = new Set(this.pessoas.people().map(person => person.nome.toLowerCase().trim()));
    const seen = new Set<string>();
    const rows = text.split('\n')
      .map((line, index) => ({ line, index }))
      .filter(entry => entry.line.trim().length > 0)
      .map(entry => {
        const [nome = '', telefone = ''] = entry.line.split(';').map(part => part.trim());
        const key = nome.toLowerCase();
        let problema: 'duplicado' | 'inválido' | undefined;
        if (nome.length < 3 || !telefone) problema = 'inválido';
        else if (existing.has(key) || seen.has(key)) problema = 'duplicado';
        seen.add(key);
        return { linha: entry.index + 1, nome, telefone, problema };
      });
    this.importRows.set(rows);
  }

  importRowLabel(row: { problema?: 'duplicado' | 'inválido'; incluir?: boolean }): string {
    if (row.problema === 'duplicado') return row.incluir ? 'Revisada' : 'Duplicada';
    return row.problema === 'inválido' ? 'Inválida' : 'Válida';
  }

  importRowTone(row: { problema?: 'duplicado' | 'inválido'; incluir?: boolean }): 'success' | 'progress' | 'warning' | 'danger' {
    if (row.problema === 'duplicado') return row.incluir ? 'progress' : 'warning';
    return row.problema === 'inválido' ? 'danger' : 'success';
  }

  toggleImportRow(linha: number): void {
    this.importRows.update(rows => rows.map(row => row.linha === linha ? { ...row, incluir: !row.incluir } : row));
  }

  submitImport(): void {
    const valid = this.importValid();
    if (valid.length === 0) return;
    this.pessoas.importPeople(valid.map(row => ({ nome: row.nome, telefone: row.telefone, papel: 'Membro', unidadeId: this.importUnit() })));
    this.importOpen.set(false);
  }

  movementsOf(person: Person) {
    return this.pessoas.rolMovements().filter(movement => movement.pessoaId === person.id);
  }

  operationalUnits() {
    return this.context.allowedUnits().filter(unit => unit.operacional && unit.tipo === 'igreja');
  }

  private defaultOperationalUnit(): string {
    const units = this.operationalUnits();
    return units.some(unit => unit.id === this.context.unitId()) ? this.context.unitId() : units[0]?.id ?? '';
  }

  requestsOf(person: Person) {
    return this.solicitacoes.requests().filter(request => request.pessoaId === person.id);
  }

  documentsOf(person: Person) {
    return this.documentos.documents().filter(doc => doc.referenciaId === person.id);
  }

  closePerson(): void {
    this.selected.set(null);
    if (this.route.snapshot.queryParamMap.has('pessoa')) {
      void this.router.navigate([], { relativeTo: this.route, queryParams: { pessoa: null }, queryParamsHandling: 'merge', replaceUrl: true });
    }
  }

  openRequestFor(person: Person): void {
    this.requestPerson.set(person);
    this.closePerson();
    this.requestOpen.set(true);
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.controls.unidadeId.enable();
    this.fotoPreview.set(null);
    this.dedupCandidatos.set(null);
    this.form.reset({ nome: '', vinculo: 'membro', dataAdmissao: MOCK_TODAY, unidadeId: this.defaultOperationalUnit(), nascimento: '', telefone: '', email: '', cpf: '' });
    this.newOpen.set(true);
  }

  openEdit(person: Person): void {
    this.editingId.set(person.id);
    this.fotoPreview.set(person.foto ?? null);
    this.dedupCandidatos.set(null);
    this.form.reset({
      nome: person.nome,
      vinculo: person.vinculo,
      dataAdmissao: person.dataAdmissao ?? MOCK_TODAY,
      unidadeId: person.unidadeId,
      nascimento: person.nascimento ?? '',
      telefone: person.telefone ?? '',
      email: person.email ?? '',
      cpf: person.cpf ?? ''
    });
    this.form.controls.unidadeId.disable();
    this.closePerson();
    this.newOpen.set(true);
  }

  fotoSelecionada(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => this.fotoPreview.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  motivoDedup(candidato: Person): string {
    const cpfDigitos = apenasDigitos(this.form.controls.cpf.value);
    if (cpfDigitos && candidato.cpf === cpfDigitos) return 'mesmo CPF';
    if (candidato.nascimento && candidato.nascimento === this.form.controls.nascimento.value) return 'mesmo nome e nascimento';
    return 'mesmo nome';
  }

  private buscarDuplicados(nome: string, cpf: string): Person[] {
    const alvo = normalizarNome(nome);
    const cpfDigitos = apenasDigitos(cpf);
    return this.pessoas.people().filter(person => {
      if (cpfDigitos && person.cpf === cpfDigitos) return true;
      return normalizarNome(person.nome) === alvo;
    });
  }

  abrirExistente(candidato: Person): void {
    this.newOpen.set(false);
    this.dedupCandidatos.set(null);
    this.selected.set(candidato);
  }

  confirmarNovoMesmoAssim(): void {
    this.dedupCandidatos.set(null);
    this.persistir();
  }

  submitNewPerson(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.editingId()) {
      const duplicados = this.buscarDuplicados(this.form.controls.nome.value, this.form.controls.cpf.value);
      if (duplicados.length > 0) {
        this.dedupCandidatos.set(duplicados);
        return;
      }
    }
    this.persistir();
  }

  private persistir(): void {
    const value = this.form.getRawValue();
    const foto = this.fotoPreview() ?? undefined;
    const payload = {
      nome: value.nome.trim(),
      telefone: value.telefone,
      email: value.email,
      cpf: apenasDigitos(value.cpf),
      nascimento: value.nascimento || undefined,
      vinculo: value.vinculo,
      dataAdmissao: value.dataAdmissao,
      ...(foto ? { foto } : {})
    };
    const editing = this.editingId();
    if (editing) {
      this.pessoas.updatePerson(editing, payload);
    } else {
      this.pessoas.createPerson({ ...payload, papel: 'Membro', unidadeId: value.unidadeId });
    }
    this.newOpen.set(false);
    this.editingId.set(null);
    this.dedupCandidatos.set(null);
    this.form.controls.unidadeId.enable();
    this.form.reset({ nome: '', vinculo: 'membro', dataAdmissao: MOCK_TODAY, unidadeId: this.defaultOperationalUnit(), nascimento: '', telefone: '', email: '', cpf: '' });
    this.fotoPreview.set(null);
  }

  submitRequest(): void {
    const person = this.requestPerson();
    const needsDestino = (this.requestForm.controls.tipo.value === 'Carta de transferência' || this.requestForm.controls.tipo.value === 'Carta de mudança') && !this.requestForm.controls.destinoId.value;
    if (this.requestForm.invalid || !person || needsDestino) {
      this.requestForm.markAllAsTouched();
      return;
    }
    const value = this.requestForm.getRawValue();
    this.solicitacoes.createRequest({
      tipo: value.tipo,
      pessoaId: person.id,
      unidadeId: person.unidadeId,
      detalhe: value.detalhe,
      ...((value.tipo === 'Carta de transferência' || value.tipo === 'Carta de mudança') && value.destinoId ? { destinoId: value.destinoId } : {})
    });
    this.requestOpen.set(false);
    this.requestForm.reset({ tipo: REQUEST_TYPES[0], destinoId: '', detalhe: '' });
  }
}
