import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { DEPARTMENTS, EventItem, ItemGrade, PresetGrade, SerieProgramacao } from '../../core/models';
import { MOCK_TODAY } from '../../core/clock';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { StatusSeverityPipe } from '../../shared/pipes/status-severity.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

interface CellEvent {
  item: EventItem;
  continuacao: boolean;
}

interface CalendarCell {
  data: string;
  dia: number;
  inMonth: boolean;
  eventos: CellEvent[];
}

type PresetItemForm = FormGroup<{
  incluir: FormControl<boolean>;
  titulo: FormControl<string>;
  horario: FormControl<string>;
  horarioFim: FormControl<string>;
  publico: FormControl<string>;
}>;

const MONTH_NAMES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

@Component({
  selector: 'app-agenda-page',
  imports: [DatePipe, RouterLink, ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent, StatusSeverityPipe, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Agenda" description="Calendário da igreja com eventos por unidade, público e escalas vinculadas.">
      <ko-button label="Grade de programação" appearance="text" (clicked)="gradeOpen.set(true)" />
      @if (podeGerirGrade()) {
        <ko-button label="Campanhas e propósitos" appearance="text" (clicked)="seriesOpen.set(true)" />
        <ko-button label="Novo evento" appearance="outlined" (clicked)="newOpen.set(true)" />
      }
    </ko-page-header>


    <section class="panel calendar-panel">
      <header class="panel__header">
        <div class="cal-nav">
          <ko-button label="←" appearance="text" size="small" (clicked)="shiftMonth(-1)" ariaLabel="Mês anterior" />
          <h2 class="cal-title">{{ monthLabel() }}</h2>
          <ko-button label="→" appearance="text" size="small" (clicked)="shiftMonth(1)" ariaLabel="Próximo mês" />
        </div>
        <span class="muted">{{ monthEvents().length }} evento(s) neste mês</span>
      </header>

      <div class="cal-grid cal-grid--head">
        @for (dow of ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']; track dow) { <span>{{ dow }}</span> }
      </div>
      <div class="cal-grid">
        @for (cell of weeks(); track cell.data) {
          <div class="cal-cell" [class.cal-cell--out]="!cell.inMonth" [class.cal-cell--today]="cell.data === today">
            <span class="cal-day">{{ cell.dia }}</span>
            @for (cellEvent of cell.eventos; track cellEvent.item.id) {
              <button type="button" class="cal-event" [class.cal-event--continuation]="cellEvent.continuacao" (click)="openEvent(cellEvent.item)">
                @if (cellEvent.continuacao) { <span class="cal-event-time mono">↳ cont.</span> } @else { <span class="cal-event-time mono">{{ cellEvent.item.horario }}</span> } {{ cellEvent.item.titulo }}@if (cellEvent.item.status === 'cancelado') { <small> · cancelado</small> }@if (cellEvent.item.status === 'remanejado') { <small> · remanejado</small> }
              </button>
            }
          </div>
        }
      </div>
      <div class="cal-listview">
        @for (event of monthEvents(); track event.id) {
          <button type="button" class="cal-listitem" (click)="openEvent(event)">
            <span class="cal-listitem-date mono">{{ event.data | date:'dd/MM' }}</span>
            <span class="cal-listitem-time mono">{{ event.horario }}</span>
            <span class="cal-listitem-title">{{ event.titulo }}@if (event.status === 'cancelado') { <small> · cancelado</small> }@if (event.dataFim && event.dataFim !== event.data) { <small> · até {{ event.dataFim | date:'dd/MM' }}</small> }</span>
            <span class="cal-listitem-unit muted">{{ base.unitName(event.unidadeId) }}</span>
          </button>
        } @empty {
          <p class="cal-empty muted">Nenhum evento neste mês para a unidade selecionada.</p>
        }
      </div>
      @if (monthEvents().length === 0) {
        <p class="cal-empty cal-empty--grid muted">Nenhum evento neste mês. Navegue para outro período ou cadastre um evento.</p>
      }
    </section>

    <p-dialog header="Detalhe do evento" [visible]="selected() !== null" (visibleChange)="!$event && selected.set(null)" [modal]="true" [style]="{width: '36rem'}">
      @if (selected(); as event) {
        <div class="form-grid">
          <p><strong>Evento</strong><br>{{ event.titulo }}</p>
          <p><strong>Data</strong><br><span class="mono">{{ event.data | date:'dd/MM/yyyy' }} · {{ event.horario }}@if (event.horarioFim) { — @if (event.dataFim && event.dataFim !== event.data) { {{ event.dataFim | date:'dd/MM/yyyy' }} · }{{ event.horarioFim }} }</span></p>
          <p><strong>Organizador</strong><br>{{ base.unitName(event.unidadeId) }}</p>
          <p><strong>Anfitrião</strong><br>{{ base.unitName(event.anfitriaoUnidadeId ?? event.unidadeId) }}</p>
          <p><strong>Público / status</strong><br>{{ event.publico }} · <ko-tag [value]="event.status" [severity]="event.status === 'cancelado' || event.status === 'remanejado' ? 'danger' : 'info'" /></p>
          <p><strong>Tipo / origem</strong><br>{{ tipoNome(event.tipoId) }} · {{ origemLabel(event) }}</p>
          @if (event.pregadores) { <p class="form-wide"><strong>Pregação</strong><br>{{ event.pregadores }}</p> }
          @if (event.observacao) { <p class="form-wide"><strong>Observação</strong><br>{{ event.observacao }}</p> }
          @if (event.status === 'remanejado' && event.remanejadaParaId) { <p class="form-wide"><strong>Remanejada</strong><br>Esta ocorrência foi remanejada; a programação regular da grade permanece inalterada.</p> }
          <p><strong>Departamento</strong><br>{{ base.departmentName(event.departamentoId) }}</p>
          <p class="form-wide"><strong>Local</strong><br>{{ event.local }}</p>
          @if (conflitosDo(event).length > 0) {
            <p class="form-wide conflito"><strong>Possível conflito de agenda</strong><br>
            Há {{ conflitosDo(event).length }} programação(ões) no mesmo local e horário aproximado: @for (conflito of conflitosDo(event); track conflito.id; let last = $last) { {{ conflito.titulo }}{{ last ? '' : ', ' }} }. Nada é bloqueado — a igreja decide.</p>
          }
        </div>

        <section class="event-section">
          <h3>Escalas vinculadas</h3>
          @for (scale of scalesOf(event); track scale.id) {
            <p class="event-line">
              <span class="mono">{{ scale.id }}</span> {{ scale.funcao }} — {{ scale.pessoa }}
              <ko-tag [value]="scale.status" [severity]="scale.status | statusSeverity" />
            </p>
          } @empty {
            <p class="muted">Nenhuma escala vinculada a este evento.</p>
          }
          <p class="muted"><a routerLink="/gestao/escalas">Abrir escalas</a> para confirmar ou substituir participantes.</p>
          @if (context.can('agenda:gerir')) {
            <div class="detail-actions">
              @if (event.status === 'agendado') {
                <ko-button label="Remanejar esta ocorrência" appearance="text" (clicked)="remanejarAberto.set(!remanejarAberto())" />
              }
              <ko-button label="Cancelar evento" appearance="text" severity="danger" [disabled]="event.status !== 'agendado'" (clicked)="agenda.cancelEvent(event.id); selected.set(null)" />
            </div>
          }
          @if (remanejarAberto() && event.status === 'agendado') {
            <form [formGroup]="remanejarForm" (ngSubmit)="submitRemanejar(event)" class="remanejar-form">
              <div class="field"><label for="rm-data">Nova data</label><input id="rm-data" type="date" formControlName="novaData" /></div>
              <div class="field"><label for="rm-hora">Novo horário</label><input id="rm-hora" type="time" formControlName="novoHorario" /></div>
              <ko-button label="Confirmar remanejamento" type="submit" size="small" [disabled]="remanejarForm.invalid" />
            </form>
            <p class="muted">Exceção pontual: só esta ocorrência muda; a grade e as próximas edições não são afetadas.</p>
          }
        </section>
      }
    </p-dialog>


    <p-dialog header="Grade de programação" [(visible)]="gradeOpen" [modal]="true" [style]="{width: '44rem'}">
      <p class="muted">A grade expressa o ritmo normal da igreja — sem datas absolutas. Ocorrências são geradas no horizonte; exceções (cancelar ou remanejar uma data) não quebram a recorrência.</p>

      <section class="event-section">
        <h3>Itens da grade</h3>
        @for (item of agenda.grade(); track item.id) {
          <div class="grade-item">
            <div class="grade-item-info">
              <strong>{{ item.titulo }}</strong>
              <span class="muted">{{ recorrenciaLabel(item) }} · {{ item.horario }}@if (item.horarioFim) {–{{ item.horarioFim }} } · {{ tipoNome(item.tipoId) }}</span>
            </div>
            <ko-tag [value]="item.status" [severity]="item.status === 'ativo' ? 'success' : 'warn'" />
            @if (podeGerirGrade()) {
              <span class="grade-item-actions">
                <ko-button label="Editar" appearance="text" size="small" (clicked)="editarItemGrade(item)" />
                @if (item.status === 'ativo') {
                  <ko-button label="Suspender" appearance="text" size="small" (clicked)="agenda.mudarStatusItemGrade(item.id, 'suspenso')" />
                } @else {
                  <ko-button label="Reativar" appearance="text" size="small" (clicked)="agenda.mudarStatusItemGrade(item.id, 'ativo')" />
                }
                @if (item.status !== 'encerrado') {
                  <ko-button label="Encerrar" appearance="text" size="small" severity="danger" (clicked)="agenda.mudarStatusItemGrade(item.id, 'encerrado')" />
                }
              </span>
            }
          </div>
        } @empty {
          <p class="muted">Nenhum item de grade nesta unidade — a programação está sendo lançada evento a evento. Aplique um preset ou cadastre um item.</p>
        }
      </section>

      <section class="event-section">
        <h3>Aplicar preset</h3>
        @for (preset of agenda.presetsGrade(); track preset.id) {
          <div class="grade-item">
            <div class="grade-item-info">
              <strong>{{ preset.nome }}</strong>
              <span class="muted">{{ preset.itens.length }} item(ns): @for (pi of preset.itens; track pi.titulo; let last = $last) { {{ pi.titulo }}{{ last ? '' : ', ' }} }</span>
            </div>
            @if (podeGerirGrade()) {
              <ko-button label="Pré-visualizar" appearance="text" size="small" (clicked)="abrirPreset(preset)" />
            }
          </div>
        }
        <p class="muted">Presets são copiados para a grade da unidade sem vínculo de sincronização — depois de aplicados, ajuste livremente.</p>
      </section>

      <section class="event-section">
        <h3>{{ gradeEditandoId() ? 'Editar item de grade' : 'Novo item de grade' }}</h3>
        @if (!podeGerirGrade()) {
          <p class="muted">Somente pastor/dirigente ou secretaria autorizada alteram a grade da própria igreja; este perfil apenas consulta o ritmo da igreja.</p>
        }
        @if (podeGerirGrade()) {
        <form [formGroup]="gradeForm" (ngSubmit)="submitGradeItem()" class="form-grid">
          <div class="field form-wide"><label for="gi-titulo">Título</label><input id="gi-titulo" formControlName="titulo" autocomplete="off" /></div>
          <div class="field"><label for="gi-tipo">Tipo</label><select id="gi-tipo" formControlName="tipoId">@for (tipo of agenda.tiposProgramacao(); track tipo.id) { <option [value]="tipo.id">{{ tipo.nome }}</option> }</select></div>
          <div class="field"><label for="gi-rec">Recorrência</label><select id="gi-rec" formControlName="recorrenciaTipo">
            <option value="semanal">Semanal</option><option value="mensal-posicao">Mensal (posição da semana)</option><option value="mensal-dia">Mensal (dia do mês)</option><option value="diaria">Diária</option>
          </select></div>
          @if (gradeForm.controls.recorrenciaTipo.value !== 'diaria' && gradeForm.controls.recorrenciaTipo.value !== 'mensal-dia') {
            <div class="field"><label for="gi-dow">Dia da semana</label><select id="gi-dow" formControlName="diaSemana">
              @for (d of diasSemana; track d.value) { <option [value]="d.value">{{ d.label }}</option> }
            </select></div>
          }
          @if (gradeForm.controls.recorrenciaTipo.value === 'mensal-posicao') {
            <div class="field"><label for="gi-pos">Posição no mês</label><select id="gi-pos" formControlName="posicao">
              <option [value]="1">Primeiro(a)</option><option [value]="2">Segundo(a)</option><option [value]="3">Terceiro(a)</option><option [value]="4">Quarto(a)</option>
            </select></div>
          }
          @if (gradeForm.controls.recorrenciaTipo.value === 'mensal-dia') {
            <div class="field"><label for="gi-dm">Dia do mês</label><input id="gi-dm" type="number" min="1" max="31" formControlName="diaMes" /></div>
          }
          <div class="field"><label for="gi-hora">Horário</label><input id="gi-hora" type="time" formControlName="horario" /></div>
          <div class="field"><label for="gi-fim">Término</label><input id="gi-fim" type="time" formControlName="horarioFim" /></div>
          <div class="field"><label for="gi-publico">Público</label><select id="gi-publico" formControlName="publico"><option value="Geral">Geral</option><option value="Membros">Membros</option><option value="Liderança">Liderança</option><option value="Equipe">Equipe</option></select></div>
          <div class="field form-wide"><label for="gi-local">Local</label><input id="gi-local" formControlName="local" autocomplete="off" /></div>
          <div class="form-wide grade-form-actions">
            <ko-button [label]="gradeEditandoId() ? 'Salvar alterações' : 'Adicionar à grade'" type="submit" [disabled]="gradeForm.invalid" />
            @if (gradeEditandoId()) {
              <ko-button label="Cancelar edição" appearance="text" type="button" (clicked)="cancelarEdicaoGrade()" />
            }
          </div>
        </form>
        }
      </section>
    </p-dialog>


    <p-dialog header="Campanhas e propósitos" [(visible)]="seriesOpen" [modal]="true" [style]="{width: '44rem'}">
      <p class="muted">Séries temáticas não entram na grade permanente: têm início, tema e pregadores, com quantidade prevista ou duração indefinida. No mock, ocorrências são materializadas no mesmo horizonte de demonstração da grade.</p>

      <section class="event-section">
        <h3>Séries da igreja</h3>
        @for (serie of agenda.series(); track serie.id) {
          <div class="grade-item">
            <div class="grade-item-info">
              <strong>{{ naturezaSerieLabel(serie) }} — {{ serie.tema }}</strong>
              <span class="muted">{{ recorrenciaLabel(serie) }} · início {{ serie.dataInicio | date:'dd/MM/yyyy' }} · {{ serie.quantidadeOcorrencias ? serie.quantidadeOcorrencias + ' ocorrência(s) previstas' : 'sem quantidade final definida' }}@if (serie.pregadores) { · {{ serie.pregadores }} }</span>
            </div>
            <ko-tag [value]="serie.status" [severity]="serie.status === 'ativa' ? 'success' : 'warn'" />
            @if (serie.status === 'ativa') {
              <span class="grade-item-actions">
                <ko-button label="Encerrar mantendo" appearance="text" size="small" (clicked)="agenda.encerrarSerie(serie.id, 'manter')" />
                <ko-button label="Cancelar futuras" appearance="text" size="small" severity="danger" (clicked)="agenda.encerrarSerie(serie.id, 'cancelar')" />
              </span>
            }
          </div>
        } @empty {
          <p class="muted">Nenhuma campanha ou propósito cadastrado nesta igreja.</p>
        }
      </section>

      <section class="event-section">
        <h3>Nova série</h3>
        <form [formGroup]="serieForm" (ngSubmit)="submitSerie()" class="form-grid">
          <div class="field"><label for="sr-natureza">Natureza</label><select id="sr-natureza" formControlName="natureza"><option value="campanha">Campanha</option><option value="proposito">Propósito</option></select></div>
          <div class="field form-wide"><label for="sr-tema">Tema</label><input id="sr-tema" formControlName="tema" autocomplete="off" placeholder="Ex.: 12 dias para 12 meses de vitória" /></div>
          <div class="field form-wide"><label for="sr-pregadores">Pregadores</label><input id="sr-pregadores" formControlName="pregadores" autocomplete="off" placeholder="Nome de exibição; convidado externo não exige conta" /></div>
          <div class="field"><label for="sr-tipo">Tipo</label><select id="sr-tipo" formControlName="tipoId">@for (tipo of agenda.tiposProgramacao(); track tipo.id) { <option [value]="tipo.id">{{ tipo.nome }}</option> }</select></div>
          <div class="field"><label for="sr-rec">Recorrência</label><select id="sr-rec" formControlName="recorrenciaTipo"><option value="diaria">Diária</option><option value="semanal">Semanal</option></select></div>
          @if (serieForm.controls.recorrenciaTipo.value === 'semanal') {
            <div class="field"><label for="sr-dow">Dia da semana</label><select id="sr-dow" formControlName="diaSemana">@for (d of diasSemana; track d.value) { <option [value]="d.value">{{ d.label }}</option> }</select></div>
          }
          <div class="field"><label for="sr-inicio">Início</label><input id="sr-inicio" type="date" formControlName="dataInicio" /></div>
          <div class="field"><label for="sr-quantidade">Quantidade</label><input id="sr-quantidade" type="number" min="1" formControlName="quantidade" placeholder="Vazio = indefinida" /></div>
          <div class="field"><label for="sr-hora">Horário</label><input id="sr-hora" type="time" formControlName="horario" /></div>
          <div class="field"><label for="sr-fim">Término</label><input id="sr-fim" type="time" formControlName="horarioFim" /></div>
          <div class="field"><label for="sr-publico">Público</label><select id="sr-publico" formControlName="publico"><option value="Geral">Geral</option><option value="Membros">Membros</option><option value="Liderança">Liderança</option><option value="Equipe">Equipe</option></select></div>
          <div class="field form-wide"><label for="sr-local">Local</label><input id="sr-local" formControlName="local" autocomplete="off" /></div>
          <div class="form-wide"><ko-button label="Criar série" type="submit" [disabled]="serieForm.invalid" /></div>
        </form>
      </section>
    </p-dialog>

    <p-dialog [header]="'Aplicar preset — ' + (presetSelecionado()?.nome ?? '')" [visible]="presetSelecionado() !== null" (visibleChange)="!$event && presetSelecionado.set(null)" [modal]="true" [style]="{width: '42rem'}">
      @if (presetSelecionado(); as preset) {
        <p class="muted">Revise a cópia antes de aplicar: é possível remover itens e ajustar título, horário e público. Depois de aplicado, o preset ministerial não sincroniza nem sobrescreve a grade local.</p>
        @for (itemForm of presetForms(); track itemForm; let index = $index) {
          <section class="preset-item" [formGroup]="itemForm">
            <div class="preset-item-head">
              <label class="preset-check"><input type="checkbox" formControlName="incluir" /> Incluir na grade local</label>
              <span class="muted">{{ recorrenciaLabel(preset.itens[index]) }} · {{ tipoNome(preset.itens[index].tipoId) }}</span>
            </div>
            <div class="form-grid">
              <div class="field form-wide"><label [for]="'pi-titulo-' + index">Título</label><input [id]="'pi-titulo-' + index" formControlName="titulo" autocomplete="off" /></div>
              <div class="field"><label [for]="'pi-hora-' + index">Horário</label><input [id]="'pi-hora-' + index" type="time" formControlName="horario" /></div>
              <div class="field"><label [for]="'pi-fim-' + index">Término</label><input [id]="'pi-fim-' + index" type="time" formControlName="horarioFim" /></div>
              <div class="field"><label [for]="'pi-publico-' + index">Público</label><select [id]="'pi-publico-' + index" formControlName="publico"><option value="Geral">Geral</option><option value="Membros">Membros</option><option value="Liderança">Liderança</option><option value="Equipe">Equipe</option></select></div>
            </div>
          </section>
        }
        <div class="preset-actions">
          <ko-button label="Cancelar" appearance="text" type="button" (clicked)="presetSelecionado.set(null); presetForms.set([])" />
          <ko-button label="Aplicar cópia local" type="button" (clicked)="aplicarPresetEditado()" />
        </div>
      }
    </p-dialog>

    <p-dialog header="Novo evento" [(visible)]="newOpen" [modal]="true" [style]="{width: '36rem'}">
      <form [formGroup]="form" (ngSubmit)="submitEvent()" class="form-grid">
        <div class="field form-wide"><label for="ev-title">Título</label><input id="ev-title" formControlName="titulo" autocomplete="off" />
          @if (form.controls.titulo.touched && form.controls.titulo.invalid) { <small class="field-error">Informe um título com ao menos 4 caracteres.</small> }
        </div>
        <div class="field"><label for="ev-date">Data</label><input id="ev-date" type="date" formControlName="data" /></div>
        <div class="field"><label for="ev-time">Horário</label><input id="ev-time" type="time" formControlName="horario" /></div>
        <div class="field"><label for="ev-end">Término</label><input id="ev-end" type="time" formControlName="horarioFim" />
          @if (form.controls.horarioFim.hasError('terminoInvalido')) { <small class="field-error">Informe um término posterior ou uma data final para evento atravessando a meia-noite.</small> }
        </div>
        <div class="field"><label for="ev-end-date">Data final</label><input id="ev-end-date" type="date" formControlName="dataFim" /></div>
        <div class="field"><label for="ev-unit">Organizador</label><select id="ev-unit" formControlName="unidadeId">@for (unit of context.allowedUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }</select></div>
        <div class="field"><label for="ev-host">Anfitrião</label><select id="ev-host" formControlName="anfitriaoUnidadeId"><option value="">Mesmo do organizador</option>@for (unit of context.allowedUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }</select></div>
        <div class="field"><label for="ev-public">Público</label><select id="ev-public" formControlName="publico"><option value="Geral">Geral</option><option value="Membros">Membros</option><option value="Liderança">Liderança</option><option value="Equipe">Equipe</option></select></div>
        <div class="field"><label for="ev-dept">Departamento</label><select id="ev-dept" formControlName="departamentoId"><option value="">Geral / institucional</option>@for (dep of departments; track dep.id) { <option [value]="dep.id">{{ dep.nome }}</option> }</select></div>
        <div class="field"><label for="ev-tipo">Tipo</label><select id="ev-tipo" formControlName="tipoId">@for (tipo of agenda.tiposProgramacao(); track tipo.id) { <option [value]="tipo.id">{{ tipo.nome }}</option> }</select></div>
        <div class="field form-wide"><label for="ev-local">Local</label><input id="ev-local" formControlName="local" autocomplete="off" /></div>
        <p class="muted form-wide">Para vigílias ou eventos que atravessam a meia-noite, informe a data final.</p>
        <div class="form-wide"><ko-button label="Cadastrar evento" type="submit" [disabled]="form.invalid" /></div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .calendar-panel{margin-bottom:var(--space-4)}
    .cal-nav{display:flex;align-items:center;gap:var(--space-2)}
    .cal-title{margin:0;font-size:15px;min-width:11rem;text-align:center}
    .cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--color-border-subtle)}
    .cal-grid--head{background:transparent;padding:0 var(--space-2) var(--space-2)}
    .cal-grid--head span{color:var(--color-text-secondary);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:0 6px}
    .cal-cell{min-height:96px;background:var(--color-surface-canvas);padding:5px 6px;display:flex;flex-direction:column;gap:3px}
    .cal-cell--out{background:var(--color-surface-muted);opacity:.55}
    .cal-cell--today .cal-day{background:var(--color-brand-primary);color:var(--color-text-inverse)}
    .cal-day{align-self:flex-start;min-width:22px;height:22px;display:grid;place-items:center;border-radius:50%;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
    .cal-event{border:0;border-radius:5px;background:color-mix(in srgb, var(--color-brand-primary) 10%, white);color:var(--color-brand-primary-strong);font-size:11px;font-weight:600;text-align:left;padding:3px 5px;cursor:pointer;line-height:1.25;display:block;width:100%}
    .cal-event:hover{background:color-mix(in srgb, var(--color-brand-primary) 18%, white)}
    .cal-event--continuation{background:color-mix(in srgb, var(--color-brand-primary) 5%, white);border-left:2px solid var(--color-brand-primary)}
    .cal-event:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .cal-event-time{font-size:10px;opacity:.75}
    .cal-empty{padding:var(--space-4);margin:0}
    .event-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .event-section h3{margin:0 0 var(--space-2);font-size:13px}
    .event-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;flex-wrap:wrap}
    .grade-item{display:flex;align-items:center;gap:var(--space-3);padding:8px 0;border-bottom:1px solid var(--color-border-subtle);flex-wrap:wrap}
    .grade-item:last-child{border-bottom:0}
    .grade-item-info{flex:1;min-width:12rem;display:flex;flex-direction:column;gap:2px;font-size:13px}
    .grade-item-actions{display:flex;gap:2px}
    .detail-actions{display:flex;gap:var(--space-2);flex-wrap:wrap;margin-top:var(--space-2)}
    .grade-form-actions{display:flex;gap:var(--space-2);align-items:center;flex-wrap:wrap}
    .preset-item{border:1px solid var(--color-border-subtle);border-radius:var(--radius-md);padding:var(--space-3);margin:var(--space-3) 0;display:grid;gap:var(--space-3)}
    .preset-item-head{display:flex;justify-content:space-between;gap:var(--space-3);align-items:center;flex-wrap:wrap}
    .preset-check{display:flex;align-items:center;gap:var(--space-2);font-weight:600;font-size:var(--font-size-sm)}
    .preset-actions{display:flex;justify-content:flex-end;gap:var(--space-2);margin-top:var(--space-3)}
    .conflito{border-left:3px solid var(--color-status-warning);background:color-mix(in srgb, var(--color-status-warning) 8%, transparent);padding:var(--space-2) var(--space-3);border-radius:var(--radius-md)}
    .remanejar-form{display:flex;gap:var(--space-3);align-items:end;margin-top:var(--space-3);flex-wrap:wrap}
    .cal-listview{display:none}
    @media (max-width:700px){
      .cal-cell{min-height:64px}
      .cal-event{font-size:10px}
      .cal-grid,.cal-grid--head,.cal-empty--grid{display:none}
      .cal-listview{display:flex;flex-direction:column}
      .cal-listitem{display:grid;grid-template-columns:3rem 2.8rem 1fr;gap:4px 8px;align-items:baseline;width:100%;border:0;border-bottom:1px solid var(--color-border-subtle);background:transparent;padding:10px 12px;text-align:left;font-size:13px;cursor:pointer}
      .cal-listitem:last-child{border-bottom:0}
      .cal-listitem:hover{background:var(--color-surface-muted)}
      .cal-listitem:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px}
      .cal-listitem-date{font-weight:700}
      .cal-listitem-time{color:var(--color-text-secondary)}
      .cal-listitem-title{font-weight:600;grid-column:3}
      .cal-listitem-unit{grid-column:3;font-size:11px}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgendaPage {
  readonly base = inject(GestaoBaseRepository);
  readonly agenda = inject(AgendaRepository);
  readonly escalas = inject(EscalasRepository);
  readonly context = inject(AppContextService);
  readonly today = MOCK_TODAY;
  readonly anoMes = signal('2026-12');
  readonly selected = signal<EventItem | null>(null);
  readonly newOpen = signal(false);
  readonly gradeOpen = signal(false);
  readonly seriesOpen = signal(false);
  readonly remanejarAberto = signal(false);
  readonly gradeEditandoId = signal<string | null>(null);
  readonly presetSelecionado = signal<PresetGrade | null>(null);
  readonly presetForms = signal<PresetItemForm[]>([]);
  readonly departments = DEPARTMENTS;
  readonly diasSemana = [
    { value: 0, label: 'Domingo' }, { value: 1, label: 'Segunda' }, { value: 2, label: 'Terça' },
    { value: 3, label: 'Quarta' }, { value: 4, label: 'Quinta' }, { value: 5, label: 'Sexta' }, { value: 6, label: 'Sábado' }
  ];
  readonly remanejarForm = new FormGroup({
    novaData: new FormControl('2027-01-10', { nonNullable: true, validators: [Validators.required] }),
    novoHorario: new FormControl('18:00', { nonNullable: true, validators: [Validators.required] })
  });
  readonly serieForm = new FormGroup({
    natureza: new FormControl<'campanha' | 'proposito'>('campanha', { nonNullable: true }),
    tema: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    pregadores: new FormControl('', { nonNullable: true }),
    tipoId: new FormControl('tp-celebracao', { nonNullable: true, validators: [Validators.required] }),
    recorrenciaTipo: new FormControl<'diaria' | 'semanal'>('diaria', { nonNullable: true }),
    diaSemana: new FormControl(5, { nonNullable: true }),
    dataInicio: new FormControl(MOCK_TODAY, { nonNullable: true, validators: [Validators.required] }),
    quantidade: new FormControl('', { nonNullable: true }),
    horario: new FormControl('19:30', { nonNullable: true, validators: [Validators.required] }),
    horarioFim: new FormControl('21:00', { nonNullable: true }),
    publico: new FormControl('Geral', { nonNullable: true, validators: [Validators.required] }),
    local: new FormControl('Igreja', { nonNullable: true, validators: [Validators.required] })
  });

  readonly gradeForm = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    tipoId: new FormControl('tp-celebracao', { nonNullable: true, validators: [Validators.required] }),
    recorrenciaTipo: new FormControl<'semanal' | 'mensal-posicao' | 'mensal-dia' | 'diaria'>('semanal', { nonNullable: true }),
    diaSemana: new FormControl(0, { nonNullable: true }),
    posicao: new FormControl(1, { nonNullable: true }),
    diaMes: new FormControl(1, { nonNullable: true }),
    horario: new FormControl('19:00', { nonNullable: true, validators: [Validators.required] }),
    horarioFim: new FormControl('21:00', { nonNullable: true }),
    publico: new FormControl('Geral', { nonNullable: true, validators: [Validators.required] }),
    local: new FormControl('', { nonNullable: true, validators: [Validators.required] })
  });

  podeGerirGrade(): boolean {
    return this.context.can('agenda:gerir') && this.context.levelId() === 'igreja';
  }

  openEvent(event: EventItem): void {
    this.selected.set(event);
    this.remanejarAberto.set(false);
    this.remanejarForm.patchValue({ novaData: event.data, novoHorario: event.horario });
  }

  editarItemGrade(item: ItemGrade): void {
    const rec = item.recorrencia;
    this.gradeEditandoId.set(item.id);
    this.gradeForm.patchValue({
      titulo: item.titulo,
      tipoId: item.tipoId,
      recorrenciaTipo: rec.tipo,
      diaSemana: 'diaSemana' in rec ? rec.diaSemana : 0,
      posicao: rec.tipo === 'mensal-posicao' ? rec.posicao : 1,
      diaMes: rec.tipo === 'mensal-dia' ? rec.diaMes : 1,
      horario: item.horario,
      horarioFim: item.horarioFim ?? '',
      publico: item.publico,
      local: item.local
    });
  }

  cancelarEdicaoGrade(): void {
    this.gradeEditandoId.set(null);
    this.gradeForm.reset({ titulo: '', tipoId: 'tp-celebracao', recorrenciaTipo: 'semanal', diaSemana: 0, posicao: 1, diaMes: 1, horario: '19:00', horarioFim: '21:00', publico: 'Geral', local: '' });
  }

  abrirPreset(preset: PresetGrade): void {
    this.presetSelecionado.set(preset);
    this.presetForms.set(preset.itens.map(item => new FormGroup({
      incluir: new FormControl(true, { nonNullable: true }),
      titulo: new FormControl(item.titulo, { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
      horario: new FormControl(item.horario, { nonNullable: true, validators: [Validators.required] }),
      horarioFim: new FormControl(item.horarioFim ?? '', { nonNullable: true }),
      publico: new FormControl(item.publico, { nonNullable: true, validators: [Validators.required] })
    })));
  }

  aplicarPresetEditado(): void {
    const preset = this.presetSelecionado();
    if (!preset) return;
    const itens = this.presetForms()
      .map((form, index) => ({ form, original: preset.itens[index] }))
      .filter(({ form }) => form.controls.incluir.value && form.valid)
      .map(({ form, original }) => ({
        tipoId: original.tipoId,
        titulo: form.controls.titulo.value,
        recorrencia: original.recorrencia,
        horario: form.controls.horario.value,
        horarioFim: form.controls.horarioFim.value || undefined,
        publico: form.controls.publico.value,
        ...(original.departamentoId ? { departamentoId: original.departamentoId } : {})
      }));
    if (itens.length === 0) return;
    this.agenda.aplicarPresetGrade(preset.id, this.context.unitId(), itens);
    this.presetSelecionado.set(null);
    this.presetForms.set([]);
  }

  tipoNome(tipoId?: string): string {
    if (!tipoId) return 'Sem classificação';
    return this.agenda.tiposProgramacao().find(t => t.id === tipoId)?.nome ?? tipoId;
  }

  origemLabel(event: EventItem): string {
    if (event.origem === 'grade') {
      const item = this.agenda.grade().find(g => g.id === event.gradeItemId);
      return item ? `Grade — ${item.titulo}` : 'Grade (item encerrado)';
    }
    if (event.origem === 'serie') {
      const serie = this.agenda.series().find(item => item.id === event.serieId);
      return serie ? `${this.naturezaSerieLabel(serie)} — ${serie.tema}` : 'Série/campanha encerrada';
    }
    if (event.origem === 'setorial') return 'Publicação setorial';
    return 'Lançamento manual';
  }

  recorrenciaLabel(item: { recorrencia: ItemGrade['recorrencia'] }): string {
    const rec = item.recorrencia;
    const dow = this.diasSemana[rec.tipo === 'semanal' || rec.tipo === 'mensal-posicao' ? rec.diaSemana : 0].label;
    switch (rec.tipo) {
      case 'diaria': return 'Todos os dias';
      case 'semanal': return `Toda ${dow.toLowerCase()}`;
      case 'mensal-dia': return `Todo dia ${rec.diaMes}`;
      case 'mensal-posicao': {
        const pos = ['', 'primeiro(a)', 'segundo(a)', 'terceiro(a)', 'quarto(a)'][rec.posicao];
        return `No ${pos} ${dow.toLowerCase()} do mês`;
      }
    }
  }

  naturezaSerieLabel(serie: SerieProgramacao): string {
    return serie.natureza === 'campanha' ? 'Campanha' : 'Propósito';
  }

  submitSerie(): void {
    if (this.serieForm.invalid) {
      this.serieForm.markAllAsTouched();
      return;
    }
    const v = this.serieForm.getRawValue();
    const quantidade = v.quantidade.trim() ? Number(v.quantidade) : undefined;
    this.agenda.criarSerie({
      unidadeId: this.context.unitId(),
      natureza: v.natureza,
      tema: v.tema,
      pregadores: v.pregadores || undefined,
      tipoId: v.tipoId,
      recorrencia: v.recorrenciaTipo === 'semanal' ? { tipo: 'semanal' as const, diaSemana: Number(v.diaSemana) } : { tipo: 'diaria' as const },
      dataInicio: v.dataInicio,
      quantidadeOcorrencias: quantidade,
      horario: v.horario,
      horarioFim: v.horarioFim || undefined,
      local: v.local,
      publico: v.publico
    });
    this.serieForm.reset({ natureza: 'campanha', tema: '', pregadores: '', tipoId: 'tp-celebracao', recorrenciaTipo: 'diaria', diaSemana: 5, dataInicio: MOCK_TODAY, quantidade: '', horario: '19:30', horarioFim: '21:00', publico: 'Geral', local: 'Igreja' });
  }

  submitRemanejar(event: EventItem): void {
    if (this.remanejarForm.invalid) return;
    const { novaData, novoHorario } = this.remanejarForm.getRawValue();
    this.agenda.remanejarEvento(event.id, novaData, novoHorario);
    this.remanejarAberto.set(false);
    this.selected.set(null);
  }

  submitGradeItem(): void {
    if (this.gradeForm.invalid) {
      this.gradeForm.markAllAsTouched();
      return;
    }
    const v = this.gradeForm.getRawValue();
    const recorrencia =
      v.recorrenciaTipo === 'semanal' ? { tipo: 'semanal' as const, diaSemana: Number(v.diaSemana) } :
      v.recorrenciaTipo === 'mensal-posicao' ? { tipo: 'mensal-posicao' as const, posicao: Number(v.posicao) as 1 | 2 | 3 | 4, diaSemana: Number(v.diaSemana) } :
      v.recorrenciaTipo === 'mensal-dia' ? { tipo: 'mensal-dia' as const, diaMes: Number(v.diaMes) } :
      { tipo: 'diaria' as const };
    const dados = {
      tipoId: v.tipoId,
      titulo: v.titulo,
      recorrencia,
      horario: v.horario,
      horarioFim: v.horarioFim || undefined,
      local: v.local,
      publico: v.publico
    };
    const editando = this.gradeEditandoId();
    if (editando) {
      this.agenda.editarItemGrade(editando, dados);
    } else {
      this.agenda.criarItemGrade({ ...dados, unidadeId: this.context.unitId(), vigenciaInicio: MOCK_TODAY });
    }
    this.cancelarEdicaoGrade();
  }
  readonly form = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] }),
    data: new FormControl('2026-12-13', { nonNullable: true, validators: [Validators.required] }),
    dataFim: new FormControl('', { nonNullable: true }),
    horario: new FormControl('19:00', { nonNullable: true, validators: [Validators.required] }),
    horarioFim: new FormControl('21:00', { nonNullable: true }),
    anfitriaoUnidadeId: new FormControl('', { nonNullable: true }),
    departamentoId: new FormControl('', { nonNullable: true }),
    tipoId: new FormControl('tp-celebracao', { nonNullable: true, validators: [Validators.required] }),
    local: new FormControl('Igreja', { nonNullable: true, validators: [Validators.required] }),
    publico: new FormControl('Geral', { nonNullable: true, validators: [Validators.required] })
  });

  readonly monthEvents = computed(() => {
    const [year, month] = this.anoMes().split('-').map(Number);
    const monthStart = `${this.anoMes()}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const monthEnd = `${this.anoMes()}-${String(lastDay).padStart(2, '0')}`;
    return this.agenda.events()
      .filter(event => event.data <= monthEnd && this.endDateOf(event) >= monthStart)
      .slice().sort((a, b) => a.data.localeCompare(b.data) || a.horario.localeCompare(b.horario));
  });

  readonly monthLabel = computed(() => {
    const [year, month] = this.anoMes().split('-').map(Number);
    const label = `${MONTH_NAMES[month - 1]} de ${year}`;
    return label.charAt(0).toUpperCase() + label.slice(1);
  });

  readonly weeks = computed<CalendarCell[]>(() => {
    const [year, month] = this.anoMes().split('-').map(Number);
    const first = new Date(year, month - 1, 1);
    const startOffset = first.getDay();
    const cells: CalendarCell[] = [];
    const byDate = new Map<string, CellEvent[]>();
    for (const event of this.agenda.events()) {
      for (const iso of this.eventDates(event)) {
        byDate.set(iso, [...(byDate.get(iso) ?? []), { item: event, continuacao: iso !== event.data }]);
      }
    }
    const totalCells = 42;
    for (let i = 0; i < totalCells; i++) {
      const date = new Date(year, month - 1, 1 - startOffset + i);
      const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      cells.push({
        data: iso,
        dia: date.getDate(),
        inMonth: date.getMonth() === month - 1,
        eventos: byDate.get(iso) ?? []
      });
    }
    return cells;
  });

  endDateOf(event: EventItem): string {
    return event.dataFim && event.dataFim > event.data ? event.dataFim : event.data;
  }

  private eventDates(event: EventItem): string[] {
    const dates: string[] = [];
    const cursor = new Date(event.data + 'T00:00:00');
    const endIso = this.endDateOf(event);
    const maxDays = 14;
    for (let i = 0; i < maxDays; i++) {
      const iso = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`;
      if (iso > endIso) break;
      dates.push(iso);
      if (iso === endIso) break;
      cursor.setDate(cursor.getDate() + 1);
    }
    return dates;
  }

  shiftMonth(delta: number): void {
    const [year, month] = this.anoMes().split('-').map(Number);
    const date = new Date(year, month - 1 + delta, 1);
    this.anoMes.set(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  }

  conflitosDo(event: EventItem): EventItem[] {
    if (event.status !== 'agendado') return [];
    const a = this.intervaloDo(event);
    return this.agenda.events().filter(outro => {
      if (outro.id === event.id || outro.status !== 'agendado') return false;
      if (outro.local.trim().toLowerCase() !== event.local.trim().toLowerCase()) return false;
      const b = this.intervaloDo(outro);
      return a.inicio < b.fim && b.inicio < a.fim;
    });
  }

  private intervaloDo(event: EventItem): { inicio: string; fim: string } {
    return {
      inicio: `${event.data}T${event.horario}`,
      fim: `${this.endDateOf(event)}T${event.horarioFim ?? '23:59'}`
    };
  }

  scalesOf(event: EventItem) {
    return this.escalas.scales().filter(scale => scale.eventoId === event.id);
  }

  submitEvent(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    const dataFim = values.dataFim || values.data;
    const terminoInvalido = dataFim < values.data || (dataFim === values.data && values.horarioFim <= values.horario);
    if (terminoInvalido) {
      this.form.controls.horarioFim.setErrors({ terminoInvalido: true });
      return;
    }
    this.form.controls.horarioFim.setErrors(null);
    this.agenda.createEvent({
      ...values,
      dataFim: values.dataFim || undefined,
      anfitriaoUnidadeId: values.anfitriaoUnidadeId || undefined,
      departamentoId: values.departamentoId || undefined
    });
    this.anoMes.set(values.data.slice(0, 7));
    this.newOpen.set(false);
    this.form.reset({ titulo: '', unidadeId: this.context.unitId(), data: '2026-12-13', dataFim: '', horario: '19:00', horarioFim: '21:00', anfitriaoUnidadeId: '', departamentoId: '', tipoId: 'tp-celebracao', local: 'Igreja', publico: 'Geral' });
  }
}
