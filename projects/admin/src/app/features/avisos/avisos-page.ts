import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe, PercentPipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AvisosRepository } from '../../core/data/avisos.repository';
import { GruposRepository } from '../../core/data/grupos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { DEPARTMENTS, NoticeItem, UNITS } from '../../core/models';
import { MOCK_TODAY } from '../../core/clock';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoViewTabsComponent } from '../../shared/components/ko-view-tabs/ko-view-tabs.component';

function subtreeIds(rootId: string): Set<string> {
  const visible = new Set([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const unit of UNITS) {
      if (unit.parentId && visible.has(unit.parentId) && !visible.has(unit.id)) {
        visible.add(unit.id);
        changed = true;
      }
    }
  }
  return visible;
}

const AUDIENCIAS = ['Toda a igreja', 'Liderança', 'Regentes', 'Grupos específicos', 'Departamento'];

@Component({
  selector: 'app-avisos-page',
  imports: [DatePipe, PercentPipe, KoButtonComponent, ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoPageHeaderComponent, KoViewTabsComponent],
  template: `
    <ko-page-header title="Avisos">
      <ko-button label="Novo aviso" icon="pi pi-plus" size="small" (clicked)="newOpen.set(true)" />
    </ko-page-header>
    <ko-view-tabs ariaLabel="Visões por ciência" [tabs]="cienciaTabs()" [value]="cienciaFilter()" (valueChange)="setCienciaFilter($event)" />

    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>Título</th><th>Audiência</th><th>Unidade</th><th>Data</th><th class="num">Destinatários</th><th class="num">Ciência</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (notice of filteredNotices(); track notice.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><strong>{{ notice.titulo }}</strong></td><td>{{ notice.audiencia }}<br><small class="muted">{{ base.departmentName(notice.departamentoId) }}</small></td><td>{{ base.unitName(notice.unidadeId) }}</td><td class="meta">{{ notice.data | date:'dd/MM/yyyy' }}</td>
              <td class="num">{{ destinatarios(notice) }}</td>
              <td class="num"><span class="ciencia" [class.ciencia--baixa]="cienciaExibida(notice) < 50">{{ cienciaExibida(notice) / 100 | percent:'1.0-0' }}</span></td>
              <td class="row-actions">
                <ko-button label="Detalhe" size="small" appearance="text" (clicked)="selected.set(notice)" />
                <ko-button label="Registrar ciência" size="small" appearance="text" [disabled]="notice.ciencia >= 100" (clicked)="avisos.markNoticeRead(notice.id)" />
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted">Nenhum aviso encontrado para este filtro.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <ko-dialog header="Detalhe do aviso" [visible]="selected() !== null" (visibleChange)="selected.set(null)" size="md">
      @if (selected(); as notice) {
        <h3 class="detail-title">{{ notice.titulo }}</h3>
        <p><strong>Audiência:</strong> {{ notice.audiencia }} · <strong>Alcance:</strong> {{ base.unitName(notice.unidadeId) }} e igrejas vinculadas</p>
        <div class="ciencia-bar" aria-label="Percentual de ciência"><span [style.width.%]="cienciaExibida(notice)"></span></div>
        <p class="muted">{{ cienciaExibida(notice) / 100 | percent:'1.0-0' }} de ciência entre {{ destinatarios(notice) }} destinatários.</p>
        @if (notice.audiencia !== 'Toda a igreja') {
          <div class="event-section">
            <h3>Quem já tomou ciência</h3>
            @for (row of cienciaIndividual(notice); track row.pessoaId) {
              <p class="event-line">
                @if (row.data) {
                  <span class="ciencia-ok">✓</span> {{ row.nome }} <span class="muted meta">· {{ row.data | date:'dd/MM/yyyy' }}</span>
                } @else {
                  <span class="ciencia-pendente">○</span> <span class="muted">{{ row.nome }} — pendente</span>
                }
              </p>
            } @empty {
              <p class="muted">Nenhum destinatário resolvido para esta audiência.</p>
            }
          </div>
        } @else {
          <div class="event-section">
            <h3>Ciência por unidade</h3>
            @for (row of cienciaPorUnidade(notice); track row.unidadeId) {
              <p class="event-line"><strong>{{ base.unitName(row.unidadeId) }}</strong> — {{ row.ciencia / 100 | percent:'1.0-0' }} <span class="muted">({{ row.pessoas }} pessoas)</span></p>
            }
          </div>
          <p class="muted">Aviso a toda a igreja: ciência acompanhada de forma consolidada; a individual vale para audiências dirigidas.</p>
        }
      }
    </ko-dialog>

    <ko-dialog header="Novo aviso" [(visible)]="newOpen" size="md">
      <form #avisoForm [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
        <div class="field form-wide"><label for="av-title">Título do aviso</label><input id="av-title" formControlName="titulo" autocomplete="off" />
          @if (form.controls.titulo.touched && form.controls.titulo.invalid) { <small class="field-error">Informe ao menos 5 caracteres.</small> }
        </div>
        <div class="field"><label for="av-aud">Audiência</label><p-select inputId="av-aud" [options]="audiencias()" formControlName="audiencia" appendTo="body" /></div>
        <div class="field"><label for="av-unit">Unidade de alcance</label><p-select inputId="av-unit" [options]="context.allowedUnits()" optionLabel="nome" optionValue="id" formControlName="unidadeId" appendTo="body" /></div>
        @if (departamental(); as depFixo) {
          <div class="field"><span class="field-label">Departamento</span><input type="text" [value]="nomeDepartamento(depFixo)" disabled aria-label="Departamento" />
            <small class="muted">A liderança departamental avisa dentro do próprio departamento.</small>
          </div>
        } @else {
          <div class="field"><label for="av-dep">Departamento</label><p-select inputId="av-dep" [options]="departamentoOpcoes" optionLabel="label" optionValue="value" formControlName="departamentoId" appendTo="body" />
            @if (form.controls.departamentoId.touched && form.controls.departamentoId.invalid) { <small class="field-error">Escolha o departamento destinatário do aviso.</small> }
          </div>
        }
        @if (form.controls.audiencia.value === 'Grupos específicos') {
          <div class="field form-wide">
            <span class="field-label">Grupos destinatários</span>
            <div class="grupo-checks">
              @for (grupo of gruposDaUnidade(); track grupo.id) {
                <label class="grupo-check"><input type="checkbox" [checked]="grupoSelecionado(grupo.id)" (change)="toggleGrupo(grupo.id)" /> {{ grupo.nome }}</label>
              } @empty {
                <small class="muted">Nenhum grupo nesta unidade.</small>
              }
            </div>
            @if (grupoIds().length === 0) { <small class="field-error">Escolha ao menos um grupo.</small> }
          </div>
        }
        <div class="field"><label for="av-date">Data de publicação</label><input id="av-date" type="date" formControlName="data" /></div>
        <p class="muted form-wide">O aviso alcança a audiência escolhida na unidade e nas igrejas vinculadas; a ciência começa em 0%.</p>
        </form>
      <ng-template koDialogActions>
        <ko-button label="Publicar aviso" [disabled]="form.invalid || (form.controls.audiencia.value === 'Grupos específicos' && grupoIds().length === 0)" (clicked)="avisoForm.requestSubmit()" />
      </ng-template>
    </ko-dialog>
  `,
  styles: [`
    .chip{border:1px solid var(--color-border-subtle);background:var(--color-surface-canvas);border-radius:var(--radius-button);padding:6px 10px;color:var(--color-text-secondary);font-weight:700;font-size:12px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}
    .chip--active{border-color:var(--color-brand-primary);color:var(--color-brand-primary-strong);background:color-mix(in srgb,var(--color-brand-primary) 8%,var(--color-surface-canvas))}
    .filters{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
    .ciencia--baixa{color:var(--color-status-danger);font-weight:700}
    .ciencia-bar{height:8px;border-radius:5px;background:var(--color-surface-muted);overflow:hidden;margin:10px 0 6px}
    .ciencia-bar span{display:block;height:100%;background:var(--color-brand-primary)}
    .detail-title{margin:0 0 4px;font-size:16px}
    .event-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .event-section h3{margin:0 0 var(--space-2);font-size:13px}
    .event-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;flex-wrap:wrap}
    .field-label{display:block;font-size:12px;font-weight:600;margin-bottom:4px}
    .grupo-checks{display:flex;flex-direction:column;gap:4px;max-height:10rem;overflow:auto}
    .grupo-check{display:flex;align-items:center;gap:6px;font-size:13px}
    .ciencia-ok{color:var(--color-status-success,#2e7d32);font-weight:700}
    .ciencia-pendente{color:var(--color-text-secondary);font-weight:700}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AvisosPage {
  private readonly route = inject(ActivatedRoute);
  readonly base = inject(GestaoBaseRepository);
  readonly avisos = inject(AvisosRepository);
  readonly grupos = inject(GruposRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly context = inject(AppContextService);
  readonly selected = signal<NoticeItem | null>(null);
  readonly newOpen = signal(false);
  readonly grupoIds = signal<string[]>([]);
  readonly cienciaFilter = signal<'todos' | 'baixa'>('todos');
  readonly cienciaOptions: { value: 'todos' | 'baixa'; label: string }[] = [
    { value: 'todos', label: 'Todos' },
    { value: 'baixa', label: 'Ciência baixa' }
  ];
  readonly departments = DEPARTMENTS;
  readonly departamentoOpcoes = [
    { label: 'Geral / institucional', value: '' },
    ...DEPARTMENTS.map(dep => ({ label: dep.nome, value: dep.id }))
  ];

  /** Recorte departamental (SPEC-F09): líder avisa aos grupos do seu departamento; coordenador também ao departamento inteiro. Comunicação institucional ampla é ato pastoral/secretaria. */
  readonly departamental = computed(() => this.context.profile().departamentoId);
  readonly audiencias = computed(() => {
    if (!this.departamental()) return AUDIENCIAS;
    return this.context.roleId() === 'lider' ? ['Grupos específicos'] : ['Grupos específicos', 'Departamento'];
  });

  readonly form = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(5)] }),
    audiencia: new FormControl(this.context.profile().departamentoId ? 'Grupos específicos' : AUDIENCIAS[0], { nonNullable: true, validators: [Validators.required] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] }),
    departamentoId: new FormControl(this.context.profile().departamentoId ?? '', { nonNullable: true }),
    data: new FormControl(MOCK_TODAY, { nonNullable: true, validators: [Validators.required] })
  });

  readonly cienciaTabs = computed(() => this.cienciaOptions.map(option => ({ ...option, count: this.countByCiencia(option.value) })));

  readonly filteredNotices = computed(() => this.avisos.notices().filter(notice => this.cienciaFilter() === 'todos' || this.cienciaExibida(notice) < 50));

  setCienciaFilter(value: string): void {
    if (value !== 'todos' && value !== 'baixa') return;
    this.cienciaFilter.set(value);
  }

  countByCiencia(filter: 'todos' | 'baixa'): number {
    return this.avisos.notices().filter(notice => filter === 'todos' || this.cienciaExibida(notice) < 50).length;
  }

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      if (params.get('acao') === 'novo') this.newOpen.set(true);
      if (params.get('ciencia') === 'baixa') this.cienciaFilter.set('baixa');
    });
    // Trocar a unidade invalida a seleção de grupos — os grupos exibidos pertencem à árvore da unidade escolhida.
    this.form.controls.unidadeId.valueChanges.subscribe(() => this.grupoIds.set([]));
    this.form.controls.audiencia.valueChanges.subscribe(audiencia => {
      if (audiencia !== 'Grupos específicos') this.grupoIds.set([]);
      if (audiencia !== 'Departamento') this.form.controls.departamentoId.setErrors(null);
    });
  }

  nomeDepartamento(id: string): string {
    return DEPARTMENTS.find(dep => dep.id === id)?.nome ?? id;
  }

  /** Percentual exibido: derivado da ciência individual para audiências dirigidas; consolidado para toda a igreja. */
  cienciaExibida(notice: NoticeItem): number {
    if (notice.audiencia === 'Toda a igreja') return notice.ciencia;
    const total = this.avisos.destinatariosDoAviso(notice).length;
    if (total === 0) return 0;
    return Math.round(((notice.ciencias ?? []).length / total) * 100);
  }

  /** Lista individual de destinatários com status de ciência — "os líderes viram?" respondido nome a nome. */
  cienciaIndividual(notice: NoticeItem): { pessoaId: string; nome: string; data?: string }[] {
    return this.avisos.destinatariosDoAviso(notice).map(destinatario => ({
      ...destinatario,
      data: (notice.ciencias ?? []).find(c => c.pessoaId === destinatario.pessoaId)?.data
    }));
  }

  destinatarios(notice: NoticeItem): number {
    return this.avisos.destinatariosDoAviso(notice).length;
  }

  cienciaPorUnidade(notice: NoticeItem): { unidadeId: string; pessoas: number; ciencia: number }[] {
    const subtree = subtreeIds(notice.unidadeId);
    return UNITS.filter(unit => subtree.has(unit.id))
      .map(unit => {
        const pessoas = this.pessoas.people().filter(p => p.situacao === 'ativo' && p.unidadeId === unit.id).length;
        // projeção determinística: unidades mais próximas da origem têm ciência maior
        const fator = unit.id === notice.unidadeId ? 1 : unit.tipo === 'setor' || unit.tipo === 'campo' ? 0.8 : 0.65;
        return { unidadeId: unit.id, pessoas, ciencia: Math.round(notice.ciencia * fator) };
      })
      .filter(row => row.pessoas > 0);
  }

  /** Grupos selecionáveis: somente os da árvore da unidade de alcance — marcar grupo de fora publicaria um aviso sem destinatários. */
  gruposDaUnidade() {
    const alcance = subtreeIds(this.form.controls.unidadeId.value);
    return this.grupos.groupsInScope().filter(grupo => alcance.has(grupo.unidadeId));
  }

  grupoSelecionado(id: string): boolean {
    return this.grupoIds().includes(id);
  }

  toggleGrupo(id: string): void {
    this.grupoIds.update(ids => ids.includes(id) ? ids.filter(item => item !== id) : [...ids, id]);
  }

  submit(): void {
    const value = this.form.getRawValue();
    if (value.audiencia === 'Departamento' && !value.departamentoId) {
      this.form.controls.departamentoId.setErrors({ required: true });
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.avisos.createNotice({ ...value, grupoIds: value.audiencia === 'Grupos específicos' ? this.grupoIds() : undefined });
    this.newOpen.set(false);
    this.grupoIds.set([]);
    this.form.reset({
      titulo: '',
      audiencia: this.context.profile().departamentoId ? 'Grupos específicos' : AUDIENCIAS[0],
      unidadeId: this.context.unitId(),
      departamentoId: this.context.profile().departamentoId ?? '',
      data: MOCK_TODAY
    });
  }
}
