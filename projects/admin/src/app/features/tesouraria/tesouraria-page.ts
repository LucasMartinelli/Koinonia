import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, PercentPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { TransactionItem } from '../../core/models';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { StepUpService } from '../../core/stepup/step-up.service';
import { PrestacaoContas } from '../../core/models';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';

@Component({
  selector: 'app-tesouraria-page',
  imports: [CurrencyPipe, DatePipe, PercentPipe, RouterLink, ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent],
  template: `
    <div class="page-header">
      <div><h1>{{ title() }}</h1><p>Tesouraria 100% fictícia: valida navegação, isolamento e vocabulário, não operação real.</p></div>
      @if (view() === 'lancamentos') {
        <div class="header-actions">
          <ko-button label="Simular repasse" appearance="text" (clicked)="openRepasse()" />
          <ko-button label="Novo lançamento" appearance="outlined" (clicked)="openCreate()" />
        </div>
      }
    </div>

    @if (data.lastMutation()) { <div class="notice"><span>{{ data.lastMutation() }}</span><span class="mono">memória</span></div> }

    <div class="filters" aria-label="Seções da tesouraria">
      <a routerLink="/gestao/tesouraria/painel" class="filter-link">Painel</a>
      <a routerLink="/gestao/tesouraria/lancamentos" class="filter-link">Lançamentos</a>
      <a routerLink="/gestao/tesouraria/prestacao-contas" class="filter-link">Prestação de contas</a>
    </div>

    @if (view() === 'painel') {
      <section class="metric-grid">
        <article class="metric-card"><strong>{{ money(entradas()) | currency:'BRL':'symbol':'1.2-2' }}</strong><span>Entradas externas fictícias</span><small>sem repasses internos/estornados</small></article>
        <article class="metric-card"><strong>{{ money(saidas()) | currency:'BRL':'symbol':'1.2-2' }}</strong><span>Saídas fictícias</span><small>não usar como referência financeira</small></article>
        <article class="metric-card"><strong>{{ money(saldo()) | currency:'BRL':'symbol':'1.2-2' }}</strong><span>Saldo simulado</span><small>valores inventados</small></article>
        <article class="metric-card"><strong>{{ completude() | percent:'1.0-0' }}</strong><span>Completude de conciliação</span><small>{{ pendentes() }} pendente(s) de {{ elegiveis().length }} lançamento(s)</small></article>
      </section>
      <section class="panel"><header class="panel__header"><h2>O que exige atenção</h2></header><div class="panel__body">
        @if (pendentes() > 0) {
          <p>Há {{ pendentes() }} lançamento(s) fictício(s) pendentes de conciliação no recorte — a próxima ação é revisar em <a routerLink="/gestao/tesouraria/lancamentos">Lançamentos</a>.</p>
        } @else {
          <p>Nenhuma pendência fictícia de conciliação neste recorte.</p>
        }
        <p class="muted">Repasses internos são pareados e não entram como receita nova da consolidação. A fórmula/periodicidade real continua em discovery, não é presumida pelo mock.</p>
      </div></section>
    } @else if (view() === 'lancamentos') {
      <div class="filters" aria-label="Filtros de lançamentos">
        <label class="filter-field">Período
          <select [value]="period()" (change)="period.set($any($event.target).value)">
            <option value="todos">Todos</option>
            <option value="2026-12">Dezembro/2026</option>
            <option value="2026-11">Novembro/2026</option>
          </select>
        </label>
        <label class="filter-field">Categoria
          <select [value]="category()" (change)="category.set($any($event.target).value)">
            <option value="todas">Todas</option>
            @for (category of categories(); track category) { <option [value]="category">{{ category }}</option> }
          </select>
        </label>
        <span class="muted">{{ filteredTransactions().length }} de {{ data.transactions().length }} lançamentos fictícios</span>
      </div>
      <section class="panel table-scroll">
        <table class="dense-table">
          <thead><tr><th>ID</th><th>Data</th><th>Descrição</th><th>Categoria</th><th>Unidade</th><th>Status</th><th class="num">Valor</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (tx of filteredTransactions(); track tx.id) {
              <tr>
                <td class="mono">{{ tx.id }}</td><td class="mono">{{ tx.data | date:'dd/MM/yyyy' }}</td><td><strong>{{ tx.descricao }}</strong></td><td>{{ tx.categoria }}</td><td>{{ data.unitName(tx.unidadeId) }}</td>
                <td><ko-tag [value]="tx.status" [severity]="tx.status === 'conciliado' ? 'success' : tx.status === 'estornado' ? 'secondary' : 'warn'" /></td>
                <td class="num" [style.color]="tx.status === 'estornado' ? 'var(--color-text-secondary)' : tx.tipo === 'saida' ? 'var(--color-status-danger)' : 'var(--color-status-success)'">{{ tx.tipo === 'saida' ? '−' : '+' }}{{ money(tx.valorCentavos) | currency:'BRL':'symbol':'1.2-2' }}</td>
                <td class="row-actions">
                  <ko-button label="Editar" size="small" appearance="text" [disabled]="tx.status === 'estornado' || tx.movimentoInterno || !context.can('tesouraria:lancar')" (clicked)="openEdit(tx)" />
                  <ko-button label="Confirmar" size="small" appearance="text" [disabled]="tx.status !== 'pendente' || !context.can('tesouraria:confirmar')" (clicked)="data.confirmTransaction(tx.id)" />
                  <ko-button label="Estornar" size="small" appearance="text" severity="danger" [disabled]="tx.status === 'estornado' || !context.can('tesouraria:estornar')" (clicked)="data.reverseTransaction(tx.id)" />
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8" class="muted">Nenhum lançamento fictício com estes filtros. Este é o estado vazio de filtro sem resultado.</td></tr>
            }
          </tbody>
        </table>
      </section>
    } @else {
      <section class="metric-grid">
        <article class="metric-card"><strong>{{ money(entradas()) | currency:'BRL':'symbol':'1.2-2' }}</strong><span>Entradas externas no recorte</span><small>transferências internas separadas</small></article>
        <article class="metric-card"><strong>{{ money(saidas()) | currency:'BRL':'symbol':'1.2-2' }}</strong><span>Saídas no recorte</span><small>competência fictícia</small></article>
        <article class="metric-card"><strong>{{ pendentes() }}</strong><span>Pendências de conciliação</span><small>bloqueiam fechamento simulado</small></article>
        <article class="metric-card"><strong>{{ completude() | percent:'1.0-0' }}</strong><span>Completude do recorte</span><small>conciliados ÷ elegíveis</small></article>
      </section>
      <section class="panel table-scroll">
        <header class="panel__header"><h2>Fechamento por unidade — competência fictícia {{ competenciaPrestacao() }}</h2><span class="mono">aberta/devolvida → reaberta → enviada → homologada</span></header>
        <table class="dense-table">
          <thead><tr><th>Unidade</th><th class="num">Lançamentos</th><th class="num">Pendentes</th><th class="num">Completude</th><th>Prestação</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (row of prestacaoPorUnidade(); track row.unidadeId) {
              <tr>
                <td><strong>{{ data.unitName(row.unidadeId) }}</strong></td>
                <td class="num">{{ row.total }}</td>
                <td class="num">{{ row.pendentes }}</td>
                <td class="num">@if (row.total > 0) { {{ row.completude | percent:'1.0-0' }} } @else { — }</td>
                <td>
                  @if (row.prestacao; as pc) {
                    <ko-tag [value]="pc.status" [severity]="pc.status === 'homologada' ? 'success' : pc.status === 'enviada' ? 'info' : 'warn'" />
                  } @else {
                    <ko-tag value="sem lançamentos" severity="secondary" />
                  }
                </td>
                <td class="row-actions">
                  @if (row.prestacao; as pc) {
                    <ko-button label="Fechar" size="small" appearance="text" [disabled]="!['aberta','devolvida','reaberta'].includes(pc.status) || row.pendentes > 0 || !context.can('tesouraria:confirmar')" (clicked)="data.closePrestacao(pc.id)" />
                    <ko-button label="Reabrir" size="small" appearance="text" [disabled]="pc.status !== 'devolvida' || !context.can('tesouraria:confirmar')" (clicked)="data.reopenPrestacao(pc.id)" />
                    <ko-button label="Homologar" size="small" appearance="text" [disabled]="pc.status !== 'enviada' || !context.can('tesouraria:homologar')" (clicked)="homologarComStepUp(pc)" />
                    <ko-button label="Devolver" size="small" appearance="text" severity="danger" [disabled]="pc.status !== 'enviada' || !context.can('tesouraria:homologar')" (clicked)="devolverPrestacao(pc)" />
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="muted">Nenhuma unidade com prestação fictícia neste recorte.</td></tr>
            }
          </tbody>
        </table>
        <p class="prestacao-hint muted">“Fechar” só fica disponível sem pendências de conciliação na unidade; devoluções podem ser reabertas para ajuste antes do reenvio — a tesouraria da instância superior então homologa. Na operação real, homologar é ação restrita e delegada, não decorre do cargo sozinho.</p>
      </section>
    }

    <p-dialog header="Repasse interno entre unidades — simulação" [(visible)]="repasseOpen" [modal]="true" [style]="{width: '36rem'}">
      <form class="form-grid" (submit)="submitRepasse(); $event.preventDefault()">
        <p class="form-wide muted">Fluxo financeiro interno fictício, sem presumir direção nem fórmula real. A simulação cria <strong>dois lançamentos vinculados</strong> — saída na origem e entrada no destino — marcados como movimento interno para não virar receita nova na consolidação.</p>
        <div class="field">
          <label for="repasse-origem">Origem fictícia</label>
          <select id="repasse-origem" [formControl]="repasseOrigem">
            @for (unit of repasseOrigens(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="repasse-destino">Destino fictício</label>
          <select id="repasse-destino" [formControl]="repasseDestino">
            @for (unit of repasseDestinos(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="repasse-valor">Valor fictício</label>
          <input id="repasse-valor" type="number" min="1" step="0.01" [formControl]="repasseValor" />
          @if (repasseValor.touched && repasseValor.invalid) { <small class="field-error">Informe um valor maior que zero.</small> }
        </div>
        <div class="form-wide"><ko-button label="Simular repasse pareado" type="submit" [disabled]="repasseValor.invalid || repasseDestinos().length === 0" /></div>
      </form>
    </p-dialog>

    <p-dialog [header]="editingId() ? 'Editar lançamento — simulação' : 'Novo lançamento — simulação'" [(visible)]="newOpen" [modal]="true" [style]="{width: '36rem'}">
      <form [formGroup]="form" (ngSubmit)="submitTransaction()" class="form-grid">
        <div class="field form-wide"><label for="tx-description">Descrição fictícia</label><input id="tx-description" formControlName="descricao" autocomplete="off" />
          @if (form.controls.descricao.touched && form.controls.descricao.invalid) { <small class="field-error">Descreva com ao menos 4 caracteres.</small> }
        </div>
        <div class="field"><label for="tx-category">Categoria</label><select id="tx-category" formControlName="categoria">@for (cat of categoriesForType(); track cat) { <option [value]="cat">{{ cat }}</option> }</select></div>
        <div class="field"><label for="tx-value">Valor</label><input id="tx-value" type="number" min="0.01" step="0.01" formControlName="valor" />
          @if (form.controls.valor.touched && form.controls.valor.invalid) { <small class="field-error">Informe um valor maior que zero.</small> }
        </div>
        <div class="field"><label for="tx-type">Tipo</label><select id="tx-type" formControlName="tipo"><option value="entrada">Entrada</option><option value="saida">Saída</option></select></div>
        <div class="field"><label for="tx-unit">Unidade</label><select id="tx-unit" formControlName="unidadeId">@for (unit of context.allowedUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }</select></div>
        @if (editingId()) { <p class="muted form-wide">Edição fictícia de {{ editingId() }}: tipo, unidade e data permanecem — apenas descrição, categoria e valor mudam em memória.</p> }
        @else { <p class="muted form-wide">O lançamento entra como pendente e existe apenas nesta sessão.</p> }
        <div class="form-wide"><ko-button [label]="editingId() ? 'Salvar edição simulada' : 'Simular lançamento'" type="submit" [disabled]="form.invalid" /></div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .filter-link{border:1px solid var(--color-border-subtle);border-radius:var(--radius-button);padding:7px 10px;text-decoration:none;color:var(--color-text-secondary);font-weight:700}
    .filter-link:hover{color:var(--color-brand-primary-strong);border-color:var(--color-brand-primary)}
    .filter-field{display:inline-flex;align-items:center;gap:6px;color:var(--color-text-secondary);font-size:12px;font-weight:700}
    .filter-field select{border:1px solid var(--color-border-subtle);border-radius:var(--radius-button);padding:7px 10px;background:var(--color-surface-canvas);color:var(--color-text-primary)}
    .prestacao-hint{padding:0 var(--space-4) var(--space-3);margin:0;font-size:12px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TesourariaPage {
  readonly view = input('painel');
  readonly data = inject(GestaoDataRepository);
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
    saida: ['Operação', 'Utilidades', 'Ensino', 'Ocupação', 'Ação social fictícia', 'Outras saídas']
  };
  readonly form = new FormGroup({
    descricao: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    categoria: new FormControl('Contribuições', { nonNullable: true, validators: [Validators.required] }),
    tipo: new FormControl<'entrada' | 'saida'>('entrada', { nonNullable: true, validators: [Validators.required] }),
    valor: new FormControl(100, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] })
  });

  readonly title = computed(() => ({ painel: 'Tesouraria — painel', lancamentos: 'Tesouraria — lançamentos' } as Record<string,string>)[this.view()] ?? 'Tesouraria — prestação de contas');
  readonly elegiveis = computed(() => this.data.transactions().filter(t => t.status !== 'estornado'));
  readonly entradas = computed(() => this.elegiveis().filter(t => t.tipo === 'entrada' && !t.movimentoInterno).reduce((s,t) => s + t.valorCentavos, 0));
  readonly saidas = computed(() => this.elegiveis().filter(t => t.tipo === 'saida' && !t.movimentoInterno).reduce((s,t) => s + t.valorCentavos, 0));
  readonly saldo = computed(() => this.entradas() - this.saidas());
  readonly pendentes = computed(() => this.elegiveis().filter(t => t.status === 'pendente').length);
  readonly completude = computed(() => {
    const total = this.elegiveis().length;
    return total === 0 ? 0 : this.elegiveis().filter(t => t.status === 'conciliado').length / total;
  });
  readonly categories = computed(() => [...new Set(this.data.transactions().map(t => t.categoria))].sort());
  readonly competenciaPrestacao = computed(() => [...new Set(this.data.prestacoes().map(item => item.competencia ?? item.periodo))].sort().join(', ') || 'sem fixtures');

  readonly formTipo = signal<'entrada' | 'saida'>('entrada');
  readonly repasseOrigemId = signal('setor-norte');

  readonly categoriesForType = computed(() => this.categoriesByType[this.formTipo()]);

  readonly repasseOrigens = computed(() => this.context.allowedUnits().filter(unit => unit.tipo === 'setor' || unit.tipo === 'campo' || unit.tipo === 'congregacao'));

  readonly repasseDestinos = computed(() => this.repasseOrigens().filter(unit => unit.id !== this.repasseOrigemId()));

  readonly filteredTransactions = computed(() => {
    const period = this.period();
    const category = this.category();
    return this.data.transactions().filter(tx =>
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
    return this.data.prestacoes().map(pc => {
      const stat = stats.get(`${pc.unidadeId}|${pc.periodo}`) ?? { total: 0, pendentes: 0, conciliados: 0 };
      const completude = stat.total === 0 ? 0 : stat.conciliados / stat.total;
      return { unidadeId: pc.unidadeId, ...stat, completude, prestacao: pc };
    }).sort((a, b) => a.unidadeId.localeCompare(b.unidadeId));
  });

  money(valorCentavos: number): number {
    return valorCentavos / 100;
  }

  devolverPrestacao(pc: PrestacaoContas): void {
    this.data.returnPrestacao(pc.id, 'Ajuste fictício solicitado pela homologação — demonstração de devolução e reabertura.');
  }

  constructor() {
    this.form.controls.tipo.valueChanges.subscribe(tipo => {
      this.formTipo.set(tipo);
      const list = this.categoriesByType[tipo];
      if (!list.includes(this.form.controls.categoria.value)) {
        this.form.controls.categoria.setValue(list[0]);
      }
    });
    this.repasseOrigem.valueChanges.subscribe(value => {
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
    this.data.createRepasse({ origemId: this.repasseOrigem.value, destinoId: this.repasseDestino.value, valorCentavos: Math.round(this.repasseValor.value * 100) });
    this.repasseOpen.set(false);
  }

  homologarComStepUp(pc: PrestacaoContas): void {
    this.stepup.require(
      `Homologar a prestação de contas fictícia de ${this.data.unitName(pc.unidadeId)} (${pc.id})`,
      () => this.data.homologatePrestacao(pc.id)
    );
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.controls.tipo.enable();
    this.form.controls.unidadeId.enable();
    this.form.reset({ descricao: '', categoria: 'Contribuições', tipo: 'entrada', valor: 100, unidadeId: this.context.unitId() });
    this.newOpen.set(true);
  }

  openEdit(tx: TransactionItem): void {
    this.editingId.set(tx.id);
    this.form.reset({ descricao: tx.descricao, categoria: tx.categoria, tipo: tx.tipo, valor: tx.valorCentavos / 100, unidadeId: tx.unidadeId });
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
      this.data.updateTransaction(editing, { descricao: this.form.controls.descricao.value, categoria: this.form.controls.categoria.value, valorCentavos: Math.round(this.form.controls.valor.value * 100) });
    } else {
      this.data.createTransaction({ descricao: this.form.controls.descricao.value, categoria: this.form.controls.categoria.value, tipo: this.form.controls.tipo.value, valorCentavos: Math.round(this.form.controls.valor.value * 100), unidadeId: this.form.controls.unidadeId.value });
    }
    this.editingId.set(null);
    this.newOpen.set(false);
  }
}
