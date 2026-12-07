import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AgendaRepository } from '../../core/data/agenda.repository';
import { EscalasRepository } from '../../core/data/escalas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { DEPARTMENTS, EventItem, ItemGrade, PresetGrade, SerieProgramacao } from '../../core/models';
import { MOCK_TODAY } from '../../core/clock';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { pluralizar } from '../../shared/plural';
import { LucideChevronLeft, LucideChevronRight, LucideDynamicIcon } from '@lucide/angular';

interface CellEvent {
  item: EventItem;
  continuacao: boolean;
}

interface CalendarDisplayEvent extends CellEvent {
  quantidade: number;
}

interface CalendarCell {
  data: string;
  dia: number;
  inMonth: boolean;
  eventos: CellEvent[];
  eventosVisiveis: CalendarDisplayEvent[];
  eventosOcultos: number;
}

type PresetItemForm = FormGroup<{
  incluir: FormControl<boolean>;
  titulo: FormControl<string>;
  horario: FormControl<string>;
  horarioFim: FormControl<string>;
  publico: FormControl<string>;
}>;

const MONTH_NAMES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const MAX_EVENTOS_VISIVEIS = 3;

@Component({
  selector: 'app-agenda-page',
  imports: [DatePipe, RouterLink, ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoButtonComponent, KoStatusIndicatorComponent, KoPageHeaderComponent, LucideDynamicIcon],
  template: `
    <ko-page-header title="Agenda">
      <ko-button label="Grade de programação" appearance="text" size="small" (clicked)="gradeOpen.set(true)" />
      @if (podeGerirGrade()) {
        <ko-button label="Campanhas e propósitos" appearance="text" size="small" (clicked)="seriesOpen.set(true)" />
        <ko-button label="Novo evento" icon="pi pi-plus" size="small" (clicked)="newOpen.set(true)" />
      }
    </ko-page-header>


    <section class="panel calendar-panel">
      <header class="panel__header">
        <div class="cal-nav">
          <button type="button" class="cal-nav-button" (click)="shiftMonth(-1)" aria-label="Mês anterior">
            <svg [lucideIcon]="chevronLeftIcon" [size]="15" [strokeWidth]="2" aria-hidden="true"></svg>
          </button>
          <h2 class="cal-title">{{ monthLabel() }}</h2>
          <button type="button" class="cal-nav-button" (click)="shiftMonth(1)" aria-label="Próximo mês">
            <svg [lucideIcon]="chevronRightIcon" [size]="15" [strokeWidth]="2" aria-hidden="true"></svg>
          </button>
        </div>
        <span class="cal-count muted">
          <span class="cal-count__number">{{ monthEvents().length }}</span>
          <span>{{ pluralizar(monthEvents().length, 'evento', 'eventos') }}<span class="cal-count__period"> neste mês</span></span>
        </span>
      </header>

      <div class="cal-grid cal-grid--head">
        @for (dow of ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']; track dow) { <span>{{ dow }}</span> }
      </div>
      <div class="cal-grid cal-grid--body">
        @for (cell of weeks(); track cell.data) {
          <div class="cal-cell" [animate.enter]="monthDirection() === 1 ? 'ko-enter-slide-left' : 'ko-enter-slide-right'" [class.cal-cell--out]="!cell.inMonth" [class.cal-cell--today]="cell.data === today">
            <div class="cal-cell-heading">
              <span class="cal-day">{{ cell.dia }}</span>
              @if (cell.eventosOcultos > 0) {
                <button type="button" class="cal-overflow" (click)="openDay(cell)" [attr.aria-label]="'Ver todos os eventos do dia ' + (cell.data | date:'dd/MM')" [title]="cell.eventosOcultos === 1 ? '1 evento adicional' : cell.eventosOcultos + ' eventos adicionais'">+{{ cell.eventosOcultos }}</button>
              }
            </div>
            @for (cellEvent of cell.eventosVisiveis; track cellEvent.item.id) {
              <button type="button" class="cal-event" [class.cal-event--continuation]="cellEvent.continuacao" [class.cal-event--cancelado]="cellEvent.item.status === 'cancelado'" [class.cal-event--remanejado]="cellEvent.item.status === 'remanejado'" [title]="eventChipTitle(cellEvent)" [attr.aria-label]="eventChipAria(cellEvent)" (click)="openCellEvent(cell, cellEvent)">
                @if (cellEvent.continuacao) { <span class="cal-event-time meta">cont.</span> } @else { <span class="cal-event-time meta">{{ cellEvent.item.horario }}</span> }
                <span class="cal-event-title">{{ cellEvent.item.titulo }}@if (cellEvent.item.status === 'cancelado') { <small> · cancelado</small> }@if (cellEvent.item.status === 'remanejado') { <small> · remanejado</small> }</span>
                @if (cellEvent.quantidade > 1) { <span class="cal-event-count" aria-hidden="true">×{{ cellEvent.quantidade }}</span> }
              </button>
            }
          </div>
        }
      </div>
      <div class="cal-listview">
        @for (event of monthEvents(); track event.id) {
          <button type="button" class="cal-listitem" [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'" (click)="openEvent(event)">
            <span class="cal-listitem-date meta">{{ event.data | date:'dd/MM' }}</span>
            <span class="cal-listitem-time meta">{{ event.horario }}</span>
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

    <ko-dialog [header]="selectedDayLabel()" [visible]="selectedDay() !== null" (visibleChange)="!$event && selectedDay.set(null)" size="md">
      @if (selectedDay(); as day) {
        <div class="day-events">
          @for (cellEvent of day.eventos; track cellEvent.item.id) {
            <button type="button" class="day-event" (click)="openEventFromDay(cellEvent.item)">
              <span class="day-event-time meta">{{ cellEvent.continuacao ? 'cont.' : cellEvent.item.horario }}</span>
              <span class="day-event-copy">
                <strong>{{ cellEvent.item.titulo }}@if (cellEvent.item.status === 'cancelado') { <small> · cancelado</small> }@if (cellEvent.item.status === 'remanejado') { <small> · remanejado</small> }</strong>
                <small>{{ dayEventContext(cellEvent.item) }}</small>
              </span>
            </button>
          }
        </div>
      }
    </ko-dialog>

    <ko-dialog header="Detalhe do evento" [visible]="selected() !== null" (visibleChange)="!$event && selected.set(null)" size="lg">
      @if (selected(); as event) {
        <div class="form-grid">
          <p><strong>Evento</strong><br>{{ event.titulo }}</p>
          <p><strong>Data</strong><br><span class="meta">{{ event.data | date:'dd/MM/yyyy' }} · {{ event.horario }}@if (event.horarioFim) { — @if (event.dataFim && event.dataFim !== event.data) { {{ event.dataFim | date:'dd/MM/yyyy' }} · }{{ event.horarioFim }} }</span></p>
          <p><strong>Organizador</strong><br>{{ base.unitName(event.unidadeId) }}</p>
          <p><strong>Anfitrião</strong><br>{{ base.unitName(event.anfitriaoUnidadeId ?? event.unidadeId) }}</p>
          <p><strong>Público / status</strong><br>{{ event.publico }} · <ko-status-indicator [label]="eventStatusLabel(event.status)" [status]="event.status" /></p>
          <p><strong>Tipo / origem</strong><br>{{ tipoNome(event.tipoId) }} · {{ origemLabel(event) }}</p>
          @if (event.pregadores) { <p class="form-wide"><strong>Pregação</strong><br>{{ event.pregadores }}</p> }
          @if (event.observacao) { <p class="form-wide"><strong>Observação</strong><br>{{ event.observacao }}</p> }
          @if (event.status === 'remanejado' && event.remanejadaParaId) { <p class="form-wide"><strong>Remanejada</strong><br>Esta ocorrência foi remanejada; a programação regular da grade permanece inalterada.</p> }
          <p><strong>Departamento</strong><br>{{ base.departmentName(event.departamentoId) }}</p>
          <p class="form-wide"><strong>Local</strong><br>{{ event.local }}</p>
          @if (conflitosDo(event).length > 0) {
            <p class="form-wide conflito"><strong>Possível conflito de agenda</strong><br>
            Há {{ conflitosDo(event).length === 1 ? '1 programação' : conflitosDo(event).length + ' programações' }} no mesmo local e horário aproximado: @for (conflito of conflitosDo(event); track conflito.id; let last = $last) { {{ conflito.titulo }}{{ last ? '' : ', ' }} }. Nada é bloqueado — a igreja decide.</p>
          }
        </div>

        <section class="event-section">
          <h3>Escalas vinculadas</h3>
          @for (scale of scalesOf(event); track scale.id) {
            <p class="event-line">
              {{ scale.funcao }} — {{ scale.pessoa }}
              <ko-status-indicator [label]="scaleStatusLabel(scale.status)" [status]="scale.status" />
            </p>
          } @empty {
            <p class="muted">Nenhuma escala vinculada a este evento.</p>
          }
          <p class="muted"><a routerLink="/gestao/escalas">Abrir escalas</a> para confirmar ou substituir participantes.</p>
          @if (context.can('agenda:gerir')) {
            <div class="detail-actions">
              @if (event.status === 'agendado') {
                <ko-button label="Remanejar esta ocorrência" appearance="text" size="small" (clicked)="remanejarAberto.set(!remanejarAberto())" />
              }
              <ko-button label="Cancelar evento" appearance="text" severity="danger" size="small" [disabled]="event.status !== 'agendado'" (clicked)="agenda.cancelEvent(event.id); selected.set(null)" />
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
    </ko-dialog>


    <ko-dialog header="Grade de programação" [(visible)]="gradeOpen" size="xl">
      <p class="muted">A grade expressa o ritmo normal da igreja — sem datas absolutas. Ocorrências são geradas no horizonte; exceções (cancelar ou remanejar uma data) não quebram a recorrência.</p>

      <section class="event-section">
        <h3>Itens da grade</h3>
        @for (item of agenda.grade(); track item.id) {
          <div class="grade-item">
            <div class="grade-item-info">
              <strong>{{ item.titulo }}</strong>
              <span class="muted">{{ recorrenciaLabel(item) }} · {{ item.horario }}@if (item.horarioFim) {–{{ item.horarioFim }} } · {{ tipoNome(item.tipoId) }}</span>
            </div>
            <ko-status-indicator [label]="gradeStatusLabel(item.status)" [status]="item.status" />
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
              <span class="muted">{{ preset.itens.length === 1 ? '1 item' : preset.itens.length + ' itens' }}: @for (pi of preset.itens; track pi.titulo; let last = $last) { {{ pi.titulo }}{{ last ? '' : ', ' }} }</span>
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
        <form #gradeFormRef [formGroup]="gradeForm" (ngSubmit)="submitGradeItem()" class="form-grid">
          <div class="field form-wide"><label for="gi-titulo">Título</label><input id="gi-titulo" formControlName="titulo" autocomplete="off" /></div>
          <div class="field"><label for="gi-tipo">Tipo</label><p-select inputId="gi-tipo" [options]="agenda.tiposProgramacao()" optionLabel="nome" optionValue="id" formControlName="tipoId" appendTo="body" /></div>
          <div class="field"><label for="gi-rec">Recorrência</label><p-select inputId="gi-rec" [options]="recorrenciaGradeOpcoes" optionLabel="label" optionValue="value" formControlName="recorrenciaTipo" appendTo="body" /></div>
          @if (gradeForm.controls.recorrenciaTipo.value !== 'diaria' && gradeForm.controls.recorrenciaTipo.value !== 'mensal-dia') {
            <div class="field"><label for="gi-dow">Dia da semana</label><p-select inputId="gi-dow" [options]="diasSemana" optionLabel="label" optionValue="value" formControlName="diaSemana" appendTo="body" /></div>
          }
          @if (gradeForm.controls.recorrenciaTipo.value === 'mensal-posicao') {
            <div class="field"><label for="gi-pos">Posição no mês</label><p-select inputId="gi-pos" [options]="posicaoOpcoes" optionLabel="label" optionValue="value" formControlName="posicao" appendTo="body" /></div>
          }
          @if (gradeForm.controls.recorrenciaTipo.value === 'mensal-dia') {
            <div class="field"><label for="gi-dm">Dia do mês</label><input id="gi-dm" type="number" min="1" max="31" formControlName="diaMes" /></div>
          }
          <div class="field"><label for="gi-hora">Horário</label><input id="gi-hora" type="time" formControlName="horario" /></div>
          <div class="field"><label for="gi-fim">Término</label><input id="gi-fim" type="time" formControlName="horarioFim" /></div>
          <div class="field"><label for="gi-publico">Público</label><p-select inputId="gi-publico" [options]="publicoOpcoes" formControlName="publico" appendTo="body" /></div>
          <div class="field form-wide"><label for="gi-local">Local</label><input id="gi-local" formControlName="local" autocomplete="off" /></div>
          <div class="form-wide grade-form-actions">
            @if (gradeEditandoId()) {
              <ko-button label="Cancelar edição" appearance="text" type="button" (clicked)="cancelarEdicaoGrade()" />
            }
          </div>
        </form>
        <ng-template koDialogActions>
          <ko-button [label]="gradeEditandoId() ? 'Salvar alterações' : 'Adicionar à grade'" [disabled]="gradeForm.invalid" (clicked)="gradeFormRef.requestSubmit()" />
        </ng-template>
        }
      </section>
    </ko-dialog>


    <ko-dialog header="Campanhas e propósitos" [(visible)]="seriesOpen" size="xl">
      <p class="muted">Séries temáticas não entram na grade permanente: têm início, tema e pregadores, com quantidade prevista ou duração indefinida. No mock, ocorrências são materializadas no mesmo horizonte de demonstração da grade.</p>

      <section class="event-section">
        <h3>Séries da igreja</h3>
        @for (serie of agenda.series(); track serie.id) {
          <div class="grade-item">
            <div class="grade-item-info">
              <strong>{{ naturezaSerieLabel(serie) }} — {{ serie.tema }}</strong>
              <span class="muted">{{ recorrenciaLabel(serie) }} · início {{ serie.dataInicio | date:'dd/MM/yyyy' }} · {{ serie.quantidadeOcorrencias ? (serie.quantidadeOcorrencias === 1 ? '1 ocorrência prevista' : serie.quantidadeOcorrencias + ' ocorrências previstas') : 'sem quantidade final definida' }}@if (serie.pregadores) { · {{ serie.pregadores }} }</span>
            </div>
            <ko-status-indicator [label]="serieStatusLabel(serie.status)" [status]="serie.status" />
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
        <form #serieFormRef [formGroup]="serieForm" (ngSubmit)="submitSerie()" class="form-grid">
          <div class="field"><label for="sr-natureza">Natureza</label><p-select inputId="sr-natureza" [options]="naturezaOpcoes" optionLabel="label" optionValue="value" formControlName="natureza" appendTo="body" /></div>
          <div class="field form-wide"><label for="sr-tema">Tema</label><input id="sr-tema" formControlName="tema" autocomplete="off" placeholder="Ex.: 12 dias para 12 meses de vitória" /></div>
          <div class="field form-wide"><label for="sr-pregadores">Pregadores</label><input id="sr-pregadores" formControlName="pregadores" autocomplete="off" placeholder="Nome de exibição; convidado externo não exige conta" /></div>
          <div class="field"><label for="sr-tipo">Tipo</label><p-select inputId="sr-tipo" [options]="agenda.tiposProgramacao()" optionLabel="nome" optionValue="id" formControlName="tipoId" appendTo="body" /></div>
          <div class="field"><label for="sr-rec">Recorrência</label><p-select inputId="sr-rec" [options]="recorrenciaSerieOpcoes" optionLabel="label" optionValue="value" formControlName="recorrenciaTipo" appendTo="body" /></div>
          @if (serieForm.controls.recorrenciaTipo.value === 'semanal') {
            <div class="field"><label for="sr-dow">Dia da semana</label><p-select inputId="sr-dow" [options]="diasSemana" optionLabel="label" optionValue="value" formControlName="diaSemana" appendTo="body" /></div>
          }
          <div class="field"><label for="sr-inicio">Início</label><input id="sr-inicio" type="date" formControlName="dataInicio" /></div>
          <div class="field"><label for="sr-quantidade">Quantidade</label><input id="sr-quantidade" type="number" min="1" formControlName="quantidade" placeholder="Vazio = indefinida" /></div>
          <div class="field"><label for="sr-hora">Horário</label><input id="sr-hora" type="time" formControlName="horario" /></div>
          <div class="field"><label for="sr-fim">Término</label><input id="sr-fim" type="time" formControlName="horarioFim" /></div>
          <div class="field"><label for="sr-publico">Público</label><p-select inputId="sr-publico" [options]="publicoOpcoes" formControlName="publico" appendTo="body" /></div>
          <div class="field form-wide"><label for="sr-local">Local</label><input id="sr-local" formControlName="local" autocomplete="off" /></div>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Criar série" [disabled]="serieForm.invalid" (clicked)="serieFormRef.requestSubmit()" />
        </ng-template>
      </section>
    </ko-dialog>

    <ko-dialog [header]="'Aplicar preset — ' + (presetSelecionado()?.nome ?? '')" [visible]="presetSelecionado() !== null" (visibleChange)="!$event && presetSelecionado.set(null)" size="xl">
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
              <div class="field"><label [for]="'pi-publico-' + index">Público</label><p-select [inputId]="'pi-publico-' + index" [options]="publicoOpcoes" formControlName="publico" appendTo="body" /></div>
            </div>
          </section>
        }
        <ng-template koDialogActions>
          <ko-button label="Aplicar cópia local" type="button" (clicked)="aplicarPresetEditado()" />
        </ng-template>
      }
    </ko-dialog>

    <ko-dialog header="Novo evento" [(visible)]="newOpen" size="lg">
      <form #eventoFormRef [formGroup]="form" (ngSubmit)="submitEvent()" class="form-grid">
        <div class="field form-wide"><label for="ev-title">Título</label><input id="ev-title" formControlName="titulo" autocomplete="off" />
          @if (form.controls.titulo.touched && form.controls.titulo.invalid) { <small class="field-error">Informe um título com ao menos 4 caracteres.</small> }
        </div>
        <div class="field"><label for="ev-date">Data</label><input id="ev-date" type="date" formControlName="data" /></div>
        <div class="field"><label for="ev-time">Horário</label><input id="ev-time" type="time" formControlName="horario" /></div>
        <div class="field"><label for="ev-end">Término</label><input id="ev-end" type="time" formControlName="horarioFim" />
          @if (form.controls.horarioFim.hasError('terminoInvalido')) { <small class="field-error">Informe um término posterior ou uma data final para evento atravessando a meia-noite.</small> }
        </div>
        <div class="field"><label for="ev-end-date">Data final</label><input id="ev-end-date" type="date" formControlName="dataFim" /></div>
        <div class="field"><label for="ev-unit">Organizador</label><p-select inputId="ev-unit" [options]="context.allowedUnits()" optionLabel="nome" optionValue="id" formControlName="unidadeId" appendTo="body" /></div>
        <div class="field"><label for="ev-host">Anfitrião</label><p-select inputId="ev-host" [options]="anfitriaoOpcoes()" optionLabel="label" optionValue="value" formControlName="anfitriaoUnidadeId" appendTo="body" /></div>
        <div class="field"><label for="ev-public">Público</label><p-select inputId="ev-public" [options]="publicoOpcoes" formControlName="publico" appendTo="body" /></div>
        <div class="field"><label for="ev-dept">Departamento</label><p-select inputId="ev-dept" [options]="departamentoOpcoes" optionLabel="label" optionValue="value" formControlName="departamentoId" appendTo="body" /></div>
        <div class="field"><label for="ev-tipo">Tipo</label><p-select inputId="ev-tipo" [options]="agenda.tiposProgramacao()" optionLabel="nome" optionValue="id" formControlName="tipoId" appendTo="body" /></div>
        <div class="field form-wide"><label for="ev-local">Local</label><input id="ev-local" formControlName="local" autocomplete="off" /></div>
        <p class="muted form-wide">Para vigílias ou eventos que atravessam a meia-noite, informe a data final.</p>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Cadastrar evento" [disabled]="form.invalid" (clicked)="eventoFormRef.requestSubmit()" />
        </ng-template>
    </ko-dialog>
  `,
  styles: [`
    .calendar-panel{margin-bottom:var(--space-4);container-type:inline-size;container-name:agenda-calendar}
    .cal-nav{display:flex;align-items:center;min-width:0;gap:6px}
    .cal-nav-button{display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:var(--radius-button);background:transparent;color:var(--color-text-secondary);cursor:pointer;flex:0 0 auto;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard),transform var(--motion-duration-instant) var(--motion-ease-standard)}
    .cal-nav-button svg{display:block}
    @media (hover:hover) and (pointer:fine){
      .cal-nav-button:hover{background:var(--shell-control-hover);color:var(--color-brand-primary-strong)}
    }
    .cal-nav-button:active{transform:translateY(var(--motion-distance-xs))}
    .cal-nav-button:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px}
    .cal-title{margin:0;min-width:11rem;color:var(--color-brand-primary-strong);font-family:var(--font-family-display);font-size:15px;font-weight:600;letter-spacing:-0.014em;line-height:1.3;text-align:center}
    .cal-count{display:inline-flex;align-items:baseline;gap:4px;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;line-height:1.2;white-space:nowrap}
    .cal-count__number{color:var(--color-text-primary);font-weight:700}
    .cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--hairline)}
    .cal-grid--body{grid-auto-rows:minmax(100px,auto)}
    .cal-grid--head{padding:4px 0 6px;border-bottom:1px solid var(--hairline);background:transparent}
    .cal-grid--head span{padding:0 6px;color:var(--color-text-tertiary);font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.045em;line-height:1.2}
    .cal-cell{min-width:0;background:var(--color-surface-canvas);padding:5px 6px;display:flex;flex-direction:column;gap:2px}
    .cal-cell--out{background:color-mix(in srgb, var(--color-surface-muted) 42%, var(--color-surface-canvas))}
    .cal-cell--out .cal-day{color:var(--color-text-secondary);font-weight:600}
    .cal-cell--out .cal-event{border-color:var(--hairline);background:color-mix(in srgb, var(--color-surface-canvas) 52%, var(--color-surface-muted));color:var(--color-text-secondary)}
    .cal-cell--out .cal-event-time{color:var(--color-text-secondary)}
    .cal-cell-heading{display:flex;align-items:center;justify-content:space-between;min-height:22px;gap:4px;flex:0 0 auto}
    .cal-cell--today .cal-day{background:var(--color-brand-primary);color:var(--color-text-inverse)}
    .cal-day{width:22px;height:22px;display:grid;place-items:center;border-radius:50%;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1;flex:0 0 auto}
    .cal-overflow{height:20px;min-width:24px;padding:0 5px;border:0;border-radius:5px;background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:10px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),color var(--motion-duration-fast) var(--motion-ease-standard)}
    .cal-overflow:hover,.cal-overflow:focus-visible{background:var(--accent-softer);color:var(--color-brand-primary-strong)}
    .cal-overflow:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .cal-event{display:flex;align-items:center;width:100%;min-width:0;height:20px;padding:0 5px;gap:5px;border:1px solid color-mix(in srgb, var(--color-brand-primary) 6%, var(--color-border-subtle));border-radius:5px;background:color-mix(in srgb, var(--color-brand-primary) 3.5%, var(--color-surface-canvas));color:var(--color-text-primary);font-size:11px;font-weight:600;text-align:left;cursor:pointer;line-height:1;overflow:hidden;white-space:nowrap}
    .cal-event:hover{border-color:color-mix(in srgb, var(--color-brand-primary) 16%, var(--color-border-subtle));background:color-mix(in srgb, var(--color-brand-primary) 7%, var(--color-surface-canvas))}
    .cal-event--continuation{border-color:var(--hairline);background:color-mix(in srgb, var(--color-surface-muted) 52%, var(--color-surface-canvas));color:var(--color-text-secondary)}
    .cal-event--cancelado{color:var(--color-text-secondary)}
    .cal-event--cancelado .cal-event-title{text-decoration:line-through;text-decoration-thickness:1px}
    .cal-event:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .cal-event-time{color:var(--color-brand-primary);font-size:10px;font-weight:700;line-height:1;flex:0 0 auto}
    .cal-event-title{min-width:0;overflow:hidden;color:inherit;font-size:11px;line-height:1.2;text-overflow:ellipsis;white-space:nowrap;flex:1 1 auto}
    .cal-event-title small{color:var(--color-text-secondary);font-size:10px;font-weight:600}
    .cal-event-count{color:var(--color-text-secondary);font-size:10px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1;flex:0 0 auto}
    .cal-empty{padding:var(--space-4);margin:0}
    .event-section{border-top:1px solid var(--hairline);margin-top:var(--space-3);padding-top:var(--space-3)}
    .event-section h3{margin:0 0 var(--space-2);font-size:13px}
    .event-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;flex-wrap:wrap}
    .grade-item{display:flex;align-items:center;gap:var(--space-3);padding:8px 0;border-bottom:1px solid var(--hairline);flex-wrap:wrap}
    .grade-item:last-child{border-bottom:0}
    .grade-item-info{flex:1;min-width:12rem;display:flex;flex-direction:column;gap:2px;font-size:13px}
    .grade-item-actions{display:flex;gap:2px}
    .detail-actions{display:flex;gap:var(--space-2);flex-wrap:wrap;margin-top:var(--space-2)}
    .grade-form-actions{display:flex;gap:var(--space-2);align-items:center;flex-wrap:wrap}
    .preset-item{border:1px solid var(--color-border-subtle);border-radius:var(--radius-card);padding:var(--space-3);margin:var(--space-3) 0;display:grid;gap:var(--space-3)}
    .preset-item-head{display:flex;justify-content:space-between;gap:var(--space-3);align-items:center;flex-wrap:wrap}
    .preset-check{display:flex;align-items:center;gap:var(--space-2);font-weight:600;font-size:12px}
    .preset-actions{display:flex;justify-content:flex-end;gap:var(--space-2);margin-top:var(--space-3)}
    .conflito{border:1px solid color-mix(in srgb, var(--color-status-warning) 34%, var(--color-border-subtle));background:color-mix(in srgb, var(--color-status-warning) 8%, transparent);padding:var(--space-2) var(--space-3);border-radius:var(--radius-card)}
    .remanejar-form{display:flex;gap:var(--space-3);align-items:end;margin-top:var(--space-3);flex-wrap:wrap}
    .day-events{display:grid;gap:6px}
    .day-event{display:grid;grid-template-columns:42px minmax(0,1fr);gap:3px 10px;align-items:start;width:100%;padding:9px 10px;border:1px solid var(--hairline);border-radius:var(--radius-button);background:var(--color-surface-canvas);text-align:left;cursor:pointer;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard),border-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .day-event:hover,.day-event:focus-visible{border-color:color-mix(in srgb, var(--color-brand-primary) 22%, var(--color-border-subtle));background:var(--accent-softer)}
    .day-event:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px}
    .day-event-time{padding-top:2px;color:var(--color-brand-primary);font-size:11px;line-height:1.2;white-space:nowrap}
    .day-event-copy{display:grid;min-width:0;gap:2px}
    .day-event-copy strong{overflow:hidden;color:var(--color-text-primary);font-size:13px;font-weight:700;line-height:1.35;text-overflow:ellipsis}
    .day-event-copy strong small{color:var(--color-text-secondary);font-size:11px;font-weight:600}
    .day-event-copy > small{overflow:hidden;color:var(--color-text-secondary);font-size:12px;line-height:1.35;text-overflow:ellipsis;white-space:nowrap}
    .cal-listview{display:none}
    @container agenda-calendar (max-width: 560px){
      .panel__header .cal-nav{flex:1 1 auto;justify-content:space-between}
      .panel__header .cal-nav-button{width:44px;height:44px;margin:-6px 0}
      .panel__header .cal-title{min-width:0;font-size:14px}
      .panel__header .cal-count{display:none}
    }
    @container agenda-calendar (max-width: 860px){
      .cal-grid,.cal-grid--head,.cal-empty--grid{display:none}
      .cal-listview{display:flex;flex-direction:column}
      .cal-listitem{display:grid;grid-template-columns:2.75rem 2.75rem minmax(0,1fr);gap:2px 10px;align-items:baseline;width:100%;min-height:56px;border:0;border-bottom:1px solid var(--hairline);background:transparent;padding:10px 14px;text-align:left;font-size:13px;cursor:pointer}
      .cal-listitem:last-child{border-bottom:0}
      .cal-listitem:hover{background:var(--accent-softer)}
      .cal-listitem:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:-2px}
      .cal-listitem-date{font-weight:700}
      .cal-listitem-time{color:var(--color-text-secondary)}
      .cal-listitem-title{min-width:0;font-weight:650;line-height:1.3;grid-column:3}
      .cal-listitem-unit{min-width:0;font-size:11px;line-height:1.3;grid-column:3}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgendaPage {
  private readonly route = inject(ActivatedRoute);
  readonly pluralizar = pluralizar;
  readonly chevronLeftIcon = LucideChevronLeft;
  readonly chevronRightIcon = LucideChevronRight;
  readonly base = inject(GestaoBaseRepository);
  readonly agenda = inject(AgendaRepository);
  readonly escalas = inject(EscalasRepository);
  readonly context = inject(AppContextService);
  readonly today = MOCK_TODAY;
  readonly anoMes = signal('2026-12');
  readonly selected = signal<EventItem | null>(null);
  readonly selectedDay = signal<CalendarCell | null>(null);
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
  readonly publicoOpcoes = ['Geral', 'Membros', 'Liderança', 'Equipe'];
  readonly recorrenciaGradeOpcoes = [
    { value: 'semanal', label: 'Semanal' },
    { value: 'mensal-posicao', label: 'Mensal (posição da semana)' },
    { value: 'mensal-dia', label: 'Mensal (dia do mês)' },
    { value: 'diaria', label: 'Diária' }
  ];
  readonly recorrenciaSerieOpcoes = [
    { value: 'diaria', label: 'Diária' },
    { value: 'semanal', label: 'Semanal' }
  ];
  readonly posicaoOpcoes = [
    { value: 1, label: 'Primeiro(a)' }, { value: 2, label: 'Segundo(a)' },
    { value: 3, label: 'Terceiro(a)' }, { value: 4, label: 'Quarto(a)' }
  ];
  readonly naturezaOpcoes = [
    { value: 'campanha', label: 'Campanha' },
    { value: 'proposito', label: 'Propósito' }
  ];
  readonly departamentoOpcoes = [
    { label: 'Geral / institucional', value: '' },
    ...DEPARTMENTS.map(dep => ({ label: dep.nome, value: dep.id }))
  ];

  readonly anfitriaoOpcoes = computed(() => [
    { label: 'Mesmo do organizador', value: '' },
    ...this.context.allowedUnits().map(unit => ({ label: unit.nome, value: unit.id }))
  ]);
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

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      if (params.get('acao') === 'novo-evento' && this.podeGerirGrade()) this.newOpen.set(true);
    });
  }

  podeGerirGrade(): boolean {
    return this.context.can('agenda:gerir') && this.context.levelId() === 'igreja';
  }

  openEvent(event: EventItem): void {
    this.selected.set(event);
    this.remanejarAberto.set(false);
    this.remanejarForm.patchValue({ novaData: event.data, novoHorario: event.horario });
  }

  openCellEvent(cell: CalendarCell, cellEvent: CalendarDisplayEvent): void {
    if (cellEvent.quantidade > 1) {
      this.openDay(cell);
      return;
    }
    this.openEvent(cellEvent.item);
  }

  eventChipTitle(cellEvent: CalendarDisplayEvent): string {
    if (cellEvent.quantidade > 1) {
      return `${cellEvent.quantidade} ocorrências de ${cellEvent.item.titulo} — ver as igrejas do dia`;
    }
    return `${cellEvent.item.titulo} — ${this.base.unitName(cellEvent.item.unidadeId)}`;
  }

  eventChipAria(cellEvent: CalendarDisplayEvent): string {
    const horario = cellEvent.continuacao ? 'continuação' : cellEvent.item.horario;
    if (cellEvent.quantidade > 1) {
      return `${cellEvent.quantidade} ocorrências de ${cellEvent.item.titulo}, ${horario}. Ver todas as igrejas do dia.`;
    }
    return `${horario}, ${cellEvent.item.titulo}, ${this.base.unitName(cellEvent.item.unidadeId)}`;
  }

  dayEventContext(event: EventItem): string {
    const unidade = this.base.unitName(event.unidadeId);
    return event.local && event.local !== unidade ? `${unidade} · ${event.local}` : unidade;
  }

  openDay(cell: CalendarCell): void {
    this.selectedDay.set(cell);
  }

  openEventFromDay(event: EventItem): void {
    this.selectedDay.set(null);
    this.openEvent(event);
  }

  selectedDayLabel(): string {
    const day = this.selectedDay();
    return day ? this.dayLabel(day.data) : 'Eventos do dia';
  }

  dayLabel(data: string): string {
    const label = new Date(data + 'T12:00:00').toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    return label.charAt(0).toUpperCase() + label.slice(1);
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
    this.agenda.aplicarPresetGrade(preset.id, this.context.homeUnit().id, itens);
    this.presetSelecionado.set(null);
    this.presetForms.set([]);
  }

  eventStatusLabel(status: EventItem['status']): string {
    return status === 'agendado' ? 'Agendado' : status === 'realizado' ? 'Realizado' : status === 'remanejado' ? 'Remanejado' : 'Cancelado';
  }

  scaleStatusLabel(status: 'pendente' | 'confirmada' | 'substituicao' | 'cancelada'): string {
    return status === 'pendente' ? 'Pendente' : status === 'confirmada' ? 'Confirmada' : status === 'substituicao' ? 'Substituída' : 'Cancelada';
  }

  gradeStatusLabel(status: 'ativo' | 'suspenso' | 'encerrado'): string {
    return status === 'ativo' ? 'Ativo' : status === 'suspenso' ? 'Suspenso' : 'Encerrado';
  }

  serieStatusLabel(status: 'ativa' | 'encerrada'): string {
    return status === 'ativa' ? 'Ativa' : 'Encerrada';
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
      unidadeId: this.context.homeUnit().id,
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
      this.agenda.criarItemGrade({ ...dados, unidadeId: this.context.homeUnit().id, vigenciaInicio: MOCK_TODAY });
    }
    this.cancelarEdicaoGrade();
  }
  readonly form = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    unidadeId: new FormControl(this.context.homeUnit().id, { nonNullable: true, validators: [Validators.required] }),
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

  readonly monthDirection = signal(1);

  readonly monthEvents = computed(() => {
    const [year, month] = this.anoMes().split('-').map(Number);
    const monthStart = `${this.anoMes()}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const monthEnd = `${this.anoMes()}-${String(lastDay).padStart(2, '0')}`;
    return this.agenda.events()
      .filter(event => event.data <= monthEnd && this.endDateOf(event) >= monthStart)
      .slice().sort((a, b) => this.compareEvents(a, b));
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
    const eventosOrdenados = this.agenda.events().slice().sort((a, b) => this.compareEvents(a, b));
    for (const event of eventosOrdenados) {
      for (const iso of this.eventDates(event)) {
        byDate.set(iso, [...(byDate.get(iso) ?? []), { item: event, continuacao: iso !== event.data }]);
      }
    }
    const totalCells = 42;
    for (let i = 0; i < totalCells; i++) {
      const date = new Date(year, month - 1, 1 - startOffset + i);
      const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const eventosDoDia = (byDate.get(iso) ?? []).slice().sort((a, b) => this.compareCellEvents(a, b));
      const eventosAgrupados = this.groupCellEvents(eventosDoDia);
      const eventosVisiveis = eventosAgrupados.slice(0, MAX_EVENTOS_VISIVEIS);
      const eventosRepresentados = eventosVisiveis.reduce((total, cellEvent) => total + cellEvent.quantidade, 0);
      cells.push({
        data: iso,
        dia: date.getDate(),
        inMonth: date.getMonth() === month - 1,
        eventos: eventosDoDia,
        eventosVisiveis,
        eventosOcultos: Math.max(0, eventosDoDia.length - eventosRepresentados)
      });
    }
    return cells;
  });

  endDateOf(event: EventItem): string {
    return event.dataFim && event.dataFim > event.data ? event.dataFim : event.data;
  }

  private compareEvents(a: EventItem, b: EventItem): number {
    return a.data.localeCompare(b.data) || a.horario.localeCompare(b.horario) || a.titulo.localeCompare(b.titulo, 'pt-BR');
  }

  private compareCellEvents(a: CellEvent, b: CellEvent): number {
    if (a.continuacao !== b.continuacao) return a.continuacao ? -1 : 1;
    return this.compareEvents(a.item, b.item);
  }

  private groupCellEvents(eventos: CellEvent[]): CalendarDisplayEvent[] {
    const buckets = new Map<string, CellEvent[]>();
    for (const cellEvent of eventos) {
      const item = cellEvent.item;
      const key = [
        item.titulo,
        item.horario,
        item.horarioFim ?? '',
        item.dataFim ?? '',
        item.status,
        item.publico,
        cellEvent.continuacao ? 'continuacao' : 'inicio'
      ].join('|');
      buckets.set(key, [...(buckets.get(key) ?? []), cellEvent]);
    }

    const grouped: CalendarDisplayEvent[] = [];
    for (const bucket of buckets.values()) {
      const units = new Set(bucket.map(cellEvent => cellEvent.item.unidadeId));
      if (bucket.length > 1 && units.size > 1) {
        grouped.push({ ...bucket[0], quantidade: bucket.length });
      } else {
        grouped.push(...bucket.map(cellEvent => ({ ...cellEvent, quantidade: 1 })));
      }
    }
    return grouped;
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
    this.monthDirection.set(delta > 0 ? 1 : -1);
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
    this.form.reset({ titulo: '', unidadeId: this.context.homeUnit().id, data: '2026-12-13', dataFim: '', horario: '19:00', horarioFim: '21:00', anfitriaoUnidadeId: '', departamentoId: '', tipoId: 'tp-celebracao', local: 'Igreja', publico: 'Geral' });
  }
}
