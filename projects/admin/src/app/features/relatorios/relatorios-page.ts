import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { AvisosRepository } from '../../core/data/avisos.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { RelatoriosRepository } from '../../core/data/relatorios.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { ReportCoverageItem, ReportSubmission, UNITS } from '../../core/models';
import { formatarBrlCentavos } from '../../shared/pipes/brl-centavos.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { inputValue } from '../../shared/input-value';
import { MOCK_TODAY } from '../../core/clock';

interface BarRow {
  label: string;
  value: number;
  pct?: number;
  hint?: string;
}

type RelatorioId = 'rol-membros' | 'cadastros-incompletos' | 'aniversariantes' | 'livro-caixa' | 'pendencias-conciliacao';

interface RelatorioDef {
  id: RelatorioId;
  nome: string;
  dominio: 'pessoas' | 'tesouraria';
  descricao: string;
  parametro: 'nenhum' | 'mes' | 'competencia';
}

const CATALOGO: RelatorioDef[] = [
  { id: 'rol-membros', nome: 'Rol de membros', dominio: 'pessoas', descricao: 'Pessoas ativas da unidade com vínculo e admissão.', parametro: 'nenhum' },
  { id: 'cadastros-incompletos', nome: 'Cadastros incompletos', dominio: 'pessoas', descricao: 'Pendências cadastrais: nascimento, foto e contato.', parametro: 'nenhum' },
  { id: 'aniversariantes', nome: 'Aniversariantes do mês', dominio: 'pessoas', descricao: 'Dia/mês, nome e unidade — nunca ano nem telefone.', parametro: 'mes' },
  { id: 'livro-caixa', nome: 'Livro-caixa', dominio: 'tesouraria', descricao: 'Lançamentos da competência em ordem cronológica com saldo evolutivo.', parametro: 'competencia' },
  { id: 'pendencias-conciliacao', nome: 'Pendências de conciliação', dominio: 'tesouraria', descricao: 'Lançamentos pendentes que bloqueiam o fechamento.', parametro: 'competencia' }
];

interface RelatorioLinhas {
  cabecalho: string[];
  linhas: string[][];
}

@Component({
  selector: 'app-relatorios-page',
  imports: [DatePipe, FormsModule, ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoPageHeaderComponent, KoButtonComponent, KoEmptyStateComponent, KoStatusIndicatorComponent],
  template: `
    <ko-page-header title="Relatórios" />

    @if (nivelSuperior()) {
      <section class="panel table-scroll governance-section">
        <header class="panel__header"><h2>Recebimento e conferência</h2><span class="meta">{{ rotuloNivel() }} · {{ pendentesRecebimento() }} aguardando ação</span></header>
        <table class="dense-table">
          <thead><tr><th>Peça</th><th>Origem</th><th>Competência</th><th>Status</th><th>Resumo</th><th class="num">Ações</th></tr></thead>
          <tbody>
            @for (item of circulacaoOrdenada(); track item.id) {
              <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                <td><strong>{{ item.tipo }}</strong><br><small class="muted">{{ dominioRotulo(item) }}</small></td>
                <td>{{ base.unitName(item.unidadeId) }}<br><small class="muted">destino: {{ destinoRotulo(item) }}</small></td>
                <td class="meta">{{ item.competencia }}</td>
                <td><ko-status-indicator [label]="reportStatusLabel(item.status)" [status]="item.status" />@if (item.devolucao) { <br><small class="devolucao">{{ item.devolucao }}</small> }</td>
                <td><small class="muted">{{ item.resumo }} · {{ item.linhas === 1 ? '1 linha' : item.linhas + ' linhas' }}</small>@if (item.recebidoEm) { <br><small class="muted">recebido em {{ item.recebidoEm | date:'dd/MM' }}<span>@if (item.recebidoPor) { · {{ item.recebidoPor }} }</span></small> }</td>
                <td class="row-actions">
                  <ko-button label="Receber" size="small" appearance="text" [disabled]="item.status !== 'enviado' || !relatoriosCirculacao.canReviewReport(item)" (clicked)="relatoriosCirculacao.receiveReport(item.id)" />
                  <ko-button label="Aceitar" size="small" appearance="text" [disabled]="item.status !== 'em-conferencia' || !relatoriosCirculacao.canReviewReport(item)" (clicked)="relatoriosCirculacao.concludeReport(item.id)" />
                  <ko-button label="Devolver" size="small" appearance="text" severity="danger" [disabled]="!['enviado','em-conferencia'].includes(item.status) || !relatoriosCirculacao.canReviewReport(item)" (clicked)="abrirDevolucaoRelatorio(item)" />
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6"><ko-empty-state title="Nenhuma peça formal aguardando recebimento." [compact]="true" /></td></tr>
            }
          </tbody>
        </table>
        <p class="prestacao-hint muted">Receber não é aceitar: o recebimento abre a conferência; aceite e devolução são atos posteriores, auditados. O nível superior acompanha etapas inferiores sem assumir a responsabilidade pela etapa delas.</p>
      </section>

      <section class="panel table-scroll governance-section">
        <header class="panel__header"><h2>Consolidação por igreja</h2><span class="meta">envio consolidado por igreja</span></header>
        <table class="dense-table">
          <thead><tr><th>Igreja</th><th class="num">Esperadas</th><th class="num">Enviadas</th><th class="num">Em conferência</th><th class="num">Recebidas</th><th class="num">Devolvidas</th><th class="num">Cobertura</th><th class="num">Detalhe</th></tr></thead>
          <tbody>
            @for (row of relatoriosCirculacao.reportCoverage(); track row.unidadeId) {
              <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                <td><strong>{{ base.unitName(row.unidadeId) }}</strong>@if (row.pendentes > 0) { <br><small class="muted">{{ row.pendentes === 1 ? '1 peça ainda não chegou' : row.pendentes + ' peças ainda não chegaram' }}</small> }</td>
                <td class="num">{{ row.esperados }}</td>
                <td class="num">{{ row.enviados }}</td>
                <td class="num">{{ row.emConferencia }}</td>
                <td class="num">{{ row.recebidos }}</td>
                <td class="num">{{ row.devolvidos }}</td>
                <td class="num">{{ percentualCobertura(row) }}%</td>
                <td class="row-actions">
                  <ko-button [label]="detalheUnidade() === row.unidadeId ? 'Ocultar' : 'Detalhar'" size="small" appearance="text" [disabled]="!context.can('relatorios:drilldown')" (clicked)="alternarDetalhe(row.unidadeId)" />
                </td>
              </tr>
            } @empty {
              <tr><td colspan="8"><ko-empty-state title="Nenhuma igreja reporta diretamente para este nível." [compact]="true" /></td></tr>
            }
          </tbody>
        </table>
        @if (!context.can('relatorios:drilldown')) {
          <p class="prestacao-hint muted">O consolidado permanece disponível em agregado. Detalhamento por peça exige a concessão específica de drill-down.</p>
        }
        @if (detalheCoverage(); as detail) {
          <div class="coverage-detail">
            <h3>{{ base.unitName(detail.unidadeId) }} — peças da competência</h3>
            @for (item of pecasDaUnidade(detail.unidadeId); track item.id) {
              <p><span class="meta">{{ item.id }}</span> <strong>{{ item.tipo }}</strong> · <ko-status-indicator [label]="reportStatusLabel(item.status)" [status]="item.status" /><br><small class="muted">{{ item.resumo }}</small></p>
            } @empty {
              <p class="muted">Nenhuma peça registrada para esta unidade.</p>
            }
          </div>
        }
      </section>
    }

    <section class="panel table-scroll">
      <header class="panel__header"><h2>Emissão de relatórios</h2><span class="meta">catálogo por competência · cada emissão fica registrada na trilha</span></header>
      <table class="dense-table">
        <thead><tr><th>Relatório</th><th>Domínio</th><th>Conteúdo</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (rel of catalogoVisivel(); track rel.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><strong>{{ rel.nome }}</strong></td>
              <td>{{ rel.dominio === 'pessoas' ? 'Secretaria' : 'Tesouraria' }}</td>
              <td><small class="muted">{{ rel.descricao }}</small></td>
              <td class="row-actions"><ko-button label="Emitir…" size="small" appearance="text" (clicked)="abrirEmissao(rel)" /></td>
            </tr>
          } @empty {
            <tr><td colspan="4"><ko-empty-state title="Nenhum relatório disponível para este perfil." message="A emissão depende da competência por domínio, não apenas do nível institucional." [compact]="true" /></td></tr>
          }
        </tbody>
      </table>
    </section>

    @if (emissoes().length > 0) {
      <section class="panel table-scroll">
        <header class="panel__header"><h2>Emissões registradas</h2><span class="meta">{{ emissoes().length }} nesta sessão</span></header>
        <table class="dense-table">
          <thead><tr><th>Registro</th><th>Detalhe</th><th>Emitido por</th><th>Data</th></tr></thead>
          <tbody>
            @for (emissao of emissoes(); track emissao.id) {
              <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
                <td class="meta">{{ emissao.id }}</td>
                <td><small>{{ emissao.detalhe }}</small></td>
                <td>{{ emissao.ator }}</td>
                <td class="meta">{{ emissao.data | date:'dd/MM/yyyy' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </section>
    }

    <div class="grid-2">
      @if (context.can('pessoas')) { <section class="panel">
        <header class="panel__header"><h2>Pessoas por unidade</h2><span class="meta">ativos × afastados</span></header>
        <div class="panel__body bar-list">
          @for (row of pessoasPorUnidade(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.value }}</span></div>
          } @empty { <p class="muted">Sem pessoas.</p> }
        </div>
      </section> }

      @if (context.can('solicitacoes')) { <section class="panel">
        <header class="panel__header"><h2>Solicitações por status</h2><span class="meta">fila da secretaria</span></header>
        <div class="panel__body bar-list">
          @for (row of solicitacoesPorStatus(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill bar-fill--warn" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.value }}</span></div>
          } @empty { <p class="muted">Sem solicitações.</p> }
        </div>
      </section> }

      @if (context.can('tesouraria')) { <section class="panel">
        <header class="panel__header"><h2>Tesouraria por categoria</h2><span class="meta">sem repasses internos</span></header>
        <div class="panel__body bar-list">
          @for (row of tesourariaPorCategoria(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill bar-fill--money" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.hint }}</span></div>
          } @empty { <p class="muted">Sem lançamentos.</p> }
        </div>
      </section> }

      @if (context.can('escalas') || context.can('avisos')) { <section class="panel">
        <header class="panel__header"><h2>Escalas e comunicação</h2><span class="meta">operação</span></header>
        <div class="panel__body bar-list">
          @for (row of operacao(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track">@if (row.pct !== undefined) { <span class="bar-fill bar-fill--info" [style.width.%]="row.pct"></span> }</div><span class="bar-value">{{ row.hint ?? row.value }}</span></div>
          }
        </div>
      </section> }
    </div>

    <section class="panel">
      <div class="panel__body"><p class="muted" style="margin:0"><strong>Origem:</strong> registros operacionais · <strong>atualizado em:</strong> 03/12/2026 · <strong>cobertura:</strong> {{ coberturaUnidades() }} de {{ unidadesOperacionaisNoRecorte() }} igrejas com registros. Pessoas são contadas pela igreja atual; repasses internos ficam fora da tesouraria consolidada.</p></div>
    </section>

    <ko-dialog header="Devolver relatório recebido" [visible]="devolucaoRelatorio() !== null" (visibleChange)="!$event && devolucaoRelatorio.set(null)" size="md">
      @if (devolucaoRelatorio(); as item) {
        <form #devolucaoRelatorioFormRef class="form-grid" (submit)="confirmarDevolucaoRelatorio(); $event.preventDefault()">
          <p class="form-wide"><strong>{{ item.tipo }}</strong> — {{ base.unitName(item.unidadeId) }}<br><small class="muted">A devolução precisa orientar a complementação; a peça volta para a unidade de origem.</small></p>
          <div class="field form-wide">
            <label for="report-return-reason">Motivo da devolução</label>
            <textarea id="report-return-reason" rows="3" [formControl]="devolucaoRelatorioMotivo"></textarea>
            @if (devolucaoRelatorioMotivo.touched && devolucaoRelatorioMotivo.invalid) { <small class="field-error">Informe o motivo com ao menos 8 caracteres.</small> }
          </div>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Confirmar devolução" severity="danger" [disabled]="devolucaoRelatorioMotivo.invalid" (clicked)="devolucaoRelatorioFormRef.requestSubmit()" />
        </ng-template>
      }
    </ko-dialog>

    <ko-dialog [header]="'Emitir — ' + (relatorioSelecionado()?.nome ?? '')" [visible]="emissaoAberta()" (visibleChange)="!$event && emissaoAberta.set(false)" size="xl">
      @if (relatorioSelecionado(); as rel) {
        <div class="form-grid">
          <div class="field">
            <label for="rel-unidade">Unidade</label>
            <p-select inputId="rel-unidade" [options]="unidadesElegivelis()" optionLabel="nome" optionValue="id" [ngModel]="paramUnidade()" (ngModelChange)="paramUnidade.set($event)" appendTo="body" />
          </div>
          @if (rel.parametro === 'mes') {
            <div class="field">
              <label for="rel-mes">Mês</label>
              <p-select inputId="rel-mes" [options]="meses" optionLabel="label" optionValue="value" [ngModel]="paramMes()" (ngModelChange)="paramMes.set($event)" appendTo="body" />
            </div>
          }
          @if (rel.parametro === 'competencia') {
            <div class="field">
              <label for="rel-competencia">Competência</label>
              <input id="rel-competencia" type="month" [value]="paramCompetencia()" (input)="paramCompetencia.set(inputValue($event))" />
            </div>
          }
          <p class="muted form-wide">A prévia abaixo é exatamente o conteúdo emitido. A emissão gera numeração sequencial, registra operador e parâmetros na trilha de auditoria e baixa o arquivo CSV.</p>

          <div class="form-wide preview-wrap table-scroll">
            @if (previa(); as linhas) {
              @if (linhas.linhas.length > 0) {
                <table class="dense-table">
                  <thead><tr>@for (coluna of linhas.cabecalho; track coluna) { <th>{{ coluna }}</th> }</tr></thead>
                  <tbody>
                    @for (linha of linhas.linhas.slice(0, 8); track $index) {
                      <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">@for (celula of linha; track $index) { <td>{{ celula }}</td> }</tr>
                    }
                  </tbody>
                </table>
                @if (linhas.linhas.length > 8) { <p class="muted"><small>Exibindo 8 de {{ linhas.linhas.length }} linhas — o arquivo emitido contém todas.</small></p> }
              } @else {
                <p class="muted">Sem movimento nos parâmetros escolhidos — a emissão registra zeros explícitos: ausência de movimento é informação, não erro.</p>
              }
            }
          </div>

          <ng-template koDialogActions>
            <ko-button label="Emitir e baixar CSV" (clicked)="emitir()" />
          </ng-template>
        </div>
      }
    </ko-dialog>
  `,
  styles: [`
    .bar-list{display:flex;flex-direction:column;gap:8px}
    .bar-row{display:grid;grid-template-columns:9.5rem 1fr 4.5rem;align-items:center;gap:8px;font-size:12px}
    .bar-label{color:var(--color-text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .bar-track{height:9px;border-radius:5px;background:var(--color-surface-muted);overflow:hidden}
    .bar-fill{display:block;height:100%;background:var(--color-brand-primary);border-radius:5px}
    .bar-fill--warn,.bar-fill--money,.bar-fill--info{background:var(--color-brand-primary)}
    .bar-value{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}
    .preview-wrap{max-height:16rem;overflow:auto;border:1px solid var(--color-border-subtle);border-radius:8px;padding:var(--space-2)}
    .governance-section{margin-bottom:var(--space-4)}
    .prestacao-hint{padding:0 var(--space-4) var(--space-3);margin:0;font-size:12px}
    .devolucao{color:var(--color-status-danger);font-weight:700}
    .coverage-detail{border-top:1px solid var(--color-border-subtle);padding:var(--space-3) var(--space-4)}
    .coverage-detail h3{margin:0 0 var(--space-2);font-size:13px}
    .coverage-detail p{margin:0 0 var(--space-2);font-size:12px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RelatoriosPage {
  readonly inputValue = inputValue;
  readonly base = inject(GestaoBaseRepository);
  readonly agenda = inject(AgendaRepository);
  readonly avisos = inject(AvisosRepository);
  readonly escalas = inject(EscalasRepository);
  readonly grupos = inject(GruposRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly tesouraria = inject(TesourariaRepository);
  readonly relatoriosCirculacao = inject(RelatoriosRepository);
  readonly context = inject(AppContextService);
  private readonly feedback = inject(FeedbackService);

  readonly emissaoAberta = signal(false);
  readonly relatorioSelecionado = signal<RelatorioDef | null>(null);
  readonly paramUnidade = signal('');
  readonly paramMes = signal(MOCK_TODAY.slice(5, 7));
  readonly paramCompetencia = signal(MOCK_TODAY.slice(0, 7));
  readonly devolucaoRelatorio = signal<ReportSubmission | null>(null);
  readonly devolucaoRelatorioMotivo = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] });
  readonly detalheUnidade = signal<string | null>(null);

  readonly meses = [
    { value: '01', label: 'Janeiro' }, { value: '02', label: 'Fevereiro' }, { value: '03', label: 'Março' },
    { value: '04', label: 'Abril' }, { value: '05', label: 'Maio' }, { value: '06', label: 'Junho' },
    { value: '07', label: 'Julho' }, { value: '08', label: 'Agosto' }, { value: '09', label: 'Setembro' },
    { value: '10', label: 'Outubro' }, { value: '11', label: 'Novembro' }, { value: '12', label: 'Dezembro' }
  ];

  readonly catalogoVisivel = computed(() => CATALOGO.filter(rel => this.context.can(rel.dominio)));

  readonly unidadesElegivelis = computed(() => this.context.allowedUnits().filter(unit => unit.operacional && unit.tipo === 'igreja'));

  readonly emissoes = computed(() => this.base.auditTrail().filter(evento => evento.acao === 'Emissão de relatório'));

  readonly nivelSuperior = computed(() => this.context.levelId() !== 'igreja');
  readonly rotuloNivel = computed(() => this.context.levelId() === 'sede-ministerio' ? 'Sede do Ministério' : 'Sede Setorial');
  readonly pendentesRecebimento = computed(() => this.relatoriosCirculacao.reportSubmissions().filter(item => ['enviado', 'em-conferencia'].includes(item.status) && this.relatoriosCirculacao.canReviewReport(item)).length);
  readonly circulacaoOrdenada = computed(() => {
    const peso: Record<ReportSubmission['status'], number> = { enviado: 0, 'em-conferencia': 1, devolvido: 2, recebido: 3 };
    return this.relatoriosCirculacao.reportSubmissions().slice().sort((a, b) => peso[a.status] - peso[b.status] || b.enviadoEm.localeCompare(a.enviadoEm));
  });
  readonly detalheCoverage = computed<ReportCoverageItem | null>(() => {
    const id = this.detalheUnidade();
    return id ? this.relatoriosCirculacao.reportCoverage().find(row => row.unidadeId === id) ?? null : null;
  });

  readonly previa = computed<RelatorioLinhas | null>(() => {
    const rel = this.relatorioSelecionado();
    if (!rel) return null;
    return this.gerarLinhas(rel, this.paramUnidade(), this.paramMes(), this.paramCompetencia());
  });

  reportStatusLabel(status: ReportSubmission['status']): string {
    const labels: Record<ReportSubmission['status'], string> = {
      'enviado': 'Enviado',
      'em-conferencia': 'Em conferência',
      'recebido': 'Recebido',
      'devolvido': 'Devolvido'
    };
    return labels[status];
  }

  dominioRotulo(item: ReportSubmission): string {
    return item.dominio === 'secretaria' ? 'Secretaria' : item.dominio === 'tesouraria' ? 'Tesouraria' : 'Governo da igreja';
  }

  destinoRotulo(item: ReportSubmission): string {
    return item.destinoNivel === 'sede-ministerio' ? 'Sede do Ministério' : 'Sede Setorial';
  }

  percentualCobertura(row: ReportCoverageItem): number {
    return Math.round(row.cobertura * 100);
  }

  pecasDaUnidade(unidadeId: string): ReportSubmission[] {
    return this.relatoriosCirculacao.reportSubmissions().filter(item => item.unidadeId === unidadeId);
  }

  alternarDetalhe(unidadeId: string): void {
    this.detalheUnidade.set(this.detalheUnidade() === unidadeId ? null : unidadeId);
  }

  abrirDevolucaoRelatorio(item: ReportSubmission): void {
    this.devolucaoRelatorioMotivo.reset('');
    this.devolucaoRelatorio.set(item);
  }

  confirmarDevolucaoRelatorio(): void {
    const item = this.devolucaoRelatorio();
    if (!item || this.devolucaoRelatorioMotivo.invalid) {
      this.devolucaoRelatorioMotivo.markAsTouched();
      return;
    }
    this.relatoriosCirculacao.returnReport(item.id, this.devolucaoRelatorioMotivo.value.trim());
    this.devolucaoRelatorio.set(null);
  }

  abrirEmissao(rel: RelatorioDef): void {
    this.relatorioSelecionado.set(rel);
    const atual = this.context.unitId();
    const elegiveis = this.unidadesElegivelis();
    this.paramUnidade.set(elegiveis.some(unit => unit.id === atual) ? atual : elegiveis[0]?.id ?? '');
    this.emissaoAberta.set(true);
  }

  private gerarLinhas(rel: RelatorioDef, unidadeId: string, mes: string, competencia: string): RelatorioLinhas {
    switch (rel.id) {
      case 'rol-membros': {
        const linhas = this.pessoas.people()
          .filter(p => p.unidadeId === unidadeId && p.situacao === 'ativo')
          .sort((a, b) => a.nome.localeCompare(b.nome))
          .map(p => [p.id, p.nome, p.vinculo, p.dataAdmissao ? this.dataBr(p.dataAdmissao) : '—']);
        return { cabecalho: ['ID', 'Nome', 'Vínculo', 'Admissão'], linhas };
      }
      case 'cadastros-incompletos': {
        const linhas = this.pessoas.people()
          .filter(p => p.unidadeId === unidadeId && p.situacao !== 'excluido')
          .map(p => ({ pessoa: p, pendencias: this.pendenciasDe(p) }))
          .filter(item => item.pendencias.length > 0)
          .sort((a, b) => b.pendencias.length - a.pendencias.length)
          .map(item => [item.pessoa.id, item.pessoa.nome, item.pendencias.map(p => `sem ${p}`).join(', ')]);
        return { cabecalho: ['ID', 'Nome', 'Pendências'], linhas };
      }
      case 'aniversariantes': {
        const linhas = this.pessoas.people()
          .filter(p => p.unidadeId === unidadeId && p.nascimento && p.nascimento.slice(5, 7) === mes && p.situacao !== 'falecido' && p.situacao !== 'excluido')
          .sort((a, b) => a.nascimento!.slice(5).localeCompare(b.nascimento!.slice(5)))
          .map(p => [`${p.nascimento!.slice(8, 10)}/${p.nascimento!.slice(5, 7)}`, p.nome, this.menor(p) ? 'menor de idade' : '']);
        return { cabecalho: ['Dia/mês', 'Nome', 'Observação'], linhas };
      }
      case 'livro-caixa': {
        const lancamentos = this.tesouraria.transactions()
          .filter(tx => tx.unidadeId === unidadeId && tx.data.startsWith(competencia))
          .sort((a, b) => a.data.localeCompare(b.data) || a.id.localeCompare(b.id));
        let saldo = 0;
        const linhas = lancamentos.map(tx => {
          if (tx.status !== 'estornado') saldo += tx.tipo === 'entrada' ? tx.valorCentavos : -tx.valorCentavos;
          return [this.dataBr(tx.data), tx.id, tx.descricao, tx.categoria, tx.tipo === 'entrada' ? formatarBrlCentavos(tx.valorCentavos) : '', tx.tipo === 'saida' ? formatarBrlCentavos(tx.valorCentavos) : '', formatarBrlCentavos(saldo), tx.status];
        });
        return { cabecalho: ['Data', 'ID', 'Descrição', 'Categoria', 'Entrada', 'Saída', 'Saldo', 'Situação'], linhas };
      }
      case 'pendencias-conciliacao': {
        const linhas = this.tesouraria.transactions()
          .filter(tx => tx.unidadeId === unidadeId && tx.data.startsWith(competencia) && tx.status === 'pendente')
          .sort((a, b) => a.data.localeCompare(b.data))
          .map(tx => [this.dataBr(tx.data), tx.id, tx.descricao, tx.categoria, formatarBrlCentavos(tx.valorCentavos)]);
        return { cabecalho: ['Data', 'ID', 'Descrição', 'Categoria', 'Valor'], linhas };
      }
    }
  }

  private pendenciasDe(pessoa: { nascimento?: string; foto?: string; telefone?: string; email?: string }): string[] {
    const pendencias: string[] = [];
    if (!pessoa.nascimento) pendencias.push('nascimento');
    if (!pessoa.foto) pendencias.push('foto');
    if (!pessoa.telefone && !pessoa.email) pendencias.push('contato');
    return pendencias;
  }

  private menor(pessoa: { nascimento?: string }): boolean {
    if (!pessoa.nascimento) return false;
    let idade = Number(MOCK_TODAY.slice(0, 4)) - Number(pessoa.nascimento.slice(0, 4));
    if (MOCK_TODAY.slice(5) < pessoa.nascimento.slice(5)) idade -= 1;
    return idade < 18;
  }

  private dataBr(iso: string): string {
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
  }

  emitir(): void {
    const rel = this.relatorioSelecionado();
    const linhas = this.previa();
    if (!rel || !linhas) return;
    const unidade = this.base.unitName(this.paramUnidade());
    const parametros = [unidade, rel.parametro === 'mes' ? `mês ${this.paramMes()}` : '', rel.parametro === 'competencia' ? `competência ${this.paramCompetencia()}` : ''].filter(Boolean).join(' · ');
    const numero = `REL-${MOCK_TODAY.slice(0, 4)}/${String(this.emissoes().length + 1).padStart(4, '0')}`;
    const csv = [linhas.cabecalho.join(';'), ...linhas.linhas.map(linha => linha.join(';'))].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${numero.replace('/', '-')}-${rel.id}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    this.base.registrarAuditoria('Emissão de relatório', `${numero} · ${rel.nome} · ${parametros} · ${linhas.linhas.length === 1 ? '1 linha' : linhas.linhas.length + ' linhas'}`);
    this.feedback.success(`Relatório ${numero} emitido e registrado na trilha.`);
    this.emissaoAberta.set(false);
  }

  private toBars(entries: [string, number][], hints?: Map<string, string>): BarRow[] {
    const max = Math.max(1, ...entries.map(([, v]) => v));
    return entries
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value, pct: Math.round((value / max) * 100), hint: hints?.get(label) }));
  }

  readonly pessoasPorUnidade = computed(() => {
    const counts = new Map<string, number>();
    for (const person of this.pessoas.people()) {
      counts.set(this.base.unitName(person.unidadeId), (counts.get(this.base.unitName(person.unidadeId)) ?? 0) + 1);
    }
    return this.toBars([...counts.entries()]);
  });

  readonly solicitacoesPorStatus = computed(() => {
    const counts = new Map<string, number>();
    for (const request of this.solicitacoes.requests()) {
      counts.set(request.status, (counts.get(request.status) ?? 0) + 1);
    }
    return this.toBars([...counts.entries()]);
  });

  readonly tesourariaPorCategoria = computed(() => {
    const sums = new Map<string, number>();
    for (const tx of this.tesouraria.transactions().filter(item => item.status !== 'estornado' && !item.movimentoInterno)) {
      const signed = tx.tipo === 'saida' ? -tx.valorCentavos : tx.valorCentavos;
      sums.set(tx.categoria, (sums.get(tx.categoria) ?? 0) + signed);
    }
    const entries = [...sums.entries()].map(([label, value]) => [label, Math.abs(value)] as [string, number]);
    const hints = new Map([...sums.entries()].map(([label, value]) => [label, formatarBrlCentavos(value)]));
    return this.toBars(entries, hints);
  });

  readonly coberturaUnidades = computed(() => {
    const ids = new Set<string>();
    const marcar = (unidadeId: string) => {
      const unit = UNITS.find(item => item.id === unidadeId);
      if (unit?.operacional && unit.tipo === 'igreja') ids.add(unidadeId);
    };
    for (const person of this.pessoas.people()) marcar(person.unidadeId);
    for (const event of this.agenda.events()) marcar(event.unidadeId);
    for (const tx of this.tesouraria.transactions()) marcar(tx.unidadeId);
    return ids.size;
  });

  readonly unidadesOperacionaisNoRecorte = computed(() =>
    UNITS.filter(unit => unit.operacional && unit.tipo === 'igreja' && this.context.isUnitInCurrentScope(unit.id)).length
  );

  readonly operacao = computed(() => {
    const scales = this.escalas.scalesInScope();
    const confirmadas = scales.filter(s => s.status === 'confirmada').length;
    const total = Math.max(1, scales.length);
    const notices = this.avisos.notices();
    const cienciaMedia = notices.length === 0 ? 0 : Math.round(notices.reduce((s, n) => s + n.ciencia, 0) / notices.length);
    const rows: BarRow[] = [
      { label: 'Escalas confirmadas', value: confirmadas, pct: Math.round((confirmadas / total) * 100), hint: `${confirmadas}/${scales.length}` },
      { label: 'Ciência média de avisos', value: cienciaMedia, pct: cienciaMedia, hint: `${cienciaMedia}%` },
      { label: 'Eventos', value: this.agenda.events().length },
      { label: 'Grupos ativos', value: this.grupos.groupsInScope().length }
    ];
    return rows;
  });
}
