import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { AvisosRepository } from '../../core/data/avisos.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { UNITS } from '../../core/models';
import { formatarBrlCentavos } from '../../shared/pipes/brl-centavos.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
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
  { id: 'cadastros-incompletos', nome: 'Cadastros incompletos', dominio: 'pessoas', descricao: 'Pendências de completude: nascimento, foto e contato.', parametro: 'nenhum' },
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
  imports: [DatePipe, ReactiveFormsModule, Dialog, KoPageHeaderComponent, KoButtonComponent],
  template: `
    <ko-page-header title="Relatórios" description="Emissão formal por competência e indicadores operacionais — a emissão do próprio escopo não depende de permissão superior." />

    <section class="panel table-scroll">
      <header class="panel__header"><h2>Emissão de relatórios</h2><span class="mono">catálogo por competência · cada emissão fica registrada na trilha</span></header>
      <table class="dense-table">
        <thead><tr><th>Relatório</th><th>Domínio</th><th>Conteúdo</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (rel of catalogoVisivel(); track rel.id) {
            <tr>
              <td><strong>{{ rel.nome }}</strong></td>
              <td>{{ rel.dominio === 'pessoas' ? 'Secretaria' : 'Tesouraria' }}</td>
              <td><small class="muted">{{ rel.descricao }}</small></td>
              <td class="row-actions"><ko-button label="Emitir…" size="small" appearance="text" (clicked)="abrirEmissao(rel)" /></td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="muted">Nenhum relatório disponível para este perfil — a competência é por domínio, não apenas por nível.</td></tr>
          }
        </tbody>
      </table>
    </section>

    @if (emissoes().length > 0) {
      <section class="panel table-scroll">
        <header class="panel__header"><h2>Emissões registradas</h2><span class="mono">{{ emissoes().length }} nesta sessão</span></header>
        <table class="dense-table">
          <thead><tr><th>Registro</th><th>Detalhe</th><th>Emitido por</th><th>Data</th></tr></thead>
          <tbody>
            @for (emissao of emissoes(); track emissao.id) {
              <tr>
                <td class="mono">{{ emissao.id }}</td>
                <td><small>{{ emissao.detalhe }}</small></td>
                <td>{{ emissao.ator }}</td>
                <td class="mono">{{ emissao.data | date:'dd/MM/yyyy' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </section>
    }

    <div class="grid-2">
      @if (context.can('pessoas')) { <section class="panel">
        <header class="panel__header"><h2>Pessoas por unidade</h2><span class="mono">ativos × afastados</span></header>
        <div class="panel__body bar-list">
          @for (row of pessoasPorUnidade(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.value }}</span></div>
          } @empty { <p class="muted">Sem pessoas.</p> }
        </div>
      </section> }

      @if (context.can('solicitacoes')) { <section class="panel">
        <header class="panel__header"><h2>Solicitações por status</h2><span class="mono">fila da secretaria</span></header>
        <div class="panel__body bar-list">
          @for (row of solicitacoesPorStatus(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill bar-fill--warn" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.value }}</span></div>
          } @empty { <p class="muted">Sem solicitações.</p> }
        </div>
      </section> }

      @if (context.can('tesouraria')) { <section class="panel">
        <header class="panel__header"><h2>Tesouraria por categoria</h2><span class="mono">sem repasses internos</span></header>
        <div class="panel__body bar-list">
          @for (row of tesourariaPorCategoria(); track row.label) {
            <div class="bar-row"><span class="bar-label">{{ row.label }}</span><div class="bar-track"><span class="bar-fill bar-fill--money" [style.width.%]="row.pct"></span></div><span class="bar-value">{{ row.hint }}</span></div>
          } @empty { <p class="muted">Sem lançamentos.</p> }
        </div>
      </section> }

      @if (context.can('escalas') || context.can('avisos')) { <section class="panel">
        <header class="panel__header"><h2>Escalas e comunicação</h2><span class="mono">operação</span></header>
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

    <p-dialog [header]="'Emitir — ' + (relatorioSelecionado()?.nome ?? '')" [visible]="emissaoAberta()" (visibleChange)="!$event && emissaoAberta.set(false)" [modal]="true" [style]="{width: '44rem'}">
      @if (relatorioSelecionado(); as rel) {
        <div class="form-grid">
          <div class="field">
            <label for="rel-unidade">Unidade</label>
            <select id="rel-unidade" [value]="paramUnidade()" (change)="paramUnidade.set(inputValue($event))">
              @for (unit of unidadesElegivelis(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
            </select>
          </div>
          @if (rel.parametro === 'mes') {
            <div class="field">
              <label for="rel-mes">Mês</label>
              <select id="rel-mes" [value]="paramMes()" (change)="paramMes.set(inputValue($event))">
                @for (mes of meses; track mes.value) { <option [value]="mes.value">{{ mes.label }}</option> }
              </select>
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
                      <tr>@for (celula of linha; track $index) { <td>{{ celula }}</td> }</tr>
                    }
                  </tbody>
                </table>
                @if (linhas.linhas.length > 8) { <p class="muted"><small>Exibindo 8 de {{ linhas.linhas.length }} linhas — o arquivo emitido contém todas.</small></p> }
              } @else {
                <p class="muted">Sem movimento nos parâmetros escolhidos — a emissão registra zeros explícitos: ausência de movimento é informação, não erro.</p>
              }
            }
          </div>

          <div class="form-wide header-actions">
            <ko-button label="Emitir e baixar CSV" (clicked)="emitir()" />
          </div>
        </div>
      }
    </p-dialog>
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
  readonly context = inject(AppContextService);
  private readonly feedback = inject(FeedbackService);

  readonly emissaoAberta = signal(false);
  readonly relatorioSelecionado = signal<RelatorioDef | null>(null);
  readonly paramUnidade = signal('');
  readonly paramMes = signal(MOCK_TODAY.slice(5, 7));
  readonly paramCompetencia = signal(MOCK_TODAY.slice(0, 7));

  readonly meses = [
    { value: '01', label: 'Janeiro' }, { value: '02', label: 'Fevereiro' }, { value: '03', label: 'Março' },
    { value: '04', label: 'Abril' }, { value: '05', label: 'Maio' }, { value: '06', label: 'Junho' },
    { value: '07', label: 'Julho' }, { value: '08', label: 'Agosto' }, { value: '09', label: 'Setembro' },
    { value: '10', label: 'Outubro' }, { value: '11', label: 'Novembro' }, { value: '12', label: 'Dezembro' }
  ];

  readonly catalogoVisivel = computed(() => CATALOGO.filter(rel => this.context.can(rel.dominio)));

  readonly unidadesElegivelis = computed(() => this.context.allowedUnits().filter(unit => unit.operacional && unit.tipo === 'igreja'));

  readonly emissoes = computed(() => this.base.auditTrail().filter(evento => evento.acao === 'Emissão de relatório'));

  readonly previa = computed<RelatorioLinhas | null>(() => {
    const rel = this.relatorioSelecionado();
    if (!rel) return null;
    return this.gerarLinhas(rel, this.paramUnidade(), this.paramMes(), this.paramCompetencia());
  });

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
    this.base.registrarAuditoria('Emissão de relatório', `${numero} · ${rel.nome} · ${parametros} · ${linhas.linhas.length} linha(s)`);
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
    for (const person of this.pessoas.people()) ids.add(person.unidadeId);
    for (const event of this.agenda.events()) ids.add(event.unidadeId);
    for (const tx of this.tesouraria.transactions()) ids.add(tx.unidadeId);
    return ids.size;
  });

  readonly unidadesOperacionaisNoRecorte = computed(() =>
    UNITS.filter(unit => unit.operacional && unit.tipo === 'igreja' && this.context.isUnitInCurrentScope(unit.id)).length
  );

  readonly operacao = computed(() => {
    const scales = this.escalas.scales();
    const confirmadas = scales.filter(s => s.status === 'confirmada').length;
    const total = Math.max(1, scales.length);
    const notices = this.avisos.notices();
    const cienciaMedia = notices.length === 0 ? 0 : Math.round(notices.reduce((s, n) => s + n.ciencia, 0) / notices.length);
    const rows: BarRow[] = [
      { label: 'Escalas confirmadas', value: confirmadas, pct: Math.round((confirmadas / total) * 100), hint: `${confirmadas}/${scales.length}` },
      { label: 'Ciência média de avisos', value: cienciaMedia, pct: cienciaMedia, hint: `${cienciaMedia}%` },
      { label: 'Eventos', value: this.agenda.events().length },
      { label: 'Grupos ativos', value: this.grupos.groups().length }
    ];
    return rows;
  });
}
