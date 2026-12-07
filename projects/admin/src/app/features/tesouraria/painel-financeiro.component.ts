import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, PercentPipe } from '@angular/common';
import { Select } from 'primeng/select';
import { MOCK_TODAY } from '../../core/clock';
import { TesourariaRepository } from '../../core/data/tesouraria.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { UNITS, PrestacaoStatus } from '../../core/models';
import { isFinancialUnit } from '../../core/estrutura/unit-hierarchy';
import { BrlCentavosPipe, formatarBrlCentavos } from '../../shared/pipes/brl-centavos.pipe';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import {
  calcularTotaisPainel,
  categoriasPainel,
  competenciaDeslocada,
  competenciaLabelLonga,
  conciliacaoPainel,
  dentroDoPeriodo,
  opcoesPeriodoPainel,
  resolverPeriodo,
  serieMensalPainel,
  PainelPeriodoId
} from './painel-financeiro';

interface BarraMes {
  competencia: string;
  rotulo: string;
  xCentro: number;
  xEntrada: number;
  xSaida: number;
  yEntrada: number;
  ySaida: number;
  alturaEntrada: number;
  alturaSaida: number;
  largura: number;
  entradas: number;
  saidas: number;
}

interface LinhaGrade {
  y: number;
  label: string;
}

const CHART = { width: 640, height: 220, left: 58, right: 12, top: 16, bottom: 32 };

@Component({
  selector: 'app-painel-financeiro',
  imports: [RouterLink, FormsModule, Select, DatePipe, PercentPipe, BrlCentavosPipe, KoStatusIndicatorComponent],
  template: `
    <div class="painel-contexto" aria-label="Contexto da análise financeira">
      <div class="painel-contexto__periodo">
        <span>Período de análise</span>
        <p-select [options]="periodoOpcoes" optionLabel="label" optionValue="value" [ngModel]="periodoId()" (ngModelChange)="periodoId.set($event)" size="small" appendTo="body" ariaLabel="Selecionar período de análise" />
      </div>
      <div class="painel-contexto__leitura">
        <strong>{{ periodo().label }}</strong>
        <span>{{ periodo().detalhe }}</span>
      </div>
      <div class="painel-contexto__escopo">
        <span>{{ escopoLocal() ? 'Caixa da igreja local' : 'Visão consolidada do recorte' }}</span>
        <small>{{ escopoLocal() ? 'repasses internos fazem parte da disponibilidade local' : 'movimentações internas não entram na consolidação' }}</small>
      </div>
    </div>

    @if (tesouraria.transactions().length === 0) {
      <section class="panel painel-vazio">
        <h2>Sem movimentações financeiras no recorte</h2>
        <p>O painel permanece zerado porque não há lançamentos disponíveis para o escopo e as permissões atuais. Quando houver movimentação, a formação do saldo e a análise do período aparecerão aqui.</p>
      </section>
    } @else {
      <section class="financeiro-hero" aria-labelledby="saldo-painel-heading">
        <div class="financeiro-hero__saldo">
          <div class="financeiro-hero__identificacao">
            <span class="financeiro-kicker" id="saldo-painel-heading">{{ escopoLocal() ? 'Saldo em caixa' : 'Saldo consolidado' }}</span>
            <strong>@if (totais().saldoFinal < 0) {<span class="valor-sinal">−</span>}<span class="valor-moeda">R$</span>{{ numeroSemMoeda(totais().saldoFinal) }}</strong>
            <small>{{ saldoContexto() }}</small>
          </div>

          <dl class="saldo-composicao" aria-label="Formação do saldo no período">
            <div><dt>Saldo inicial</dt><dd>{{ valorAssinado(totais().saldoInicial) }}</dd></div>
            <div><dt>Entradas operacionais</dt><dd>{{ valorAssinado(totais().entradas, true) }}</dd></div>
            <div><dt>Saídas operacionais</dt><dd>{{ valorAssinado(-totais().saidas, true) }}</dd></div>
            @if (escopoLocal()) {
              <div><dt>Repasses líquidos</dt><dd>{{ valorAssinado(totais().repassesLiquidos, true) }}</dd></div>
            }
            <div class="saldo-composicao__resultado"><dt>{{ escopoLocal() ? 'Resultado no caixa' : 'Resultado do período' }}</dt><dd>{{ valorAssinado(totais().resultadoCaixa, true) }}</dd></div>
          </dl>
        </div>

        <div class="financeiro-hero__periodo" aria-label="Movimentação financeira do período">
          <a class="indicador-periodo" [routerLink]="['/gestao/tesouraria/lancamentos']" [queryParams]="paramsLancamentos({ tipo: 'entrada', movimento: 'operacionais' })">
            <span>Entradas do período</span>
            <strong>{{ totais().entradas | brlCentavos }}</strong>
            <small>receitas operacionais, sem repasses internos</small>
          </a>
          <a class="indicador-periodo" [routerLink]="['/gestao/tesouraria/lancamentos']" [queryParams]="paramsLancamentos({ tipo: 'saida', movimento: 'operacionais' })">
            <span>Saídas do período</span>
            <strong>{{ totais().saidas | brlCentavos }}</strong>
            <small>despesas operacionais, sem repasses internos</small>
          </a>
          <div class="indicador-periodo indicador-periodo--resultado" [class.indicador-periodo--negativo]="totais().resultadoOperacional < 0">
            <span>Resultado operacional</span>
            <strong>{{ valorAssinado(totais().resultadoOperacional, true) }}</strong>
            <small>entradas menos saídas no intervalo</small>
          </div>
        </div>
      </section>

      <div class="painel-grid painel-grid--meio">
        <section class="panel painel-evolucao">
          <header class="panel__header painel-section-header">
            <div>
              <h2>Entradas e saídas por mês</h2>
              <p>comparação mensal dentro do período analisado</p>
            </div>
            <div class="legenda" aria-label="Legenda do gráfico">
              <span><i class="legenda__marca legenda__marca--entrada"></i>Entradas</span>
              <span><i class="legenda__marca legenda__marca--saida"></i>Saídas</span>
            </div>
          </header>
          <div class="panel__body">
            @if (barras().length > 0) {
              <svg class="grafico-mensal" [attr.viewBox]="'0 0 ' + chart.width + ' ' + chart.height" role="img" [attr.aria-label]="descricaoGrafico()">
                @for (linha of grade(); track linha.y) {
                  <line class="grafico-mensal__grade" [attr.x1]="chart.left" [attr.x2]="chart.width - chart.right" [attr.y1]="linha.y" [attr.y2]="linha.y" />
                  <text class="grafico-mensal__rotulo-eixo" [attr.x]="chart.left - 8" [attr.y]="linha.y + 3" text-anchor="end">{{ linha.label }}</text>
                }
                <line class="grafico-mensal__base" [attr.x1]="chart.left" [attr.x2]="chart.width - chart.right" [attr.y1]="baseGrafico" [attr.y2]="baseGrafico" />
                @for (barra of barras(); track barra.competencia) {
                  <rect class="grafico-mensal__barra grafico-mensal__barra--entrada" [attr.x]="barra.xEntrada" [attr.y]="barra.yEntrada" [attr.width]="barra.largura" [attr.height]="barra.alturaEntrada" rx="3">
                    <title>{{ barra.rotulo }} · Entradas {{ formatar(barra.entradas) }}</title>
                  </rect>
                  <rect class="grafico-mensal__barra grafico-mensal__barra--saida" [attr.x]="barra.xSaida" [attr.y]="barra.ySaida" [attr.width]="barra.largura" [attr.height]="barra.alturaSaida" rx="3">
                    <title>{{ barra.rotulo }} · Saídas {{ formatar(barra.saidas) }}</title>
                  </rect>
                  <text class="grafico-mensal__rotulo-mes" [attr.x]="barra.xCentro" [attr.y]="chart.height - 10" text-anchor="middle">{{ barra.rotulo }}</text>
                }
              </svg>
              <div class="grafico-mensal-mobile" aria-label="Entradas e saídas por mês">
                @for (mes of serieMensal(); track mes.competencia) {
                  <div class="mes-mobile">
                    <div class="mes-mobile__topo"><strong>{{ mes.rotulo }}</strong><span>{{ mes.movimentos }} {{ mes.movimentos === 1 ? 'lançamento' : 'lançamentos' }}</span></div>
                    <div class="mes-mobile__linha">
                      <span>Entradas</span>
                      <i><b class="mes-mobile__barra mes-mobile__barra--entrada" [style.width.%]="larguraValorMensal(mes.entradas)"></b></i>
                      <em>{{ mes.entradas | brlCentavos }}</em>
                    </div>
                    <div class="mes-mobile__linha">
                      <span>Saídas</span>
                      <i><b class="mes-mobile__barra mes-mobile__barra--saida" [style.width.%]="larguraValorMensal(mes.saidas)"></b></i>
                      <em>{{ mes.saidas | brlCentavos }}</em>
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="estado-analitico">
                <strong>Sem movimentação no período</strong>
                <span>Não há entradas ou saídas operacionais para comparar neste intervalo.</span>
              </div>
            }
          </div>
        </section>

        <section class="panel painel-conciliacao">
          <header class="panel__header painel-section-header">
            <div>
              <h2>Conciliação</h2>
              <p>lançamentos elegíveis no período</p>
            </div>
          </header>
          <div class="panel__body painel-conciliacao__body">
            @if (conciliacao().total > 0) {
              <div class="conciliacao-resumo">
                <strong>{{ conciliacao().percentual! | percent:'1.0-0' }}</strong>
                <span>{{ conciliacao().conciliados }} de {{ conciliacao().total }} lançamentos conciliados</span>
              </div>
              <div class="progresso-conciliacao" role="progressbar" [attr.aria-valuenow]="conciliacao().percentual! * 100" aria-valuemin="0" aria-valuemax="100" aria-label="Percentual de lançamentos conciliados">
                <span [style.width.%]="conciliacao().percentual! * 100"></span>
              </div>
              <dl class="conciliacao-detalhes">
                <div><dt>Pendentes</dt><dd>{{ conciliacao().pendentes }}</dd></div>
                <div><dt>Valor pendente</dt><dd>{{ conciliacao().valorPendente | brlCentavos }}</dd></div>
              </dl>
              @if (conciliacao().pendentes > 0) {
                <a class="acao-contextual" [routerLink]="['/gestao/tesouraria/lancamentos']" [queryParams]="paramsLancamentos({ status: 'pendente' })">Revisar lançamentos pendentes</a>
              } @else {
                <span class="acao-contextual acao-contextual--inerte">Conciliação completa neste período</span>
              }
            } @else {
              <div class="estado-analitico">
                <strong>Nenhum lançamento elegível</strong>
                <span>Não há movimentações válidas para conciliar no período selecionado.</span>
              </div>
            }
          </div>
        </section>
      </div>

      <section class="panel composicao composicao--combinada">
        <header class="panel__header painel-section-header">
          <div>
            <h2>Composição das movimentações</h2>
            <p>origem das receitas e destino das despesas operacionais</p>
          </div>
          <div class="composicao-totais" aria-label="Totais operacionais do período">
            <span>Entradas <strong>{{ totais().entradas | brlCentavos }}</strong></span>
            <span>Saídas <strong>{{ totais().saidas | brlCentavos }}</strong></span>
          </div>
        </header>
        <div class="panel__body composicao__colunas">
          <div class="composicao-grupo">
            <h3>Entradas</h3>
            @for (item of entradasPorCategoria(); track item.categoria) {
              <a class="composicao-linha" [routerLink]="['/gestao/tesouraria/lancamentos']" [queryParams]="paramsLancamentos({ tipo: 'entrada', categoria: item.categoria, movimento: 'operacionais' })">
                <span class="composicao-linha__topo"><strong>{{ item.categoria }}</strong><em>{{ item.total | brlCentavos }}</em></span>
                <span class="composicao-linha__barra"><span class="composicao-linha__preenchimento composicao-linha__preenchimento--entrada" [style.width.%]="larguraParticipacao(item.participacao)"></span></span>
                <span class="composicao-linha__meta">{{ item.quantidade }} {{ item.quantidade === 1 ? 'lançamento' : 'lançamentos' }} · {{ item.participacao | percent:'1.0-0' }}</span>
              </a>
            } @empty {
              <div class="estado-analitico estado-analitico--compacto"><strong>Sem entradas operacionais</strong><span>Nenhuma receita própria foi registrada no período.</span></div>
            }
          </div>
          <div class="composicao-grupo">
            <h3>Saídas</h3>
            @for (item of saidasPorCategoria(); track item.categoria) {
              <a class="composicao-linha" [routerLink]="['/gestao/tesouraria/lancamentos']" [queryParams]="paramsLancamentos({ tipo: 'saida', categoria: item.categoria, movimento: 'operacionais' })">
                <span class="composicao-linha__topo"><strong>{{ item.categoria }}</strong><em>{{ item.total | brlCentavos }}</em></span>
                <span class="composicao-linha__barra"><span class="composicao-linha__preenchimento composicao-linha__preenchimento--saida" [style.width.%]="larguraParticipacao(item.participacao)"></span></span>
                <span class="composicao-linha__meta">{{ item.quantidade }} {{ item.quantidade === 1 ? 'lançamento' : 'lançamentos' }} · {{ item.participacao | percent:'1.0-0' }}</span>
              </a>
            } @empty {
              <div class="estado-analitico estado-analitico--compacto"><strong>Sem saídas operacionais</strong><span>Nenhuma despesa foi registrada no período.</span></div>
            }
          </div>
        </div>
      </section>

      <div class="painel-grid painel-grid--final">
        <section class="panel painel-repasses">
          <header class="panel__header painel-section-header">
            <div>
              <h2>Repasses internos</h2>
              <p>movimentação entre unidades, sem efeito de receita nova</p>
            </div>
            <a class="acao-contextual" [routerLink]="['/gestao/tesouraria/lancamentos']" [queryParams]="paramsLancamentos({ movimento: 'interno' })">Ver movimentações</a>
          </header>
          <div class="panel__body">
            <dl class="repasses-totais">
              <div><dt>Recebidos</dt><dd>{{ totais().repassesRecebidos | brlCentavos }}</dd></div>
              <div><dt>Enviados</dt><dd>{{ totais().repassesEnviados | brlCentavos }}</dd></div>
              <div><dt>Saldo de repasses</dt><dd>{{ valorAssinado(totais().repassesLiquidos, true) }}</dd></div>
            </dl>
            @if (repassesPeriodo().length > 0) {
              <ul class="repasses-lista">
                @for (repasse of repassesPeriodo(); track repasse.id) {
                  <li>
                    <span><strong>{{ repasse.descricao }}</strong><small>{{ repasse.data | date:'dd/MM/yyyy' }} · {{ repasse.status === 'pendente' ? 'pendente de confirmação' : 'conciliado' }}</small></span>
                    <em [class.repasses-lista__negativo]="repasse.tipo === 'saida'">{{ repasse.tipo === 'saida' ? '−' : '+' }}{{ repasse.valorCentavos | brlCentavos }}</em>
                  </li>
                }
              </ul>
            } @else {
              <p class="painel-nota">Nenhum repasse interno no período analisado.</p>
            }
          </div>
        </section>

        <section class="panel painel-fechamento">
          <header class="panel__header painel-section-header">
            <div>
              <h2>Fechamento e pendências</h2>
              <p>situação do fechamento e pendências que afetam o período</p>
            </div>
          </header>
          <div class="panel__body painel-fechamento__body">
            <div class="fechamento-status">
              <span>Prestação de {{ competenciaLabelLonga(competenciaFechamento()) }}</span>
              @if (prestacaoReferencia(); as pc) {
                <ko-status-indicator [label]="prestacaoStatusLabel(pc.status)" [status]="pc.status" />
              } @else {
                <ko-status-indicator label="Não iniciada" tone="inactive" />
              }
            </div>

            <div class="pendencias-analise">
              @if (conciliacao().pendentes > 0) {
                <a class="pendencia-analise" [routerLink]="['/gestao/tesouraria/lancamentos']" [queryParams]="paramsLancamentos({ status: 'pendente' })">
                  <strong>{{ conciliacao().pendentes }} {{ conciliacao().pendentes === 1 ? 'lançamento pendente' : 'lançamentos pendentes' }}</strong>
                  <span>revisar conciliação no período</span>
                </a>
              }
              @if (semComprovantePeriodo() > 0) {
                <a class="pendencia-analise" [routerLink]="['/gestao/tesouraria/lancamentos']" [queryParams]="paramsLancamentos({ comprovante: 'pendente' })">
                  <strong>{{ semComprovantePeriodo() }} {{ semComprovantePeriodo() === 1 ? 'lançamento sem comprovante' : 'lançamentos sem comprovante' }}</strong>
                  <span>anexar documento na edição</span>
                </a>
              }
              @if (prestacoesDevolvidas() > 0) {
                <a class="pendencia-analise" [routerLink]="['/gestao/tesouraria/prestacao-contas']">
                  <strong>{{ prestacoesDevolvidas() === 1 ? '1 prestação devolvida' : prestacoesDevolvidas() + ' prestações devolvidas' }}</strong>
                  <span>ajustar e reenviar o fechamento</span>
                </a>
              }
              @if (conciliacao().pendentes === 0 && semComprovantePeriodo() === 0 && prestacoesDevolvidas() === 0) {
                <div class="estado-analitico estado-analitico--compacto"><strong>Nenhuma pendência no recorte</strong><span>O período não possui bloqueios financeiros visíveis.</span></div>
              }
            </div>
          </div>
        </section>
      </div>
    }
  `,
  styles: [`
    :host{display:block}
    .painel-contexto{display:flex;align-items:center;justify-content:space-between;margin:0 0 14px;padding:10px 12px;gap:16px;background:color-mix(in srgb, var(--color-surface-canvas) 74%, var(--color-surface-muted));border:1px solid var(--hairline);border-radius:var(--radius-card)}
    .painel-contexto__periodo{display:flex;align-items:center;gap:8px;color:var(--color-text-secondary);font-size:12px;font-weight:650;white-space:nowrap}
    .painel-contexto__leitura{display:grid;min-width:0;gap:1px;margin-right:auto}
    .painel-contexto__leitura strong{color:var(--color-text-primary);font-size:13px;font-weight:650;line-height:1.25}
    .painel-contexto__leitura span{color:var(--color-text-secondary);font-size:12px;font-variant-numeric:tabular-nums;line-height:1.3}
    .painel-contexto__escopo{display:grid;min-width:190px;padding-left:14px;border-left:1px solid var(--hairline);gap:1px;text-align:right}
    .painel-contexto__escopo span{color:var(--color-text-primary);font-size:12px;font-weight:650}
    .painel-contexto__escopo small{color:var(--color-text-secondary);font-size:11.5px;line-height:1.3}
    .painel-vazio{padding:28px}
    .painel-vazio h2{margin:0 0 6px;font-size:17px}
    .painel-vazio p{max-width:68ch;margin:0;color:var(--color-text-secondary);font-size:13px;line-height:1.5}
    .financeiro-hero{display:grid;grid-template-columns:minmax(340px,5fr) minmax(420px,7fr);overflow:hidden;margin:0 0 14px;background:var(--color-surface-canvas);border:1px solid var(--hairline);border-radius:var(--radius-card)}
    .financeiro-hero__saldo{background:linear-gradient(145deg,color-mix(in srgb,var(--color-brand-primary) 8%,var(--color-surface-canvas)) 0%,color-mix(in srgb,var(--color-brand-primary) 4%,var(--color-surface-canvas)) 100%);display:grid;align-content:space-between;min-height:214px;padding:22px 22px 18px;border-right:1px solid var(--hairline)}
    .financeiro-hero__identificacao{display:grid;gap:6px}
    .financeiro-kicker{color:var(--color-brand-primary-strong);font-size:12px;font-weight:700;letter-spacing:.015em}
    .financeiro-hero__identificacao strong{color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:clamp(31px,3.15vw,40px);font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:-.038em;line-height:1.02}
    .valor-moeda,.valor-sinal{display:inline-block;margin-right:.2em;font-size:.56em;font-weight:600;letter-spacing:-.01em;line-height:inherit}
    .valor-sinal{margin-right:.04em}
    .financeiro-hero__identificacao small{max-width:34ch;color:var(--color-text-secondary);font-size:12px;line-height:1.4}
    .saldo-composicao{display:grid;margin:20px 0 0;padding:12px 0 0;border-top:1px solid color-mix(in srgb,var(--hairline) 78%,transparent);gap:7px}
    .saldo-composicao div{display:flex;align-items:baseline;justify-content:space-between;gap:16px}
    .saldo-composicao dt{color:var(--color-text-secondary);font-size:12px;font-weight:550}
    .saldo-composicao dd{margin:0;color:var(--color-text-primary);font-size:12.5px;font-variant-numeric:tabular-nums;font-weight:650;letter-spacing:-.005em}
    .saldo-composicao__resultado{padding-top:7px;border-top:1px solid color-mix(in srgb,var(--hairline) 62%,transparent)}
    .saldo-composicao__resultado dt{color:var(--color-text-primary);font-weight:700}
    .saldo-composicao__resultado dd{font-size:13.5px;font-weight:700}
    .financeiro-hero__periodo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:stretch}
    .indicador-periodo{position:relative;display:grid;align-content:center;min-height:214px;padding:22px 20px 20px;gap:7px;color:inherit;text-decoration:none}
    .indicador-periodo + .indicador-periodo{border-left:1px solid var(--hairline)}
    a.indicador-periodo{transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    a.indicador-periodo:hover,a.indicador-periodo:focus-visible{background:color-mix(in srgb,var(--color-brand-primary) 4%,transparent);text-decoration:none}
    a.indicador-periodo:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px}
    .indicador-periodo span{color:var(--color-text-secondary);font-size:12px;font-weight:650;line-height:1.3}
    .indicador-periodo strong{color:var(--color-text-primary);font-family:var(--font-family-display);font-size:clamp(21px,2vw,27px);font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:-.026em;line-height:1.08}
    .indicador-periodo small{max-width:23ch;color:var(--color-text-tertiary);font-size:11.5px;line-height:1.4}
    .indicador-periodo--resultado{background:color-mix(in srgb,var(--color-surface-muted) 34%,transparent)}
    .indicador-periodo--negativo strong{color:var(--color-status-danger)}
    .painel-grid{display:grid;margin-bottom:14px;gap:14px}
    .painel-grid--meio{grid-template-columns:minmax(0,7fr) minmax(292px,4fr)}
    .composicao--combinada{margin-bottom:14px}
    .painel-grid--final{align-items:start;grid-template-columns:minmax(0,7fr) minmax(320px,4fr);margin-bottom:0}
    .painel-grid .panel{margin-bottom:0}
    .painel-section-header{align-items:flex-start;padding-bottom:10px;gap:12px}
    .painel-section-header > div:first-child{display:grid;gap:2px}
    .painel-section-header h2{font-size:14px;letter-spacing:-.01em}
    .painel-section-header p{margin:0;color:var(--color-text-secondary);font-size:11.5px;line-height:1.35}
    .legenda{display:flex;align-items:center;padding-top:2px;gap:12px;color:var(--color-text-secondary);font-size:11.5px;font-weight:600;white-space:nowrap}
    .legenda span{display:inline-flex;align-items:center;gap:5px}
    .legenda__marca{display:inline-block;width:8px;height:8px;border-radius:2px}
    .legenda__marca--entrada{background:var(--color-brand-primary)}
    .legenda__marca--saida{background:color-mix(in srgb,var(--color-text-primary) 48%,var(--color-surface-canvas))}
    .grafico-mensal{display:block;width:100%;height:auto;min-height:190px}
    .grafico-mensal__grade{stroke:color-mix(in srgb,var(--hairline) 58%,transparent);stroke-width:1}
    .grafico-mensal__base{stroke:var(--hairline-strong);stroke-width:1}
    .grafico-mensal__rotulo-eixo,.grafico-mensal__rotulo-mes{fill:var(--color-text-tertiary);font-family:var(--font-family-body);font-size:10.5px;font-variant-numeric:tabular-nums}
    .grafico-mensal__barra--entrada{fill:var(--color-brand-primary)}
    .grafico-mensal__barra--saida{fill:color-mix(in srgb,var(--color-text-primary) 42%,var(--color-surface-canvas))}
    .grafico-mensal__barra{transition:opacity var(--motion-duration-fast) var(--motion-ease-standard)}
    .grafico-mensal__barra:hover{opacity:.78}
    .grafico-mensal-mobile{display:none}
    .estado-analitico{display:grid;place-content:center;min-height:142px;padding:18px;gap:3px;text-align:center}
    .estado-analitico strong{color:var(--color-text-primary);font-size:13px;font-weight:650}
    .estado-analitico span{max-width:38ch;color:var(--color-text-secondary);font-size:12px;line-height:1.45}
    .estado-analitico--compacto{min-height:88px;place-content:start;padding:10px 0;text-align:left}
    .painel-conciliacao__body{display:grid;align-content:start;min-height:238px;gap:14px}
    .conciliacao-resumo{display:grid;gap:2px}
    .conciliacao-resumo strong{color:var(--color-text-primary);font-family:var(--font-family-display);font-size:30px;font-variant-numeric:tabular-nums;font-weight:600;letter-spacing:-.03em;line-height:1}
    .conciliacao-resumo span{color:var(--color-text-secondary);font-size:12px;line-height:1.4}
    .progresso-conciliacao{overflow:hidden;height:7px;background:color-mix(in srgb,var(--color-surface-muted) 74%,var(--color-surface-canvas));border-radius:var(--radius-pill)}
    .progresso-conciliacao span{display:block;height:100%;background:var(--color-brand-primary);border-radius:var(--radius-pill)}
    .conciliacao-detalhes{display:grid;grid-template-columns:1fr 1.35fr;margin:0;padding:9px 0;border-top:1px solid color-mix(in srgb,var(--hairline) 72%,transparent);border-bottom:1px solid color-mix(in srgb,var(--hairline) 72%,transparent);gap:0}
    .conciliacao-detalhes div{display:grid;padding:0 10px;gap:2px}
    .conciliacao-detalhes div:first-child{padding-left:0}
    .conciliacao-detalhes div + div{border-left:1px solid color-mix(in srgb,var(--hairline) 72%,transparent)}
    .conciliacao-detalhes dt{color:var(--color-text-secondary);font-size:11.5px;font-weight:600}
    .conciliacao-detalhes dd{margin:0;color:var(--color-text-primary);font-size:14px;font-variant-numeric:tabular-nums;font-weight:650}
    .acao-contextual{display:inline-flex;width:fit-content;align-items:center;min-height:28px;color:var(--color-brand-primary-strong);border-radius:var(--radius-button);font-size:12.5px;font-weight:650;text-decoration:none}
    .acao-contextual:hover,.acao-contextual:focus-visible{text-decoration:underline;text-underline-offset:3px}
    .acao-contextual--inerte{color:var(--color-text-secondary);cursor:default}
    .acao-contextual--inerte:hover{text-decoration:none}
    .composicao-totais{display:flex;align-items:center;gap:14px;color:var(--color-text-secondary);font-size:11.5px;font-weight:600;white-space:nowrap}
    .composicao-totais strong{margin-left:4px;color:var(--color-text-primary);font-variant-numeric:tabular-nums;font-weight:700}
    .composicao__colunas{grid-template-columns:repeat(2,minmax(0,1fr));padding:0;gap:0}
    .composicao-grupo{display:grid;align-content:start;padding:11px 14px 12px;gap:2px}
    .composicao-grupo + .composicao-grupo{border-left:1px solid var(--hairline)}
    .composicao-grupo h3{margin:0 0 5px;color:var(--color-text-secondary);font-size:11.5px;font-weight:700;letter-spacing:.012em}
    .composicao-linha{display:grid;margin:0 -8px;padding:9px 8px;border-radius:8px;gap:6px;color:inherit;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .composicao-linha:hover,.composicao-linha:focus-visible{background:color-mix(in srgb,var(--color-brand-primary) 4%,transparent);text-decoration:none}
    .composicao-linha:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px}
    .composicao-linha__topo{display:flex;align-items:baseline;justify-content:space-between;gap:12px}
    .composicao-linha__topo strong{min-width:0;color:var(--color-text-primary);font-size:12.5px;font-weight:650;line-height:1.3}
    .composicao-linha__topo em{color:var(--color-text-primary);font-size:12.5px;font-style:normal;font-variant-numeric:tabular-nums;font-weight:700;white-space:nowrap}
    .composicao-linha__barra{overflow:hidden;height:5px;background:color-mix(in srgb,var(--color-surface-muted) 78%,transparent);border-radius:var(--radius-pill)}
    .composicao-linha__preenchimento{display:block;height:100%;border-radius:var(--radius-pill)}
    .composicao-linha__preenchimento--entrada{background:var(--color-brand-primary)}
    .composicao-linha__preenchimento--saida{background:color-mix(in srgb,var(--color-brand-primary) 38%,var(--color-text-secondary))}
    .composicao-linha__meta{color:var(--color-text-secondary);font-size:11.5px;font-variant-numeric:tabular-nums;line-height:1.3}
    .repasses-totais{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0 0 11px;padding:0 0 10px;border-bottom:1px solid color-mix(in srgb,var(--hairline) 72%,transparent);gap:0}
    .repasses-totais div{display:grid;min-width:0;padding:0 12px;gap:2px}
    .repasses-totais div:first-child{padding-left:0}
    .repasses-totais div + div{border-left:1px solid color-mix(in srgb,var(--hairline) 72%,transparent)}
    .repasses-totais dt{color:var(--color-text-secondary);font-size:11.5px;font-weight:600}
    .repasses-totais dd{margin:0;color:var(--color-text-primary);font-size:14px;font-variant-numeric:tabular-nums;font-weight:650;white-space:nowrap}
    .repasses-lista{display:grid;margin:0;padding:0;gap:0;list-style:none}
    .repasses-lista li{display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-top:1px solid color-mix(in srgb,var(--hairline) 72%,transparent);gap:14px}
    .repasses-lista li > span{display:grid;min-width:0;gap:2px}
    .repasses-lista strong{overflow:hidden;color:var(--color-text-primary);font-size:12.5px;font-weight:600;text-overflow:ellipsis;white-space:nowrap}
    .repasses-lista small{color:var(--color-text-secondary);font-size:11.5px;font-variant-numeric:tabular-nums}
    .repasses-lista em{color:var(--color-text-primary);font-size:12.5px;font-style:normal;font-variant-numeric:tabular-nums;font-weight:700;white-space:nowrap}
    .repasses-lista__negativo{color:var(--color-text-secondary)}
    .painel-nota{margin:0;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--hairline) 72%,transparent);color:var(--color-text-secondary);font-size:12.5px}
    .painel-fechamento__body{display:grid;align-content:start;gap:13px}
    .fechamento-status{display:flex;align-items:center;justify-content:space-between;padding:0 0 10px;border-bottom:1px solid color-mix(in srgb,var(--hairline) 72%,transparent);gap:10px}
    .fechamento-status > span{color:var(--color-text-secondary);font-size:12px;font-weight:600;line-height:1.35}
    .pendencias-analise{display:grid;gap:0}
    .pendencia-analise{display:grid;margin:0 -6px;padding:9px 6px;border-top:1px solid color-mix(in srgb,var(--hairline) 72%,transparent);border-radius:6px;gap:1px;color:inherit;text-decoration:none;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .pendencia-analise:first-child{border-top:0}
    .pendencia-analise:hover,.pendencia-analise:focus-visible{background:color-mix(in srgb,var(--color-brand-primary) 4%,transparent);text-decoration:none}
    .pendencia-analise strong{color:var(--color-text-primary);font-size:12.5px;font-weight:650}
    .pendencia-analise span{color:var(--color-text-secondary);font-size:11.5px;line-height:1.35}
    @media (max-width: 1100px){
      .financeiro-hero{grid-template-columns:1fr}
      .financeiro-hero__saldo{min-height:0;border-right:0;border-bottom:1px solid var(--hairline)}
      .indicador-periodo{min-height:154px}
      .painel-grid--meio,.painel-grid--final{grid-template-columns:1fr}
      .painel-conciliacao__body{min-height:0}
    }
    @media (max-width: 760px){
      .painel-contexto{align-items:stretch;flex-direction:column;padding:10px;gap:10px}
      .painel-contexto__periodo{align-items:flex-start;flex-direction:column;gap:5px}
      .painel-contexto__escopo{min-width:0;padding:9px 0 0;border-top:1px solid var(--hairline);border-left:0;text-align:left}
      .financeiro-hero__periodo{grid-template-columns:1fr}
      .indicador-periodo{min-height:0;padding:16px 18px}
      .indicador-periodo + .indicador-periodo{border-top:1px solid var(--hairline);border-left:0}
      .composicao__colunas{grid-template-columns:1fr}
      .composicao-grupo + .composicao-grupo{border-top:1px solid var(--hairline);border-left:0}
      .repasses-totais{grid-template-columns:1fr}
      .conciliacao-detalhes{grid-template-columns:1fr}
      .fechamento-status{align-items:flex-start;flex-direction:column}
      .painel-section-header{flex-wrap:wrap}
      .composicao-totais{width:100%;justify-content:space-between;gap:8px}
    }
    @media (max-width: 520px){
      .grafico-mensal{display:none}
      .grafico-mensal-mobile{display:grid;padding:4px 0 0;gap:13px}
      .mes-mobile{display:grid;gap:5px}
      .mes-mobile__topo{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
      .mes-mobile__topo strong{color:var(--color-text-primary);font-size:12px;font-weight:700}
      .mes-mobile__topo span{color:var(--color-text-tertiary);font-size:10.5px}
      .mes-mobile__linha{display:grid;grid-template-columns:48px minmax(0,1fr) 72px;align-items:center;gap:7px}
      .mes-mobile__linha > span{color:var(--color-text-secondary);font-size:10.5px;font-weight:600}
      .mes-mobile__linha > i{overflow:hidden;display:block;height:5px;background:color-mix(in srgb,var(--color-surface-muted) 78%,transparent);border-radius:var(--radius-pill)}
      .mes-mobile__barra{display:block;height:100%;border-radius:var(--radius-pill)}
      .mes-mobile__barra--entrada{background:var(--color-brand-primary)}
      .mes-mobile__barra--saida{background:color-mix(in srgb,var(--color-text-primary) 42%,var(--color-surface-canvas))}
      .mes-mobile__linha em{overflow:hidden;color:var(--color-text-primary);font-size:10.5px;font-style:normal;font-variant-numeric:tabular-nums;font-weight:650;text-align:right;text-overflow:ellipsis;white-space:nowrap}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PainelFinanceiroComponent {
  readonly tesouraria = inject(TesourariaRepository);
  readonly context = inject(AppContextService);
  readonly chart = CHART;
  readonly baseGrafico = CHART.height - CHART.bottom;
  readonly periodoId = signal<PainelPeriodoId>('ultimos3');
  readonly periodoOpcoes = opcoesPeriodoPainel(MOCK_TODAY);
  readonly periodo = computed(() => resolverPeriodo(this.periodoId(), MOCK_TODAY));
  readonly escopoLocal = computed(() => isFinancialUnit(UNITS, this.context.unitId()));
  readonly totais = computed(() => calcularTotaisPainel(this.tesouraria.transactions(), this.periodo(), this.escopoLocal()));
  readonly entradasPorCategoria = computed(() => categoriasPainel(this.tesouraria.transactions(), this.periodo(), 'entrada'));
  readonly saidasPorCategoria = computed(() => categoriasPainel(this.tesouraria.transactions(), this.periodo(), 'saida'));
  readonly conciliacao = computed(() => conciliacaoPainel(this.tesouraria.transactions(), this.periodo()));
  readonly serieMensal = computed(() => serieMensalPainel(this.tesouraria.transactions(), this.periodo(), this.escopoLocal()).slice(-8));
  readonly repassesPeriodo = computed(() => this.tesouraria.transactions()
    .filter(tx => tx.status !== 'estornado' && tx.movimentoInterno && dentroDoPeriodo(tx.data, this.periodo()))
    .sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id))
    .slice(0, 4));
  readonly semComprovantePeriodo = computed(() => this.tesouraria.transactions()
    .filter(tx => tx.status !== 'estornado' && !tx.movimentoInterno && !tx.comprovanteNome && dentroDoPeriodo(tx.data, this.periodo())).length);
  readonly prestacoesDevolvidas = computed(() => this.tesouraria.prestacoes().filter(pc => pc.status === 'devolvida').length);
  readonly competenciaFechamento = computed(() => {
    const competenciaFim = this.periodo().competenciaFim;
    return competenciaFim === MOCK_TODAY.slice(0, 7) ? competenciaDeslocada(competenciaFim, -1) : competenciaFim;
  });
  readonly prestacaoReferencia = computed(() => this.tesouraria.prestacoes().find(pc => pc.unidadeId === this.context.homeUnit().id && pc.periodo === this.competenciaFechamento()));
  readonly periodoLink = computed(() => this.periodo().tipo === 'mes' ? this.periodo().competenciaFim : this.periodo().id);

  readonly barras = computed<BarraMes[]>(() => {
    const meses = this.serieMensal();
    if (meses.length === 0) return [];
    const maximo = Math.max(...meses.map(mes => Math.max(mes.entradas, mes.saidas)));
    if (maximo <= 0) return [];
    const larguraUtil = CHART.width - CHART.left - CHART.right;
    const alturaUtil = this.baseGrafico - CHART.top;
    const larguraGrupo = larguraUtil / meses.length;
    const larguraBarra = Math.max(9, Math.min(30, (larguraGrupo - 18) / 2));
    return meses.map((mes, index) => {
      const centro = CHART.left + larguraGrupo * index + larguraGrupo / 2;
      const alturaEntrada = mes.entradas / maximo * alturaUtil;
      const alturaSaida = mes.saidas / maximo * alturaUtil;
      return {
        competencia: mes.competencia,
        rotulo: mes.rotulo,
        xCentro: centro,
        xEntrada: centro - larguraBarra - 3,
        xSaida: centro + 3,
        yEntrada: this.baseGrafico - alturaEntrada,
        ySaida: this.baseGrafico - alturaSaida,
        alturaEntrada,
        alturaSaida,
        largura: larguraBarra,
        entradas: mes.entradas,
        saidas: mes.saidas
      };
    });
  });

  readonly maximoMensal = computed(() => {
    const meses = this.serieMensal();
    return meses.length === 0 ? 0 : Math.max(...meses.map(mes => Math.max(mes.entradas, mes.saidas)));
  });

  readonly grade = computed<LinhaGrade[]>(() => {
    const meses = this.serieMensal();
    if (meses.length === 0) return [];
    const maximo = Math.max(...meses.map(mes => Math.max(mes.entradas, mes.saidas)));
    if (maximo <= 0) return [];
    const alturaUtil = this.baseGrafico - CHART.top;
    return [1, .5, 0].map(fator => ({
      y: this.baseGrafico - alturaUtil * fator,
      label: this.formatarCompacto(maximo * fator)
    }));
  });

  readonly descricaoGrafico = computed(() => {
    const meses = this.serieMensal();
    if (meses.length === 0) return 'Sem movimentação no período';
    return `Entradas e saídas por mês: ${meses.map(mes => `${mes.rotulo}, entradas ${formatarBrlCentavos(mes.entradas)}, saídas ${formatarBrlCentavos(mes.saidas)}`).join('; ')}`;
  });

  paramsLancamentos(extra: Record<string, string> = {}): Record<string, string> {
    return { periodo: this.periodoLink(), ...extra };
  }

  saldoContexto(): string {
    const fim = this.periodo().fim;
    if (!fim) return 'posição acumulada com todos os lançamentos disponíveis';
    const [ano, mes, dia] = fim.split('-');
    return `posição acumulada em ${dia}/${mes}/${ano}`;
  }

  valorAssinado(centavos: number, sinalPositivo = false): string {
    if (centavos === 0) return formatarBrlCentavos(0);
    if (centavos < 0) return `−${formatarBrlCentavos(Math.abs(centavos))}`;
    if (centavos > 0 && sinalPositivo) return `+${formatarBrlCentavos(centavos)}`;
    return formatarBrlCentavos(centavos);
  }

  numeroSemMoeda(centavos: number): string {
    return formatarBrlCentavos(Math.abs(centavos)).replace(/^R\$\s?/, '');
  }

  formatar(centavos: number): string {
    return formatarBrlCentavos(centavos);
  }

  formatarCompacto(centavos: number): string {
    if (centavos === 0) return '0';
    const reais = centavos / 100;
    if (reais < 1000) return `R$ ${new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 }).format(reais)}`;
    const valor = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(reais);
    return `R$ ${valor}`;
  }

  larguraValorMensal(centavos: number): number {
    const maximo = this.maximoMensal();
    if (maximo <= 0 || centavos <= 0) return 0;
    return Math.max(4, centavos / maximo * 100);
  }

  larguraParticipacao(participacao: number): number {
    if (participacao <= 0) return 0;
    return Math.max(4, participacao * 100);
  }

  competenciaLabelLonga(competencia: string): string {
    return competenciaLabelLonga(competencia);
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
}
