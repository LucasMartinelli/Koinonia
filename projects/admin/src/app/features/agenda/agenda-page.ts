import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { EventItem } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';

interface CalendarCell {
  data: string;
  dia: number;
  inMonth: boolean;
  eventos: EventItem[];
}

const MOCK_TODAY = '2026-12-03';
const MONTH_NAMES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];

@Component({
  selector: 'app-agenda-page',
  imports: [DatePipe, RouterLink, ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent],
  template: `
    <div class="page-header">
      <div><h1>Agenda</h1><p>Calendário fictício da instância: eventos por unidade, visibilidade e escalas vinculadas.</p></div>
      <div class="header-actions"><ko-button label="Novo evento" appearance="outlined" (clicked)="newOpen.set(true)" /></div>
    </div>

    @if (data.lastMutation()) { <div class="notice"><span>{{ data.lastMutation() }}</span><span class="mono">memória</span></div> }

    <section class="panel calendar-panel">
      <header class="panel__header">
        <div class="cal-nav">
          <ko-button label="←" appearance="text" size="small" (clicked)="shiftMonth(-1)" aria-label="Mês anterior" />
          <h2 class="cal-title">{{ monthLabel() }}</h2>
          <ko-button label="→" appearance="text" size="small" (clicked)="shiftMonth(1)" aria-label="Próximo mês" />
        </div>
        <span class="muted">{{ monthEvents().length }} evento(s) fictício(s) no recorte</span>
      </header>

      <div class="cal-grid cal-grid--head">
        @for (dow of ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb']; track dow) { <span>{{ dow }}</span> }
      </div>
      <div class="cal-grid">
        @for (cell of weeks(); track cell.data) {
          <div class="cal-cell" [class.cal-cell--out]="!cell.inMonth" [class.cal-cell--today]="cell.data === today">
            <span class="cal-day">{{ cell.dia }}</span>
            @for (event of cell.eventos; track event.id) {
              <button type="button" class="cal-event" (click)="selected.set(event)">
                <span class="cal-event-time mono">{{ event.horario }}</span> {{ event.titulo }}
              </button>
            }
          </div>
        }
      </div>
      @if (monthEvents().length === 0) {
        <p class="cal-empty muted">Nenhum evento fictício neste mês para o recorte selecionado. Navegue para dezembro/2026 ou crie um evento simulado.</p>
      }
    </section>

    <p-dialog header="Evento — detalhe fictício" [visible]="selected() !== null" (visibleChange)="!$event && selected.set(null)" [modal]="true" [style]="{width: '36rem'}">
      @if (selected(); as event) {
        <div class="form-grid">
          <p><strong>Evento</strong><br>{{ event.titulo }}</p>
          <p><strong>Data</strong><br><span class="mono">{{ event.data | date:'dd/MM/yyyy' }} · {{ event.horario }}</span></p>
          <p><strong>Unidade</strong><br>{{ data.unitName(event.unidadeId) }}</p>
          <p><strong>Público</strong><br>{{ event.publico }}</p>
          <p class="form-wide"><strong>Local</strong><br>{{ event.local }}</p>
        </div>

        <section class="event-section">
          <h3>Escalas vinculadas no recorte</h3>
          @for (scale of scalesOf(event); track scale.id) {
            <p class="event-line">
              <span class="mono">{{ scale.id }}</span> {{ scale.funcao }} — {{ scale.pessoa }}
              <ko-tag [value]="scale.status" [severity]="scale.status === 'confirmada' ? 'success' : scale.status === 'substituicao' ? 'danger' : 'warn'" />
            </p>
          } @empty {
            <p class="muted">Nenhuma escala fictícia vinculada a este evento no recorte.</p>
          }
          <p class="muted"><a routerLink="/gestao/escalas">Abrir escalas</a> para confirmar ou substituir participantes.</p>
        </section>
      }
    </p-dialog>

    <p-dialog header="Novo evento — simulação" [(visible)]="newOpen" [modal]="true" [style]="{width: '36rem'}">
      <form [formGroup]="form" (ngSubmit)="submitEvent()" class="form-grid">
        <div class="field form-wide"><label for="ev-title">Título fictício</label><input id="ev-title" formControlName="titulo" autocomplete="off" />
          @if (form.controls.titulo.touched && form.controls.titulo.invalid) { <small class="field-error">Informe um título com ao menos 4 caracteres.</small> }
        </div>
        <div class="field"><label for="ev-date">Data</label><input id="ev-date" type="date" formControlName="data" /></div>
        <div class="field"><label for="ev-time">Horário</label><input id="ev-time" type="time" formControlName="horario" /></div>
        <div class="field"><label for="ev-unit">Unidade</label><select id="ev-unit" formControlName="unidadeId">@for (unit of context.units; track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }</select></div>
        <div class="field"><label for="ev-public">Público</label><select id="ev-public" formControlName="publico"><option value="Geral">Geral</option><option value="Membros">Membros</option><option value="Liderança">Liderança</option><option value="Equipe">Equipe</option></select></div>
        <div class="field form-wide"><label for="ev-local">Local fictício</label><input id="ev-local" formControlName="local" autocomplete="off" /></div>
        <p class="muted form-wide">Recorrência avançada fica fora do mock; o evento aparece apenas nesta sessão.</p>
        <div class="form-wide"><ko-button label="Simular evento" type="submit" [disabled]="form.invalid" /></div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .calendar-panel{margin-bottom:var(--space-4)}
    .cal-nav{display:flex;align-items:center;gap:var(--space-2)}
    .cal-title{margin:0;font-size:15px;text-transform:capitalize;min-width:11rem;text-align:center}
    .cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--color-border-subtle)}
    .cal-grid--head{background:transparent;padding:0 var(--space-2) var(--space-2)}
    .cal-grid--head span{color:var(--color-text-secondary);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;padding:0 6px}
    .cal-cell{min-height:96px;background:var(--color-surface-canvas);padding:5px 6px;display:flex;flex-direction:column;gap:3px}
    .cal-cell--out{background:var(--color-surface-muted);opacity:.55}
    .cal-cell--today .cal-day{background:var(--color-brand-primary);color:var(--color-text-inverse)}
    .cal-day{align-self:flex-start;min-width:22px;height:22px;display:grid;place-items:center;border-radius:50%;font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
    .cal-event{border:0;border-radius:5px;background:color-mix(in srgb, var(--color-brand-primary) 10%, white);color:var(--color-brand-primary-strong);font-size:11px;font-weight:600;text-align:left;padding:3px 5px;cursor:pointer;line-height:1.25;display:block;width:100%}
    .cal-event:hover{background:color-mix(in srgb, var(--color-brand-primary) 18%, white)}
    .cal-event:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .cal-event-time{font-size:10px;opacity:.75}
    .cal-empty{padding:var(--space-4);margin:0}
    .event-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .event-section h3{margin:0 0 var(--space-2);font-size:13px}
    .event-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;flex-wrap:wrap}
    @media (max-width:700px){.cal-cell{min-height:64px}.cal-event{font-size:10px}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AgendaPage {
  readonly data = inject(GestaoDataRepository);
  readonly context = inject(AppContextService);
  readonly today = MOCK_TODAY;
  readonly anoMes = signal('2026-12');
  readonly selected = signal<EventItem | null>(null);
  readonly newOpen = signal(false);
  readonly form = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] }),
    data: new FormControl('2026-12-13', { nonNullable: true, validators: [Validators.required] }),
    horario: new FormControl('19:00', { nonNullable: true, validators: [Validators.required] }),
    local: new FormControl('Templo fictício', { nonNullable: true, validators: [Validators.required] }),
    publico: new FormControl('Geral', { nonNullable: true, validators: [Validators.required] })
  });

  readonly monthEvents = computed(() =>
    this.data.events().filter(event => event.data.startsWith(this.anoMes()))
      .slice().sort((a, b) => a.data.localeCompare(b.data) || a.horario.localeCompare(b.horario))
  );

  readonly monthLabel = computed(() => {
    const [year, month] = this.anoMes().split('-').map(Number);
    return `${MONTH_NAMES[month - 1]} de ${year}`;
  });

  readonly weeks = computed<CalendarCell[]>(() => {
    const [year, month] = this.anoMes().split('-').map(Number);
    const first = new Date(year, month - 1, 1);
    const startOffset = first.getDay();
    const cells: CalendarCell[] = [];
    const byDate = new Map<string, EventItem[]>();
    for (const event of this.data.events()) {
      byDate.set(event.data, [...(byDate.get(event.data) ?? []), event]);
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

  shiftMonth(delta: number): void {
    const [year, month] = this.anoMes().split('-').map(Number);
    const date = new Date(year, month - 1 + delta, 1);
    this.anoMes.set(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  }

  scalesOf(event: EventItem) {
    return this.data.scales().filter(scale => scale.evento === event.titulo && scale.data === event.data);
  }

  submitEvent(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.data.createEvent(this.form.getRawValue());
    this.anoMes.set(this.form.controls.data.value.slice(0, 7));
    this.newOpen.set(false);
    this.form.reset({ titulo: '', unidadeId: this.context.unitId(), data: '2026-12-13', horario: '19:00', local: 'Templo fictício', publico: 'Geral' });
  }
}
