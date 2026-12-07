import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { DatePipe, PercentPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MOCK_TODAY } from '../../core/clock';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { CONTAS_FINANCEIRAS, TransactionItem, UNITS } from '../../core/models';
import { StepUpService } from '../../core/stepup/step-up.service';
import { PrestacaoContas, PrestacaoStatus } from '../../core/models';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { BrlCentavosPipe } from '../../shared/pipes/brl-centavos.pipe';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { PainelFinanceiroComponent } from './painel-financeiro.component';
import { isFinancialUnit, repasseValidoEntre } from '../../core/estrutura/unit-hierarchy';
import { competenciaLabel } from './competencia';
import { dentroDoPeriodo, opcoesPeriodoPainel, resolverPeriodo } from './painel-financeiro';

interface PrestacaoRow {
  unidadeId: string;
  total: number;
  pendentes: number;
  conciliados: number;
  completude: number;
  prestacao?: PrestacaoContas;
}

@Component({
  selector: 'app-tesouraria-page',
  imports: [DatePipe, PercentPipe, RouterLink, FormsModule, ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoButtonComponent, KoEmptyStateComponent, KoStatusIndicatorComponent, BrlCentavosPipe, KoPageHeaderComponent, PainelFinanceiroComponent],
  template: `
    <ko-page-header [title]="title()" [description]="descricaoPagina()">
      @if (view() === 'painel') {
        <a class="header-link" routerLink="/gestao/relatorios">Relatórios</a>
      }
      @if (view() === 'lancamentos') {
        @if (repasseDisponivel()) {
          <ko-button label="Novo repasse" appearance="outlined" size="small" [disabled]="!context.can('tesouraria:lancar')" (clicked)="openRepasse()" />
        }
        <ko-button label="Novo lançamento" icon="pi pi-plus" size="small" [disabled]="!context.can('tesouraria:lancar')" (clicked)="openCreate()" />
      }
    </ko-page-header>

    @if (view() === 'painel') {
      <app-painel-financeiro />
    } @else if (view() === 'lancamentos') {
      <div class="filters" aria-label="Filtros de lançamentos">
        <span class="filter-field">Período
          <p-select [options]="periodoOpcoes()" optionLabel="label" optionValue="value" [ngModel]="period()" (ngModelChange)="period.set($event)" size="small" appendTo="body" ariaLabel="Filtrar por período" />
        </span>
        <span class="filter-field">Categoria
          <p-select [options]="categoriaFiltroOpcoes()" optionLabel="label" optionValue="value" [ngModel]="category()" (ngModelChange)="category.set($event)" size="small" appendTo="body" ariaLabel="Filtrar por categoria" />
        </span>
        <span class="filter-field">Tipo
          <p-select [options]="tipoFiltroOpcoes" optionLabel="label" optionValue="value" [ngModel]="tipoFiltro()" (ngModelChange)="tipoFiltro.set($event)" size="small" appendTo="body" ariaLabel="Filtrar por tipo" />
        </span>
        <span class="filter-field">Movimento
          <p-select [options]="movimentoFiltroOpcoes" optionLabel="label" optionValue="value" [ngModel]="movimentoFiltro()" (ngModelChange)="movimentoFiltro.set($event)" size="small" appendTo="body" ariaLabel="Filtrar por movimento" />
        </span>
        <span class="filter-field">Situação
          <p-select [options]="statusFiltroOpcoes" optionLabel="label" optionValue="value" [ngModel]="status()" (ngModelChange)="status.set($event)" size="small" appendTo="body" ariaLabel="Filtrar por situação" />
        </span>
        <span class="filter-field">Comprovante
          <p-select [options]="comprovanteFiltroOpcoes" optionLabel="label" optionValue="value" [ngModel]="comprovante()" (ngModelChange)="comprovante.set($event)" size="small" appendTo="body" ariaLabel="Filtrar por comprovante" />
        </span>
        <span class="muted">{{ filteredTransactions().length }} de {{ tesouraria.transactions().length }} lançamentos</span>
      </div>
      <section class="panel table-scroll">
        <table class="dense-table">
          <thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Unidade</th><th>Status</th><th class="num">Valor</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (tx of filteredTransactions(); track tx.id) {
              <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                <td class="meta">{{ tx.data | date:'dd/MM/yyyy' }}</td><td><strong>{{ tx.descricao }}</strong><br><small class="muted">{{ tx.conta ?? 'conta não informada' }}@if (tx.comprovanteNome) { · comprovante: {{ tx.comprovanteNome }} }@else if (!tx.movimentoInterno && tx.status !== 'estornado') { · <span class="sem-comprovante">sem comprovante</span> }@if (tx.motivoEstorno) { · estornado: {{ tx.motivoEstorno }} }</small></td><td>{{ tx.categoria }}</td><td>{{ base.unitName(tx.unidadeId) }}</td>
                <td><ko-status-indicator [label]="transactionStatusLabel(tx.status)" [status]="tx.status" /></td>
                <td class="num" [style.color]="tx.status === 'estornado' ? 'var(--color-text-secondary)' : 'var(--color-text-primary)'">{{ tx.tipo === 'saida' ? '−' : '+' }}{{ tx.valorCentavos | brlCentavos }}</td>
                <td class="row-actions">
                  <ko-button label="Editar" size="small" appearance="text" [disabled]="tx.status === 'estornado' || tx.movimentoInterno || !podeOperarTransacao(tx) || !context.can('tesouraria:lancar')" (clicked)="openEdit(tx)" />
                  <ko-button label="Confirmar" size="small" appearance="text" [disabled]="tx.status !== 'pendente' || !podeOperarTransacao(tx) || !context.can('tesouraria:confirmar')" (clicked)="tesouraria.confirmTransaction(tx.id)" />
                  <ko-button label="Estornar" size="small" appearance="text" severity="danger" [disabled]="tx.status === 'estornado' || !podeOperarTransacao(tx) || !context.can('tesouraria:estornar')" (clicked)="openEstorno(tx)" />
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7"><ko-empty-state title="Nenhum lançamento encontrado." message="Revise os filtros aplicados ou cadastre um novo lançamento." [compact]="true" /></td></tr>
            }
          </tbody>
        </table>
      </section>
    } @else {
      <div class="filters" aria-label="Competência da prestação de contas">
        <span class="filter-field">Competência
          <p-select [options]="competenciaOpcoes()" optionLabel="label" optionValue="value" [ngModel]="competencia()" (ngModelChange)="competencia.set($event)" size="small" appendTo="body" ariaLabel="Competência da prestação de contas" />
        </span>
        <span class="muted">o fechamento da competência corre em paralelo ao movimento do mês corrente</span>
      </div>
      <section class="metric-grid">
        <article class="metric-card"><strong>{{ entradasCompetencia() | brlCentavos }}</strong><span>Entradas</span><small>na competência, sem repasses internos</small></article>
        <article class="metric-card"><strong>{{ saidasCompetencia() | brlCentavos }}</strong><span>Saídas</span><small>na competência</small></article>
        <article class="metric-card"><strong>{{ pendentesCompetencia() }}</strong><span>Pendências de conciliação</span><small>bloqueiam o fechamento</small></article>
        <article class="metric-card"><strong>{{ completudeCompetencia() | percent:'1.0-0' }}</strong><span>Conciliação</span><small>percentual conciliado no mês</small></article>
      </section>
      @if (nivelSuperior()) {
        <section class="panel governance-panel">
          <header class="panel__header"><h2>Recebimento pela rede</h2><span class="meta">{{ rotuloNivel() }}</span></header>
          <div class="panel__body governance-strip">
            <span><strong>{{ aguardandoRecebimento() }}</strong> aguardando recebimento</span>
            <span><strong>{{ emConferenciaComEsteNivel() }}</strong> em conferência neste nível</span>
            <span><strong>{{ unidadesSemEnvio() }}</strong> {{ unidadesSemEnvio() === 1 ? 'unidade' : 'unidades' }} sem envio na competência</span>
            <span><strong>{{ homologadasNaCompetencia() }}</strong> {{ homologadasNaCompetencia() === 1 ? 'homologada' : 'homologadas' }}</span>
          </div>
        </section>
      }
      <section class="panel table-scroll">
        <header class="panel__header"><h2>Fechamento por unidade — competência {{ competenciaRotulo(competencia()) }}</h2><span class="meta">operação local × revisão superior</span></header>
        <table class="dense-table">
          <thead><tr><th>Unidade</th><th>Papel</th><th class="num">Lançamentos</th><th class="num">Pendentes</th><th class="num">Conciliação</th><th>Prestação</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (row of prestacaoPorUnidade(); track row.unidadeId) {
              <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                <td><strong>{{ base.unitName(row.unidadeId) }}</strong></td>
                <td><small>{{ papelUnidade(row) }}</small></td>
                <td class="num">{{ row.total }}</td>
                <td class="num">{{ row.pendentes }}</td>
                <td class="num">@if (row.total > 0) { {{ row.completude | percent:'1.0-0' }} } @else { — }</td>
                <td>
                  @if (row.prestacao; as pc) {
                    <ko-status-indicator [label]="prestacaoStatusLabel(pc.status)" [status]="pc.status" />
                    @if (pc.motivoDevolucao) { <br><small class="muted">{{ pc.motivoDevolucao }}</small> }
                    @if (divergencia(pc) !== 0) { <br><small class="divergencia">divergência de {{ divergencia(pc) | brlCentavos }} a esclarecer</small> }
                    <br><small class="muted">revisor: {{ tesouraria.rotuloRevisorPrestacao(pc) }}</small>
                  } @else {
                    <ko-status-indicator label="Não iniciada" tone="inactive" />
                  }
                </td>
                <td class="row-actions">
                  <ko-button label="Detalhes" size="small" appearance="text" (clicked)="abrirDetalhe(row)" />
                </td>
              </tr>
            } @empty {
              <tr><td colspan="7"><ko-empty-state title="Nenhuma igreja operacional encontrada." [compact]="true" /></td></tr>
            }
          </tbody>
        </table>
        <p class="prestacao-hint muted">O envio só é liberado quando não há pendências de conciliação. A tesouraria superior recebe a prestação para conferência e só então homologa ou devolve — recebimento e homologação são atos distintos. Devoluções podem ser reabertas para ajuste antes do reenvio. Unidades sem prestação iniciada aparecem na listagem — inadimplência não fica invisível.</p>
      </section>
    }

    <ko-dialog header="Repasse interno entre unidades" [(visible)]="repasseOpen" size="lg">
      <form #repasseFormRef class="form-grid" (submit)="submitRepasse(); $event.preventDefault()">
        <p class="form-wide muted">O repasse cria <strong>dois lançamentos vinculados</strong> — saída na origem e entrada no destino — marcados como movimento interno para não virar receita nova na consolidação. Repasses seguem a hierarquia: igreja ↔ sede setorial do próprio setor, ou sede setorial ↔ sede do ministério. Cada tesouraria concilia o seu lado.</p>
        <div class="field">
          <label for="repasse-origem">Origem</label>
          <p-select inputId="repasse-origem" [options]="repasseOrigens()" optionLabel="nome" optionValue="id" [formControl]="repasseOrigem" appendTo="body" />
        </div>
        <div class="field">
          <label for="repasse-destino">Destino</label>
          <p-select inputId="repasse-destino" [options]="repasseDestinos()" optionLabel="nome" optionValue="id" [formControl]="repasseDestino" placeholder="Selecione o destino…" appendTo="body" />
        </div>
        <div class="field">
          <label for="repasse-valor">Valor</label>
          <input id="repasse-valor" type="number" min="0.01" step="0.01" [formControl]="repasseValor" />
          @if (repasseValor.touched && repasseValor.invalid) { <small class="field-error">Informe um valor maior que zero.</small> }
        </div>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Criar repasse" [disabled]="repasseValor.invalid || !repasseDestino.value" (clicked)="repasseFormRef.requestSubmit()" />
        </ng-template>
    </ko-dialog>

    <ko-dialog [header]="editingId() ? 'Editar lançamento' : 'Novo lançamento'" [(visible)]="newOpen" size="lg">
      <form #transactionFormRef [formGroup]="form" (ngSubmit)="submitTransaction()" class="form-grid">
        <div class="field form-wide"><label for="tx-description">Descrição</label><input id="tx-description" formControlName="descricao" autocomplete="off" />
          @if (form.controls.descricao.touched && form.controls.descricao.invalid) { <small class="field-error">Descreva com ao menos 4 caracteres.</small> }
        </div>
        <div class="field"><label for="tx-category">Categoria</label><p-select inputId="tx-category" [options]="categoriesForType()" formControlName="categoria" appendTo="body" /></div>
        <div class="field"><label for="tx-value">Valor</label><input id="tx-value" type="number" min="0.01" step="0.01" formControlName="valor" />
          @if (form.controls.valor.touched && form.controls.valor.invalid) { <small class="field-error">Informe um valor maior que zero.</small> }
        </div>
        <div class="field"><label for="tx-type">Tipo</label><p-select inputId="tx-type" [options]="tipoOpcoes" optionLabel="label" optionValue="value" formControlName="tipo" appendTo="body" /></div>
        <div class="field"><label for="tx-conta">Conta</label><p-select inputId="tx-conta" [options]="contas" formControlName="conta" appendTo="body" /></div>
        <div class="field"><label for="tx-unit">Unidade</label><p-select inputId="tx-unit" [options]="unidadesOperacaoFinanceira()" optionLabel="nome" optionValue="id" formControlName="unidadeId" appendTo="body" /></div>
        @if (!editingId()) {
          <div class="field"><label for="tx-date">Data do lançamento</label><input id="tx-date" type="date" [max]="hoje" formControlName="data" />
            @if (form.controls.data.touched && form.controls.data.invalid) { <small class="field-error">Informe a data do lançamento.</small> }
          </div>
        }
        <div class="field"><label for="tx-comprovante">Comprovante</label><input id="tx-comprovante" type="file" (change)="comprovanteSelecionado($event)" />
          @if (comprovanteNome()) { <small class="muted">Anexado: {{ comprovanteNome() }}</small> }
        </div>
        @if (editingId()) { <p class="muted form-wide">Edição de {{ editingId() }}: tipo, unidade e data permanecem inalterados. Alterar valor ou categoria de um lançamento conciliado o devolve para conciliação.</p> }
        @else { <p class="muted form-wide">O lançamento entra como pendente de conciliação, na competência da data informada — competências já enviadas ou homologadas estão congeladas.</p> }
        </form>
        <ng-template koDialogActions>
          <ko-button [label]="editingId() ? 'Salvar alterações' : 'Criar lançamento'" [disabled]="form.invalid" (clicked)="transactionFormRef.requestSubmit()" />
        </ng-template>
    </ko-dialog>

    <ko-dialog header="Estornar lançamento" [visible]="estornoTx() !== null" (visibleChange)="!$event && estornoTx.set(null)" size="md">
      @if (estornoTx(); as tx) {
        <form #estornoFormRef class="form-grid" (submit)="confirmarEstorno(); $event.preventDefault()">
          <p class="form-wide muted">O estorno de <strong>{{ tx.id }}</strong> fica registrado com motivo e, quando existe, estorna também o par interno vinculado. O lançamento original não é apagado — a trilha é preservada.</p>
          <div class="field form-wide"><label for="estorno-motivo">Motivo do estorno</label><textarea id="estorno-motivo" rows="3" [formControl]="estornoMotivo"></textarea>
            @if (estornoMotivo.touched && estornoMotivo.invalid) { <small class="field-error">Descreva o motivo com ao menos 6 caracteres.</small> }
          </div>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Confirmar estorno" severity="danger" [disabled]="estornoMotivo.invalid" (clicked)="estornoFormRef.requestSubmit()" />
        </ng-template>
      }
    </ko-dialog>

    <ko-dialog header="Devolver prestação de contas" [visible]="devolucaoPc() !== null" (visibleChange)="!$event && devolucaoPc.set(null)" size="md">
      @if (devolucaoPc(); as pc) {
        <form #devolucaoFormRef class="form-grid" (submit)="confirmarDevolucao(); $event.preventDefault()">
          <p class="form-wide muted">A devolução de <strong>{{ pc.id }}</strong> ({{ base.unitName(pc.unidadeId) }} — {{ pc.periodo }}) precisa apontar o que a igreja deve ajustar; o motivo fica registrado na trilha e visível para a tesouraria local.</p>
          <div class="field form-wide"><label for="devolucao-motivo">Motivo da devolução</label><textarea id="devolucao-motivo" rows="3" [formControl]="devolucaoMotivo"></textarea>
            @if (devolucaoMotivo.touched && devolucaoMotivo.invalid) { <small class="field-error">Descreva o motivo com ao menos 10 caracteres.</small> }
          </div>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Confirmar devolução" severity="danger" [disabled]="devolucaoMotivo.invalid" (clicked)="devolucaoFormRef.requestSubmit()" />
        </ng-template>
      }
    </ko-dialog>

    <ko-dialog [header]="detalheRow() ? 'Prestação de ' + base.unitName(detalheRow()!.unidadeId) + ' — ' + competenciaRotulo(competencia()) : 'Detalhe da prestação'" [visible]="detalheRow() !== null" (visibleChange)="!$event && detalheRow.set(null)" size="xl">
      @if (detalheRow(); as row) {
        <div class="detalhe">
          <div class="detalhe-resumo">
            @if (row.prestacao; as pc) {
              <p><ko-status-indicator [label]="prestacaoStatusLabel(pc.status)" [status]="pc.status" /> <span class="meta">{{ pc.id }}</span>@if (pc.fechadaEm) { <small class="muted"> · enviada em {{ pc.fechadaEm | date:'dd/MM/yyyy' }}</small> }@if (pc.recebidaEm) { <small class="muted"> · recebida em {{ pc.recebidaEm | date:'dd/MM/yyyy' }}{{ pc.recebidaPor ? ' por ' + pc.recebidaPor : '' }}</small> }@if (pc.homologadaEm) { <small class="muted"> · homologada em {{ pc.homologadaEm | date:'dd/MM/yyyy' }}{{ pc.homologadaPor ? ' por ' + pc.homologadaPor : '' }}</small> }</p>
              @if (pc.motivoDevolucao) { <p class="muted">Motivo da devolução: <strong>{{ pc.motivoDevolucao }}</strong></p> }
              @if (pc.valorEsperadoCentavos !== undefined) {
                <div class="detalhe-valores">
                  <span>Declarado: <strong>{{ pc.valorRecebidoCentavos ?? 0 | brlCentavos }}</strong></span>
                  <span>Esperado: <strong>{{ pc.valorEsperadoCentavos | brlCentavos }}</strong></span>
                  @if (divergencia(pc) !== 0) {
                    <span class="divergencia">Divergência de {{ divergencia(pc) | brlCentavos }} a esclarecer na homologação</span>
                  } @else {
                    <span class="muted">sem divergência entre declarado e esperado</span>
                  }
                </div>
              }
            } @else {
              <p class="muted">Prestação ainda não iniciada nesta competência — os lançamentos abaixo já compõem o movimento da unidade.</p>
            }
            <div class="detalhe-valores">
              <span>Entradas: <strong>{{ detalheEntradas() | brlCentavos }}</strong></span>
              <span>Saídas: <strong>{{ detalheSaidas() | brlCentavos }}</strong></span>
              <span>Conciliação: <strong>{{ row.total === 0 ? '—' : (row.completude | percent:'1.0-0') }}</strong></span>
            </div>
          </div>
          <h3>Lançamentos da competência</h3>
          <div class="table-scroll detalhe-tabela">
            <table class="dense-table">
              <thead><tr><th>Data</th><th>Descrição</th><th>Status</th><th class="num">Valor</th></tr></thead>
              <tbody>
                @for (tx of detalheLancamentos(); track tx.id) {
                  <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                    <td class="meta">{{ tx.data | date:'dd/MM/yyyy' }}</td>
                    <td>{{ tx.descricao }}<br><small class="muted">{{ tx.categoria }}@if (tx.movimentoInterno) { · movimento interno }</small></td>
                    <td><ko-status-indicator [label]="transactionStatusLabel(tx.status)" [status]="tx.status" /></td>
                    <td class="num">{{ tx.tipo === 'saida' ? '−' : '+' }}{{ tx.valorCentavos | brlCentavos }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="4"><ko-empty-state title="Nenhum lançamento nesta competência." [compact]="true" /></td></tr>
                }
              </tbody>
            </table>
          </div>
          @if (detalheTrilha().length > 0) {
            <h3>Trilha da prestação</h3>
            <div class="detalhe-trilha">
              @for (evento of detalheTrilha(); track evento.id) {
                <p><small class="meta muted">{{ evento.data | date:'dd/MM/yyyy' }}</small> <strong>{{ evento.acao }}</strong> — {{ evento.detalhe }}<br><small class="muted">{{ evento.ator }}</small></p>
              }
            </div>
          }
        </div>
        <ng-template koDialogActions>
          @if (row.prestacao; as pc) {
            <ko-button label="Fechar e enviar" appearance="outlined" size="small" [disabled]="!['aberta','devolvida','reaberta'].includes(pc.status) || row.pendentes > 0 || !podeOperarPrestacaoLocal(row) || !context.can('tesouraria:confirmar')" (clicked)="tesouraria.closePrestacao(pc.id); detalheRow.set(null)" />
            <ko-button label="Reabrir" appearance="outlined" size="small" [disabled]="pc.status !== 'devolvida' || !podeOperarPrestacaoLocal(row) || !context.can('tesouraria:confirmar')" (clicked)="tesouraria.reopenPrestacao(pc.id); detalheRow.set(null)" />
            <ko-button label="Receber" appearance="outlined" size="small" [disabled]="!tesouraria.canReceivePrestacao(pc)" (clicked)="tesouraria.receivePrestacao(pc.id); detalheRow.set(null)" />
            <ko-button label="Devolver" appearance="outlined" severity="danger" size="small" [disabled]="!tesouraria.canReceivePrestacao(pc) && !tesouraria.canHomologatePrestacao(pc)" (clicked)="devolverPrestacao(pc); detalheRow.set(null)" />
            <ko-button label="Homologar" size="small" [disabled]="!tesouraria.canHomologatePrestacao(pc)" (clicked)="homologarComStepUp(pc); detalheRow.set(null)" />
          } @else {
            <ko-button label="Iniciar prestação" size="small" [disabled]="!podeOperarPrestacaoLocal(row) || !context.can('tesouraria:confirmar')" (clicked)="tesouraria.openPrestacao(row.unidadeId, competencia()); detalheRow.set(null)" />
          }
        </ng-template>
      }
    </ko-dialog>
  `,
  styles: [`

    .filter-field{display:inline-flex;align-items:center;gap:6px;color:var(--color-text-secondary);font-size:12px;font-weight:700}
    .prestacao-hint{padding:0 var(--space-4) var(--space-3);margin:0;font-size:12px}
    .governance-panel{margin-bottom:var(--space-4)}
    .governance-strip{display:flex;flex-wrap:wrap;gap:8px 20px;font-size:12px;color:var(--color-text-secondary)}
    .governance-strip strong{font-variant-numeric:tabular-nums;color:var(--color-text-primary);margin-right:4px}
    .sem-comprovante{color:var(--color-status-warning);font-weight:700}
    .divergencia{color:var(--color-status-danger);font-weight:700}
    .detalhe{display:grid;gap:var(--space-3)}
    .detalhe h3{margin:var(--space-2) 0 0;font-size:13px}
    .detalhe-resumo{display:grid;gap:var(--space-2)}
    .detalhe-resumo p{margin:0}
    .detalhe-valores{display:flex;flex-wrap:wrap;gap:var(--space-3);font-size:13px}
    .detalhe-tabela{max-height:16rem;overflow:auto}
    .detalhe-trilha{display:grid;gap:var(--space-2);max-height:10rem;overflow:auto}
    .detalhe-trilha p{margin:0;font-size:12px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TesourariaPage {
  readonly view = input('painel');
  readonly base = inject(GestaoBaseRepository);
  readonly tesouraria = inject(TesourariaRepository);
  private readonly stepup = inject(StepUpService);
  readonly context = inject(AppContextService);
  readonly newOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly period = signal('todos');
  readonly category = signal('todas');
  readonly tipoFiltro = signal<'todos' | 'entrada' | 'saida'>('todos');
  readonly movimentoFiltro = signal<'todos' | 'operacionais' | 'interno'>('todos');
  readonly status = signal<'todos' | 'pendente' | 'conciliado' | 'estornado'>('todos');
  readonly comprovante = signal<'todos' | 'pendente'>('todos');
  private readonly route = inject(ActivatedRoute);
  readonly repasseOpen = signal(false);
  readonly repasseOrigem = new FormControl('', { nonNullable: true });
  readonly repasseDestino = new FormControl('', { nonNullable: true });
  readonly repasseValor = new FormControl(500, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] });
  readonly contas = CONTAS_FINANCEIRAS;
  readonly hoje = MOCK_TODAY;
  readonly form = new FormGroup({
    descricao: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    categoria: new FormControl('Contribuições', { nonNullable: true, validators: [Validators.required] }),
    tipo: new FormControl<'entrada' | 'saida'>('entrada', { nonNullable: true, validators: [Validators.required] }),
    valor: new FormControl(100, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
    conta: new FormControl(CONTAS_FINANCEIRAS[0], { nonNullable: true, validators: [Validators.required] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] }),
    data: new FormControl(MOCK_TODAY, { nonNullable: true, validators: [Validators.required] })
  });
  readonly comprovanteNome = signal<string | null>(null);
  readonly estornoTx = signal<TransactionItem | null>(null);
  readonly estornoMotivo = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] });
  readonly devolucaoPc = signal<PrestacaoContas | null>(null);
  readonly devolucaoMotivo = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10)] });
  readonly detalheRow = signal<PrestacaoRow | null>(null);

  readonly title = computed(() => ({ painel: 'Painel financeiro', lancamentos: 'Tesouraria — lançamentos' } as Record<string,string>)[this.view()] ?? 'Tesouraria — prestação de contas');
  readonly descricaoPagina = computed(() => this.view() === 'painel' ? 'Saldo, movimentação, composição e conciliação no recorte autorizado.' : undefined);
  readonly elegiveis = computed(() => this.tesouraria.transactions().filter(t => t.status !== 'estornado'));
  readonly entradas = computed(() => this.elegiveis().filter(t => t.tipo === 'entrada' && !t.movimentoInterno).reduce((s,t) => s + t.valorCentavos, 0));
  readonly saidas = computed(() => this.elegiveis().filter(t => t.tipo === 'saida' && !t.movimentoInterno).reduce((s,t) => s + t.valorCentavos, 0));
  readonly saldo = computed(() => this.entradas() - this.saidas());
  readonly pendentes = computed(() => this.elegiveis().filter(t => t.status === 'pendente').length);
  readonly completude = computed(() => {
    const total = this.elegiveis().length;
    return total === 0 ? 0 : this.elegiveis().filter(t => t.status === 'conciliado').length / total;
  });
  readonly categories = computed(() => [...new Set(this.tesouraria.transactions().map(t => t.categoria))].sort());

  /** Recorte de caixa local: a unidade corrente é uma igreja operacional — o livro é dela, e repasse recebido é dinheiro real no caixa. */
  readonly escopoLocal = computed(() => isFinancialUnit(UNITS, this.context.unitId()));
  readonly repassesLiquidos = computed(() => this.elegiveis().filter(t => t.movimentoInterno).reduce((s, t) => s + (t.tipo === 'entrada' ? t.valorCentavos : -t.valorCentavos), 0));
  readonly saldoPainel = computed(() => this.escopoLocal() ? this.saldo() + this.repassesLiquidos() : this.saldo());

  readonly prestacoesDevolvidas = computed(() => this.tesouraria.prestacoes().filter(pc => pc.status === 'devolvida').length);
  readonly prestacoesAguardandoHomologacao = computed(() => this.tesouraria.prestacoes().filter(pc => pc.status === 'enviada' || pc.status === 'em-conferencia').length);
  readonly nivelSuperior = computed(() => this.context.levelId() !== 'igreja');
  readonly rotuloNivel = computed(() => this.context.levelId() === 'sede-ministerio' ? 'revisão da Sede do Ministério' : 'revisão da Sede Setorial');
  readonly aguardandoRecebimento = computed(() => this.prestacaoPorUnidade().filter(row => row.prestacao && this.tesouraria.canReceivePrestacao(row.prestacao)).length);
  readonly emConferenciaComEsteNivel = computed(() => this.prestacaoPorUnidade().filter(row => row.prestacao && this.tesouraria.canHomologatePrestacao(row.prestacao)).length);
  readonly homologadasNaCompetencia = computed(() => this.prestacaoPorUnidade().filter(row => row.prestacao?.status === 'homologada').length);
  readonly unidadesSemEnvio = computed(() => this.prestacaoPorUnidade().filter(row => {
    if (this.context.levelId() === 'igreja') return false;
    const esperada = this.context.levelId() === 'sede-setorial'
      ? !UNITS.find(unit => unit.id === row.unidadeId)?.funcoes.length
      : (UNITS.find(unit => unit.id === row.unidadeId)?.funcoes.length ?? 0) > 0;
    return esperada && (!row.prestacao || ['aberta', 'devolvida', 'reaberta'].includes(row.prestacao.status));
  }).length);
  readonly semComprovante = computed(() => this.elegiveis().filter(t => !t.movimentoInterno && !t.comprovanteNome).length);

  readonly periodosDisponiveis = computed(() => [...new Set(this.tesouraria.transactions().map(t => t.data.slice(0, 7)))].sort().reverse());

  readonly periodoOpcoes = computed(() => [
    ...opcoesPeriodoPainel(MOCK_TODAY),
    ...this.periodosDisponiveis().map(comp => ({ label: competenciaLabel(comp), value: comp }))
  ]);

  readonly categoriaFiltroOpcoes = computed(() => [
    { label: 'Todas', value: 'todas' },
    ...this.categories().map(cat => ({ label: cat, value: cat }))
  ]);

  readonly competenciaOpcoes = computed(() =>
    this.competencias().map(comp => ({ label: competenciaLabel(comp), value: comp })));

  readonly tipoOpcoes = [
    { value: 'entrada' as const, label: 'Entrada' },
    { value: 'saida' as const, label: 'Saída' }
  ];

  readonly tipoFiltroOpcoes = [
    { value: 'todos' as const, label: 'Todos' },
    { value: 'entrada' as const, label: 'Entradas' },
    { value: 'saida' as const, label: 'Saídas' }
  ];

  readonly movimentoFiltroOpcoes = [
    { value: 'todos' as const, label: 'Todos' },
    { value: 'operacionais' as const, label: 'Operacionais' },
    { value: 'interno' as const, label: 'Repasses internos' }
  ];

  readonly statusFiltroOpcoes = [
    { value: 'todos' as const, label: 'Todas' },
    { value: 'pendente' as const, label: 'Pendentes' },
    { value: 'conciliado' as const, label: 'Conciliados' },
    { value: 'estornado' as const, label: 'Estornados' }
  ];

  readonly comprovanteFiltroOpcoes = [
    { value: 'todos' as const, label: 'Todos' },
    { value: 'pendente' as const, label: 'Pendentes' }
  ];

  readonly formTipo = signal<'entrada' | 'saida'>('entrada');
  readonly repasseOrigemId = signal('');

  readonly categoriesForType = computed(() => this.tesouraria.categoriasPorTipo[this.formTipo()]);

  /** Unidades com caixa próprio no recorte: lançamento e repasse não existem em agrupamento administrativo nem ponto de pregação. */
  readonly unidadesFinanceiras = computed(() => this.context.allowedUnits().filter(unit => isFinancialUnit(UNITS, unit.id)));

  /** Caixa operacional do próprio perfil: mesmo quando a sede supervisiona a rede, lançar/confirmar continua sendo ato da igreja local que ela também é. */
  readonly unidadesOperacaoFinanceira = computed(() => this.unidadesFinanceiras().filter(unit => unit.id === this.context.homeUnit().id));

  readonly repasseOrigens = computed(() => this.unidadesOperacaoFinanceira().filter(unit => UNITS.some(destino => repasseValidoEntre(UNITS, unit.id, destino.id))));

  readonly repasseDestinos = computed(() => UNITS.filter(unit => repasseValidoEntre(UNITS, this.repasseOrigemId(), unit.id)));

  readonly repasseDisponivel = computed(() => this.repasseOrigens().length > 0);

  readonly filteredTransactions = computed(() => {
    const periodo = resolverPeriodo(this.period(), MOCK_TODAY);
    const category = this.category();
    const tipo = this.tipoFiltro();
    const movimento = this.movimentoFiltro();
    const status = this.status();
    const comprovante = this.comprovante();
    return this.tesouraria.transactions().filter(tx =>
      dentroDoPeriodo(tx.data, periodo) &&
      (category === 'todas' || tx.categoria === category) &&
      (tipo === 'todos' || tx.tipo === tipo) &&
      (movimento === 'todos' || (movimento === 'interno' ? Boolean(tx.movimentoInterno) : !tx.movimentoInterno)) &&
      (status === 'todos' || tx.status === status) &&
      (comprovante === 'todos' || (!tx.movimentoInterno && tx.status !== 'estornado' && !tx.comprovanteNome))
    );
  });

  /** Competências visíveis no fechamento: meses com movimento ou prestação, mais o mês corrente — o ciclo nunca para. */
  readonly competencias = computed(() => {
    const conjunto = new Set<string>(this.tesouraria.prestacoes().map(pc => pc.periodo));
    for (const tx of this.tesouraria.transactions()) conjunto.add(tx.data.slice(0, 7));
    conjunto.add(MOCK_TODAY.slice(0, 7));
    return [...conjunto].sort().reverse();
  });

  readonly competencia = signal(this.competenciaInicial());

  readonly elegiveisCompetencia = computed(() => this.elegiveis().filter(tx => tx.data.startsWith(this.competencia())));
  readonly entradasCompetencia = computed(() => this.elegiveisCompetencia().filter(t => t.tipo === 'entrada' && !t.movimentoInterno).reduce((s,t) => s + t.valorCentavos, 0));
  readonly saidasCompetencia = computed(() => this.elegiveisCompetencia().filter(t => t.tipo === 'saida' && !t.movimentoInterno).reduce((s,t) => s + t.valorCentavos, 0));
  readonly pendentesCompetencia = computed(() => this.elegiveisCompetencia().filter(t => t.status === 'pendente').length);
  readonly completudeCompetencia = computed(() => {
    const total = this.elegiveisCompetencia().length;
    return total === 0 ? 0 : this.elegiveisCompetencia().filter(t => t.status === 'conciliado').length / total;
  });

  readonly prestacaoPorUnidade = computed<PrestacaoRow[]>(() => {
    const competencia = this.competencia();
    const stats = new Map<string, { total: number; pendentes: number; conciliados: number }>();
    for (const tx of this.elegiveisCompetencia()) {
      const row = stats.get(tx.unidadeId) ?? { total: 0, pendentes: 0, conciliados: 0 };
      row.total += 1;
      if (tx.status === 'pendente') row.pendentes += 1;
      if (tx.status === 'conciliado') row.conciliados += 1;
      stats.set(tx.unidadeId, row);
    }
    // A listagem parte das igrejas operacionais do recorte — não das prestações existentes.
    // Unidade sem prestação iniciada aparece como inadimplente, nunca some da conferência.
    const peso = (row: PrestacaoRow): number => {
      const status = row.prestacao?.status;
      if (status === 'devolvida') return 0;
      if (status === 'enviada' || status === 'em-conferencia') return 1;
      if (status === 'reaberta' || status === 'aberta') return 2;
      if (!row.prestacao) return 3;
      return 4;
    };
    return this.unidadesFinanceiras().map(unit => {
      const stat = stats.get(unit.id) ?? { total: 0, pendentes: 0, conciliados: 0 };
      const completude = stat.total === 0 ? 0 : stat.conciliados / stat.total;
      const prestacao = this.tesouraria.prestacoes().find(pc => pc.unidadeId === unit.id && pc.periodo === competencia);
      return { unidadeId: unit.id, ...stat, completude, prestacao };
    }).sort((a, b) => peso(a) - peso(b) || this.base.unitName(a.unidadeId).localeCompare(this.base.unitName(b.unidadeId)));
  });

  readonly detalheLancamentos = computed(() => {
    const row = this.detalheRow();
    if (!row) return [];
    return this.tesouraria.transactions()
      .filter(tx => tx.unidadeId === row.unidadeId && tx.data.startsWith(this.competencia()))
      .sort((a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id));
  });
  readonly detalheEntradas = computed(() => this.detalheLancamentos().filter(tx => tx.status !== 'estornado' && tx.tipo === 'entrada' && !tx.movimentoInterno).reduce((s, tx) => s + tx.valorCentavos, 0));
  readonly detalheSaidas = computed(() => this.detalheLancamentos().filter(tx => tx.status !== 'estornado' && tx.tipo === 'saida' && !tx.movimentoInterno).reduce((s, tx) => s + tx.valorCentavos, 0));
  readonly detalheTrilha = computed(() => {
    const row = this.detalheRow();
    if (!row) return [];
    const nome = this.base.unitName(row.unidadeId);
    return this.base.auditTrail().filter(evento => evento.detalhe.includes(nome) || (row.prestacao !== undefined && evento.detalhe.includes(row.prestacao.id))).slice(0, 8);
  });

  papelUnidade(row: PrestacaoRow): string {
    return row.unidadeId === this.context.homeUnit().id ? 'operação própria' : 'rede subordinada';
  }

  podeOperarPrestacaoLocal(row: PrestacaoRow): boolean {
    return row.unidadeId === this.context.homeUnit().id;
  }

  podeOperarTransacao(tx: TransactionItem): boolean {
    return tx.unidadeId === this.context.homeUnit().id;
  }

  transactionStatusLabel(status: TransactionItem['status']): string {
    return status === 'pendente' ? 'Pendente' : status === 'conciliado' ? 'Conciliado' : 'Estornado';
  }

  prestacaoStatusLabel(status: PrestacaoStatus): string {
    const labels: Record<PrestacaoStatus, string> = {
      'aberta': 'Em elaboração',
      'enviada': 'Enviada',
      'em-conferencia': 'Em conferência',
      'devolvida': 'Devolvida',
      'reaberta': 'Reaberta para ajuste',
      'homologada': 'Homologada'
    };
    return labels[status];
  }

  competenciaRotulo(competencia: string): string {
    return competenciaLabel(competencia);
  }

  divergencia(pc: PrestacaoContas): number {
    return (pc.valorEsperadoCentavos ?? 0) - (pc.valorRecebidoCentavos ?? 0);
  }

  abrirDetalhe(row: PrestacaoRow): void {
    this.detalheRow.set(row);
  }

  devolverPrestacao(pc: PrestacaoContas): void {
    this.devolucaoMotivo.reset('');
    this.devolucaoPc.set(pc);
  }

  confirmarDevolucao(): void {
    const pc = this.devolucaoPc();
    if (!pc || this.devolucaoMotivo.invalid) {
      this.devolucaoMotivo.markAsTouched();
      return;
    }
    this.tesouraria.returnPrestacao(pc.id, this.devolucaoMotivo.value.trim());
    this.devolucaoPc.set(null);
  }

  openEstorno(tx: TransactionItem): void {
    this.estornoMotivo.reset('');
    this.estornoTx.set(tx);
  }

  confirmarEstorno(): void {
    const tx = this.estornoTx();
    if (!tx || this.estornoMotivo.invalid) {
      this.estornoMotivo.markAsTouched();
      return;
    }
    this.tesouraria.reverseTransaction(tx.id, this.estornoMotivo.value.trim());
    this.estornoTx.set(null);
  }

  comprovanteSelecionado(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.comprovanteNome.set(file ? file.name : null);
  }

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const status = params.get('status');
      if (status === 'pendente' || status === 'conciliado' || status === 'estornado' || status === 'todos') this.status.set(status);
      const periodo = params.get('periodo');
      if (periodo && (/^\d{4}-\d{2}$/.test(periodo) || ['atual', 'anterior', 'ultimos3', 'ano', 'todos'].includes(periodo))) this.period.set(periodo);
      const categoria = params.get('categoria');
      if (categoria) this.category.set(categoria);
      const tipo = params.get('tipo');
      if ((tipo === 'entrada' || tipo === 'saida' || tipo === 'todos') && params.get('acao') !== 'novo') this.tipoFiltro.set(tipo);
      const movimento = params.get('movimento');
      if (movimento === 'operacionais' || movimento === 'interno' || movimento === 'todos') this.movimentoFiltro.set(movimento);
      if (params.get('comprovante') === 'pendente') this.comprovante.set('pendente');
      const acao = params.get('acao');
      if (acao === 'novo' && this.context.can('tesouraria:lancar')) {
        this.openCreate();
        const tipo = params.get('tipo');
        if (tipo === 'entrada' || tipo === 'saida') this.form.controls.tipo.setValue(tipo);
      }
      if (acao === 'repasse' && this.context.can('tesouraria:lancar') && this.repasseDisponivel()) this.openRepasse();
    });
    this.form.controls.tipo.valueChanges.pipe(takeUntilDestroyed()).subscribe(tipo => {
      this.formTipo.set(tipo);
      const list = this.tesouraria.categoriasPorTipo[tipo];
      if (!list.includes(this.form.controls.categoria.value)) {
        this.form.controls.categoria.setValue(list[0]);
      }
    });
    this.repasseOrigem.valueChanges.pipe(takeUntilDestroyed()).subscribe(value => {
      this.repasseOrigemId.set(value);
      this.repasseDestino.setValue('');
    });
  }

  private competenciaInicial(): string {
    const periodos = [...new Set(this.tesouraria.prestacoes().map(pc => pc.periodo))].sort().reverse();
    return periodos[0] ?? MOCK_TODAY.slice(0, 7);
  }

  openRepasse(): void {
    const origens = this.repasseOrigens();
    const origem = origens.some(u => u.id === this.context.homeUnit().id) ? this.context.homeUnit().id : origens[0]?.id ?? '';
    this.repasseOrigem.setValue(origem);
    this.repasseOrigemId.set(origem);
    this.repasseDestino.setValue('');
    this.repasseValor.setValue(500);
    this.repasseOpen.set(true);
  }

  submitRepasse(): void {
    if (this.repasseValor.invalid || !this.repasseDestino.value) {
      this.repasseValor.markAsTouched();
      return;
    }
    this.tesouraria.createRepasse({ origemId: this.repasseOrigem.value, destinoId: this.repasseDestino.value, valorCentavos: Math.round(this.repasseValor.value * 100) });
    this.repasseOpen.set(false);
  }

  homologarComStepUp(pc: PrestacaoContas): void {
    this.stepup.require(
      `Homologar a prestação de contas de ${this.base.unitName(pc.unidadeId)} (${pc.id})`,
      () => this.tesouraria.homologatePrestacao(pc.id)
    );
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.controls.tipo.enable();
    this.form.controls.unidadeId.enable();
    this.comprovanteNome.set(null);
    const unidadePadrao = this.unidadesOperacaoFinanceira()[0]?.id ?? '';
    this.form.reset({ descricao: '', categoria: 'Contribuições', tipo: 'entrada', valor: 100, conta: CONTAS_FINANCEIRAS[0], unidadeId: unidadePadrao, data: MOCK_TODAY });
    this.newOpen.set(true);
  }

  openEdit(tx: TransactionItem): void {
    this.editingId.set(tx.id);
    this.comprovanteNome.set(tx.comprovanteNome ?? null);
    this.form.reset({ descricao: tx.descricao, categoria: tx.categoria, tipo: tx.tipo, valor: tx.valorCentavos / 100, conta: tx.conta ?? CONTAS_FINANCEIRAS[0], unidadeId: tx.unidadeId, data: tx.data });
    this.form.controls.tipo.disable();
    this.form.controls.unidadeId.disable();
    this.formTipo.set(tx.tipo);
    this.newOpen.set(true);
  }

  submitTransaction(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const editing = this.editingId();
    const comprovante = this.comprovanteNome() ? { comprovanteNome: this.comprovanteNome()! } : {};
    if (editing) {
      this.tesouraria.updateTransaction(editing, { descricao: this.form.controls.descricao.value, categoria: this.form.controls.categoria.value, valorCentavos: Math.round(this.form.controls.valor.value * 100), conta: this.form.controls.conta.value, ...comprovante });
    } else {
      this.tesouraria.createTransaction({ descricao: this.form.controls.descricao.value, categoria: this.form.controls.categoria.value, tipo: this.form.controls.tipo.value, valorCentavos: Math.round(this.form.controls.valor.value * 100), unidadeId: this.form.controls.unidadeId.value, data: this.form.controls.data.value, conta: this.form.controls.conta.value, ...comprovante });
    }
    this.editingId.set(null);
    this.newOpen.set(false);
  }
}
