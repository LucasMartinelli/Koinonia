import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import {DatePipe, PercentPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MOCK_TODAY } from '../../core/clock';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { TransactionItem } from '../../core/models';
import { StepUpService } from '../../core/stepup/step-up.service';
import { PrestacaoContas } from '../../core/models';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { StatusSeverityPipe } from '../../shared/pipes/status-severity.pipe';
import { BrlCentavosPipe } from '../../shared/pipes/brl-centavos.pipe';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { inputValue } from '../../shared/input-value';

@Component({
  selector: 'app-tesouraria-page',
  imports: [DatePipe, PercentPipe, RouterLink, ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent, StatusSeverityPipe, BrlCentavosPipe, KoPageHeaderComponent],
  template: `
    <ko-page-header [title]="title()" description="Gestão financeira com lançamentos, conciliação e prestação de contas.">
      @if (view() === 'lancamentos') {
        <ko-button label="Novo repasse" appearance="text" (clicked)="openRepasse()" />
        <ko-button label="Novo lançamento" appearance="outlined" (clicked)="openCreate()" />
      }
    </ko-page-header>


    <div class="filters" aria-label="Seções da tesouraria">
      <a routerLink="/gestao/tesouraria/painel" class="filter-link" [class.filter-link--active]="view() === 'painel'">Painel</a>
      <a routerLink="/gestao/tesouraria/lancamentos" class="filter-link" [class.filter-link--active]="view() === 'lancamentos'">Lançamentos</a>
      <a routerLink="/gestao/tesouraria/prestacao-contas" class="filter-link" [class.filter-link--active]="view() === 'prestacao-contas'">Prestação de contas</a>
    </div>

    @if (view() === 'painel') {
      <section class="metric-grid">
        <article class="metric-card metric-card--hero"><strong>{{ saldo() | brlCentavos }}</strong><span>Saldo consolidado</span><small>sem repasses internos ou estornados</small></article>
        <article class="metric-card"><strong>{{ entradas() | brlCentavos }}</strong><span>Entradas</span><small>sem repasses internos ou estornados</small></article>
        <article class="metric-card"><strong>{{ saidas() | brlCentavos }}</strong><span>Saídas</span><small>despesas operacionais</small></article>
        <article class="metric-card"><strong>{{ completude() | percent:'1.0-0' }}</strong><span>Conciliação</span><small>{{ pendentes() }} pendente(s) de {{ elegiveis().length }} lançamento(s)</small></article>
      </section>
      <section class="panel"><header class="panel__header"><h2>O que exige atenção</h2></header><div class="panel__body">
        @if (pendentes() > 0) {
          <p>Há {{ pendentes() }} lançamento(s) pendente(s) de conciliação — a próxima ação é revisar em <a routerLink="/gestao/tesouraria/lancamentos">Lançamentos</a>.</p>
        } @else {
          <p>Nenhuma pendência de conciliação no momento.</p>
        }
        <p class="muted">Repasses internos são pareados e não entram como receita nova na consolidação.</p>
      </div></section>
    } @else if (view() === 'lancamentos') {
      <div class="filters" aria-label="Filtros de lançamentos">
        <label class="filter-field">Período
          <select [value]="period()" (change)="period.set(inputValue($event))">
            <option value="todos">Todos</option>
            <option value="2026-12">Dezembro/2026</option>
            <option value="2026-11">Novembro/2026</option>
          </select>
        </label>
        <label class="filter-field">Categoria
          <select [value]="category()" (change)="category.set(inputValue($event))">
            <option value="todas">Todas</option>
            @for (category of categories(); track category) { <option [value]="category">{{ category }}</option> }
          </select>
        </label>
        <span class="muted">{{ filteredTransactions().length }} de {{ tesouraria.transactions().length }} lançamentos</span>
      </div>
      <section class="panel table-scroll">
        <table class="dense-table">
          <thead><tr><th>ID</th><th>Data</th><th>Descrição</th><th>Categoria</th><th>Unidade</th><th>Status</th><th class="num">Valor</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (tx of filteredTransactions(); track tx.id) {
              <tr>
                <td class="mono">{{ tx.id }}</td><td class="mono">{{ tx.data | date:'dd/MM/yyyy' }}</td><td><strong>{{ tx.descricao }}</strong>@if (tx.comprovanteNome) { <br><small class="muted">comprovante: {{ tx.comprovanteNome }}</small> }@if (tx.motivoEstorno) { <br><small class="muted">estornado: {{ tx.motivoEstorno }}</small> }</td><td>{{ tx.categoria }}</td><td>{{ base.unitName(tx.unidadeId) }}</td>
                <td><ko-tag [value]="tx.status" [severity]="tx.status | statusSeverity" /></td>
                <td class="num" [style.color]="tx.status === 'estornado' ? 'var(--color-text-secondary)' : tx.tipo === 'saida' ? 'var(--color-status-danger)' : 'var(--color-status-success)'">{{ tx.tipo === 'saida' ? '−' : '+' }}{{ tx.valorCentavos | brlCentavos }}</td>
                <td class="row-actions">
                  <ko-button label="Editar" size="small" appearance="text" [disabled]="tx.status === 'estornado' || tx.movimentoInterno || !context.can('tesouraria:lancar')" (clicked)="openEdit(tx)" />
                  <ko-button label="Confirmar" size="small" appearance="text" [disabled]="tx.status !== 'pendente' || !context.can('tesouraria:confirmar')" (clicked)="tesouraria.confirmTransaction(tx.id)" />
                  <ko-button label="Estornar" size="small" appearance="text" severity="danger" [disabled]="tx.status === 'estornado' || !context.can('tesouraria:estornar')" (clicked)="openEstorno(tx)" />
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="muted">Nenhum lançamento encontrado com estes filtros.</td></tr>
            }
          </tbody>
        </table>
      </section>
    } @else {
      <section class="metric-grid">
        <article class="metric-card"><strong>{{ entradas() | brlCentavos }}</strong><span>Entradas</span><small>transferências internas separadas</small></article>
        <article class="metric-card"><strong>{{ saidas() | brlCentavos }}</strong><span>Saídas</span><small>competência atual</small></article>
        <article class="metric-card"><strong>{{ pendentes() }}</strong><span>Pendências de conciliação</span><small>bloqueiam o fechamento</small></article>
        <article class="metric-card"><strong>{{ completude() | percent:'1.0-0' }}</strong><span>Conciliação</span><small>percentual de lançamentos conciliados</small></article>
      </section>
      <section class="panel table-scroll">
        <header class="panel__header"><h2>Fechamento por unidade — competência {{ competenciaPrestacao() }}</h2><span class="mono">acompanhamento do fechamento</span></header>
        <table class="dense-table">
          <thead><tr><th>Unidade</th><th class="num">Lançamentos</th><th class="num">Pendentes</th><th class="num">Conciliação</th><th>Prestação</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (row of prestacaoPorUnidade(); track row.unidadeId) {
              <tr>
                <td><strong>{{ base.unitName(row.unidadeId) }}</strong></td>
                <td class="num">{{ row.total }}</td>
                <td class="num">{{ row.pendentes }}</td>
                <td class="num">@if (row.total > 0) { {{ row.completude | percent:'1.0-0' }} } @else { — }</td>
                <td>
                  @if (row.prestacao; as pc) {
                    <ko-tag [value]="pc.status" [severity]="pc.status | statusSeverity" />
                    @if (pc.motivoDevolucao) { <br><small class="muted">{{ pc.motivoDevolucao }}</small> }
                  } @else {
                    <ko-tag value="sem lançamentos" severity="secondary" />
                  }
                </td>
                <td class="row-actions">
                  @if (row.prestacao; as pc) {
                    <ko-button label="Fechar" size="small" appearance="text" [disabled]="!['aberta','devolvida','reaberta'].includes(pc.status) || row.pendentes > 0 || !context.can('tesouraria:confirmar')" (clicked)="tesouraria.closePrestacao(pc.id)" />
                    <ko-button label="Reabrir" size="small" appearance="text" [disabled]="pc.status !== 'devolvida' || !context.can('tesouraria:confirmar')" (clicked)="tesouraria.reopenPrestacao(pc.id)" />
                    <ko-button label="Homologar" size="small" appearance="text" [disabled]="pc.status !== 'enviada' || !context.can('tesouraria:homologar')" (clicked)="homologarComStepUp(pc)" />
                    <ko-button label="Devolver" size="small" appearance="text" severity="danger" [disabled]="pc.status !== 'enviada' || !context.can('tesouraria:homologar')" (clicked)="devolverPrestacao(pc)" />
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="muted">Nenhuma prestação encontrada.</td></tr>
            }
          </tbody>
        </table>
        <p class="prestacao-hint muted">O fechamento só é liberado quando não há pendências de conciliação. Devoluções podem ser reabertas para ajuste antes do reenvio; a homologação final é da tesouraria superior.</p>
      </section>
    }

    <p-dialog header="Repasse interno entre unidades" [(visible)]="repasseOpen" [modal]="true" [style]="{width: '36rem'}">
      <form class="form-grid" (submit)="submitRepasse(); $event.preventDefault()">
        <p class="form-wide muted">O repasse cria <strong>dois lançamentos vinculados</strong> — saída na origem e entrada no destino — marcados como movimento interno para não virar receita nova na consolidação.</p>
        <div class="field">
          <label for="repasse-origem">Origem</label>
          <select id="repasse-origem" [formControl]="repasseOrigem">
            @for (unit of repasseOrigens(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="repasse-destino">Destino</label>
          <select id="repasse-destino" [formControl]="repasseDestino">
            @for (unit of repasseDestinos(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="repasse-valor">Valor</label>
          <input id="repasse-valor" type="number" min="1" step="0.01" [formControl]="repasseValor" />
          @if (repasseValor.touched && repasseValor.invalid) { <small class="field-error">Informe um valor maior que zero.</small> }
        </div>
        <div class="form-wide"><ko-button label="Criar repasse" type="submit" [disabled]="repasseValor.invalid || repasseDestinos().length === 0" /></div>
      </form>
    </p-dialog>

    <p-dialog [header]="editingId() ? 'Editar lançamento' : 'Novo lançamento'" [(visible)]="newOpen" [modal]="true" [style]="{width: '36rem'}">
      <form [formGroup]="form" (ngSubmit)="submitTransaction()" class="form-grid">
        <div class="field form-wide"><label for="tx-description">Descrição</label><input id="tx-description" formControlName="descricao" autocomplete="off" />
          @if (form.controls.descricao.touched && form.controls.descricao.invalid) { <small class="field-error">Descreva com ao menos 4 caracteres.</small> }
        </div>
        <div class="field"><label for="tx-category">Categoria</label><select id="tx-category" formControlName="categoria">@for (cat of categoriesForType(); track cat) { <option [value]="cat">{{ cat }}</option> }</select></div>
        <div class="field"><label for="tx-value">Valor</label><input id="tx-value" type="number" min="0.01" step="0.01" formControlName="valor" />
          @if (form.controls.valor.touched && form.controls.valor.invalid) { <small class="field-error">Informe um valor maior que zero.</small> }
        </div>
        <div class="field"><label for="tx-type">Tipo</label><select id="tx-type" formControlName="tipo"><option value="entrada">Entrada</option><option value="saida">Saída</option></select></div>
        <div class="field"><label for="tx-unit">Unidade</label><select id="tx-unit" formControlName="unidadeId">@for (unit of context.allowedUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }</select></div>
        @if (!editingId()) {
          <div class="field"><label for="tx-date">Data do lançamento</label><input id="tx-date" type="date" formControlName="data" />
            @if (form.controls.data.touched && form.controls.data.invalid) { <small class="field-error">Informe a data do lançamento.</small> }
          </div>
          <div class="field"><label for="tx-comprovante">Comprovante</label><input id="tx-comprovante" type="file" (change)="comprovanteSelecionado($event)" />
            @if (comprovanteNome()) { <small class="muted">Anexado: {{ comprovanteNome() }}</small> }
          </div>
        }
        @if (editingId()) { <p class="muted form-wide">Edição de {{ editingId() }}: tipo, unidade e data permanecem inalterados.</p> }
        @else { <p class="muted form-wide">O lançamento entra como pendente de conciliação.</p> }
        <div class="form-wide"><ko-button [label]="editingId() ? 'Salvar alterações' : 'Criar lançamento'" type="submit" [disabled]="form.invalid" /></div>
      </form>
    </p-dialog>

    <p-dialog header="Estornar lançamento" [visible]="estornoTx() !== null" (visibleChange)="!$event && estornoTx.set(null)" [modal]="true" [style]="{width: '32rem'}">
      @if (estornoTx(); as tx) {
        <form class="form-grid" (submit)="confirmarEstorno(); $event.preventDefault()">
          <p class="form-wide muted">O estorno de <strong>{{ tx.id }}</strong> fica registrado com motivo e, quando existe, estorna também o par interno vinculado. O lançamento original não é apagado — a trilha é preservada.</p>
          <div class="field form-wide"><label for="estorno-motivo">Motivo do estorno</label><textarea id="estorno-motivo" rows="3" [formControl]="estornoMotivo"></textarea>
            @if (estornoMotivo.touched && estornoMotivo.invalid) { <small class="field-error">Descreva o motivo com ao menos 6 caracteres.</small> }
          </div>
          <div class="form-wide"><ko-button label="Confirmar estorno" severity="danger" type="submit" [disabled]="estornoMotivo.invalid" /></div>
        </form>
      }
    </p-dialog>

    <p-dialog header="Devolver prestação de contas" [visible]="devolucaoPc() !== null" (visibleChange)="!$event && devolucaoPc.set(null)" [modal]="true" [style]="{width: '32rem'}">
      @if (devolucaoPc(); as pc) {
        <form class="form-grid" (submit)="confirmarDevolucao(); $event.preventDefault()">
          <p class="form-wide muted">A devolução de <strong>{{ pc.id }}</strong> ({{ base.unitName(pc.unidadeId) }} — {{ pc.periodo }}) precisa apontar o que a igreja deve ajustar; o motivo fica registrado na trilha e visível para a tesouraria local.</p>
          <div class="field form-wide"><label for="devolucao-motivo">Motivo da devolução</label><textarea id="devolucao-motivo" rows="3" [formControl]="devolucaoMotivo"></textarea>
            @if (devolucaoMotivo.touched && devolucaoMotivo.invalid) { <small class="field-error">Descreva o motivo com ao menos 10 caracteres.</small> }
          </div>
          <div class="form-wide"><ko-button label="Confirmar devolução" severity="danger" type="submit" [disabled]="devolucaoMotivo.invalid" /></div>
        </form>
      }
    </p-dialog>
  `,
  styles: [`
    .filter-link{display:inline-flex;align-items:center;min-height:32px;border:1px solid color-mix(in srgb, var(--color-border-subtle) 86%, transparent);border-radius:8px;padding:6px 10px;text-decoration:none;color:var(--color-text-secondary);font-size:12px;font-weight:700;background:var(--color-surface-canvas);transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),border-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .filter-link:hover,.filter-link:focus-visible{color:var(--color-brand-primary);border-color:color-mix(in srgb, var(--color-brand-primary) 26%, var(--color-border-subtle));background:color-mix(in srgb, var(--color-brand-primary) 4%, var(--color-surface-canvas))}
    .filter-link--active{color:var(--color-brand-primary);border-color:color-mix(in srgb, var(--color-brand-primary) 30%, var(--color-border-subtle));background:color-mix(in srgb, var(--color-brand-primary) 8%, var(--color-surface-canvas))}
    .filter-link--active:hover,.filter-link--active:focus-visible{color:var(--color-brand-primary);border-color:color-mix(in srgb, var(--color-brand-primary) 38%, var(--color-border-subtle))}
    .filter-field{display:inline-flex;align-items:center;gap:6px;color:var(--color-text-secondary);font-size:12px;font-weight:700}
    .filter-field select{border:1px solid var(--color-border-subtle);border-radius:var(--radius-button);padding:7px 10px;background:var(--color-surface-canvas);color:var(--color-text-primary)}
    .prestacao-hint{padding:0 var(--space-4) var(--space-3);margin:0;font-size:12px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TesourariaPage {
  readonly inputValue = inputValue;
  readonly view = input('painel');
  readonly base = inject(GestaoBaseRepository);
  readonly tesouraria = inject(TesourariaRepository);
  private readonly stepup = inject(StepUpService);
  readonly context = inject(AppContextService);
  readonly newOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly period = signal('todos');
  readonly category = signal('todas');
  readonly repasseOpen = signal(false);
  readonly repasseOrigem = new FormControl('setor-norte', { nonNullable: true });
  readonly repasseDestino = new FormControl('', { nonNullable: true });
  readonly repasseValor = new FormControl(500, { nonNullable: true, validators: [Validators.required, Validators.min(1)] });
  readonly categoriesByType: Record<'entrada' | 'saida', string[]> = {
    entrada: ['Dízimos e ofertas', 'Contribuições', 'Ofertas destinadas', 'Outras entradas'],
    saida: ['Operação', 'Utilidades', 'Ensino', 'Ocupação', 'Ação social', 'Outras saídas']
  };
  readonly form = new FormGroup({
    descricao: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    categoria: new FormControl('Contribuições', { nonNullable: true, validators: [Validators.required] }),
    tipo: new FormControl<'entrada' | 'saida'>('entrada', { nonNullable: true, validators: [Validators.required] }),
    valor: new FormControl(100, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] }),
    data: new FormControl(MOCK_TODAY, { nonNullable: true, validators: [Validators.required] })
  });
  readonly comprovanteNome = signal<string | null>(null);
  readonly estornoTx = signal<TransactionItem | null>(null);
  readonly estornoMotivo = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] });
  readonly devolucaoPc = signal<PrestacaoContas | null>(null);
  readonly devolucaoMotivo = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10)] });

  readonly title = computed(() => ({ painel: 'Tesouraria — painel', lancamentos: 'Tesouraria — lançamentos' } as Record<string,string>)[this.view()] ?? 'Tesouraria — prestação de contas');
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
  readonly competenciaPrestacao = computed(() => [...new Set(this.tesouraria.prestacoes().map(item => item.competencia ?? item.periodo))].sort().join(', ') || 'sem competência');

  readonly formTipo = signal<'entrada' | 'saida'>('entrada');
  readonly repasseOrigemId = signal('setor-norte');

  readonly categoriesForType = computed(() => this.categoriesByType[this.formTipo()]);

  readonly repasseOrigens = computed(() => this.context.allowedUnits().filter(unit => unit.tipo === 'setor' || unit.tipo === 'campo' || unit.tipo === 'igreja'));

  readonly repasseDestinos = computed(() => this.repasseOrigens().filter(unit => unit.id !== this.repasseOrigemId()));

  readonly filteredTransactions = computed(() => {
    const period = this.period();
    const category = this.category();
    return this.tesouraria.transactions().filter(tx =>
      (period === 'todos' || tx.data.startsWith(period)) &&
      (category === 'todas' || tx.categoria === category)
    );
  });

  readonly prestacaoPorUnidade = computed(() => {
    const stats = new Map<string, { total: number; pendentes: number; conciliados: number }>();
    for (const tx of this.elegiveis()) {
      const key = `${tx.unidadeId}|${tx.data.slice(0, 7)}`;
      const row = stats.get(key) ?? { total: 0, pendentes: 0, conciliados: 0 };
      row.total += 1;
      if (tx.status === 'pendente') row.pendentes += 1;
      if (tx.status === 'conciliado') row.conciliados += 1;
      stats.set(key, row);
    }
    return this.tesouraria.prestacoes().map(pc => {
      const stat = stats.get(`${pc.unidadeId}|${pc.periodo}`) ?? { total: 0, pendentes: 0, conciliados: 0 };
      const completude = stat.total === 0 ? 0 : stat.conciliados / stat.total;
      return { unidadeId: pc.unidadeId, ...stat, completude, prestacao: pc };
    }).sort((a, b) => a.unidadeId.localeCompare(b.unidadeId));
  });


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
    this.form.controls.tipo.valueChanges.pipe(takeUntilDestroyed()).subscribe(tipo => {
      this.formTipo.set(tipo);
      const list = this.categoriesByType[tipo];
      if (!list.includes(this.form.controls.categoria.value)) {
        this.form.controls.categoria.setValue(list[0]);
      }
    });
    this.repasseOrigem.valueChanges.pipe(takeUntilDestroyed()).subscribe(value => {
      this.repasseOrigemId.set(value);
      this.repasseDestino.setValue('');
    });
  }

  openRepasse(): void {
    const origens = this.repasseOrigens();
    const origem = origens.some(u => u.id === this.context.unitId()) ? this.context.unitId() : origens[0]?.id ?? 'setor-norte';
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
    this.form.reset({ descricao: '', categoria: 'Contribuições', tipo: 'entrada', valor: 100, unidadeId: this.context.unitId(), data: MOCK_TODAY });
    this.newOpen.set(true);
  }

  openEdit(tx: TransactionItem): void {
    this.editingId.set(tx.id);
    this.comprovanteNome.set(null);
    this.form.reset({ descricao: tx.descricao, categoria: tx.categoria, tipo: tx.tipo, valor: tx.valorCentavos / 100, unidadeId: tx.unidadeId, data: tx.data });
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
    if (editing) {
      this.tesouraria.updateTransaction(editing, { descricao: this.form.controls.descricao.value, categoria: this.form.controls.categoria.value, valorCentavos: Math.round(this.form.controls.valor.value * 100) });
    } else {
      this.tesouraria.createTransaction({ descricao: this.form.controls.descricao.value, categoria: this.form.controls.categoria.value, tipo: this.form.controls.tipo.value, valorCentavos: Math.round(this.form.controls.valor.value * 100), unidadeId: this.form.controls.unidadeId.value, data: this.form.controls.data.value, ...(this.comprovanteNome() ? { comprovanteNome: this.comprovanteNome()! } : {}) });
    }
    this.editingId.set(null);
    this.newOpen.set(false);
  }
}
