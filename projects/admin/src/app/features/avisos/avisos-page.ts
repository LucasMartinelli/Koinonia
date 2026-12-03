import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe, PercentPipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { DEPARTMENTS, NoticeItem, UNITS } from '../../core/models';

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

const AUDIENCIAS = ['Membros locais', 'Secretarias locais', 'Tesourarias', 'Liderança', 'Grupos musicais', 'Toda a instância'];

@Component({
  selector: 'app-avisos-page',
  imports: [DatePipe, PercentPipe, KoButtonComponent, ReactiveFormsModule, Dialog],
  template: `
    <div class="page-header">
      <div><h1>Avisos</h1><p>Avisos fictícios segmentados por público, com alcance por subárvore e acompanhamento de ciência.</p></div>
      <ko-button label="Novo aviso" appearance="outlined" (clicked)="newOpen.set(true)" />
    </div>
    @if (data.lastMutation()) { <div class="notice"><span>{{ data.lastMutation() }}</span><span class="mono">memória</span></div> }
    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Título</th><th>Audiência</th><th>Unidade</th><th>Data</th><th class="num">Destinatários</th><th class="num">Ciência</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (notice of data.notices(); track notice.id) {
            <tr>
              <td class="mono">{{ notice.id }}</td><td><strong>{{ notice.titulo }}</strong></td><td>{{ notice.audiencia }}<br><small class="muted">{{ data.departmentName(notice.departamentoId) }}</small></td><td>{{ data.unitName(notice.unidadeId) }}</td><td class="mono">{{ notice.data | date:'dd/MM/yyyy' }}</td>
              <td class="num">{{ destinatarios(notice) }}</td>
              <td class="num"><span class="ciencia" [class.ciencia--baixa]="notice.ciencia < 50">{{ notice.ciencia / 100 | percent:'1.0-0' }}</span></td>
              <td class="row-actions">
                <ko-button label="Detalhe" size="small" appearance="text" (clicked)="selected.set(notice)" />
                <ko-button label="Registrar ciência" size="small" appearance="text" [disabled]="notice.ciencia >= 100" (clicked)="data.markNoticeRead(notice.id)" />
              </td>
            </tr>
          } @empty {
            <tr><td colspan="8" class="muted">Nenhum aviso fictício no recorte — estado vazio de comunicação institucional.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <p-dialog header="Detalhe do aviso — simulação" [visible]="selected() !== null" (visibleChange)="selected.set(null)" [modal]="true" [style]="{width: '32rem'}">
      @if (selected(); as notice) {
        <h3 class="detail-title">{{ notice.titulo }}</h3>
        <p><strong>Audiência:</strong> {{ notice.audiencia }} · <strong>Alcance:</strong> {{ data.unitName(notice.unidadeId) }} e congregações vinculadas</p>
        <div class="ciencia-bar" aria-label="Percentual de ciência"><span [style.width.%]="notice.ciencia"></span></div>
        <p class="muted">{{ notice.ciencia / 100 | percent:'1.0-0' }} de ciência simulada entre {{ destinatarios(notice) }} destinatários estimados do recorte.</p>
        <div class="event-section">
          <h3>Ciência por unidade (estimativa fictícia)</h3>
          @for (row of cienciaPorUnidade(notice); track row.unidadeId) {
            <p class="event-line"><strong>{{ data.unitName(row.unidadeId) }}</strong> — {{ row.ciencia / 100 | percent:'1.0-0' }} <span class="muted">({{ row.pessoas }} pessoas)</span></p>
          }
        </div>
        <p class="muted">No produto real, a ciência é individual e auditável; aqui é uma projeção determinística das fixtures.</p>
      }
    </p-dialog>

    <p-dialog header="Novo aviso — simulação" [(visible)]="newOpen" [modal]="true" [style]="{width: '34rem'}">
      <form [formGroup]="form" (ngSubmit)="submit()" class="form-grid">
        <div class="field form-wide"><label for="av-title">Título do aviso</label><input id="av-title" formControlName="titulo" autocomplete="off" />
          @if (form.controls.titulo.touched && form.controls.titulo.invalid) { <small class="field-error">Informe ao menos 5 caracteres.</small> }
        </div>
        <div class="field"><label for="av-aud">Audiência</label><select id="av-aud" formControlName="audiencia">@for (aud of audiencias; track aud) { <option [value]="aud">{{ aud }}</option> }</select></div>
        <div class="field"><label for="av-unit">Unidade de alcance</label><select id="av-unit" formControlName="unidadeId">@for (unit of context.allowedUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }</select></div>
        <div class="field"><label for="av-dep">Departamento</label><select id="av-dep" formControlName="departamentoId"><option value="">Geral / institucional</option>@for (dep of departments; track dep.id) { <option [value]="dep.id">{{ dep.nome }}</option> }</select></div>
        <div class="field"><label for="av-date">Data de publicação</label><input id="av-date" type="date" formControlName="data" /></div>
        <p class="muted form-wide">O aviso alcança a unidade escolhida e toda a sua subárvore; começa com 0% de ciência fictícia.</p>
        <div class="form-wide"><ko-button label="Publicar aviso simulado" type="submit" [disabled]="form.invalid" /></div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .ciencia--baixa{color:var(--color-status-danger);font-weight:700}
    .ciencia-bar{height:8px;border-radius:5px;background:var(--color-surface-muted);overflow:hidden;margin:10px 0 6px}
    .ciencia-bar span{display:block;height:100%;background:var(--color-brand-primary)}
    .detail-title{margin:0 0 4px;font-size:16px}
    .event-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .event-section h3{margin:0 0 var(--space-2);font-size:13px}
    .event-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;flex-wrap:wrap}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AvisosPage {
  readonly data = inject(GestaoDataRepository);
  readonly context = inject(AppContextService);
  readonly selected = signal<NoticeItem | null>(null);
  readonly newOpen = signal(false);
  readonly audiencias = AUDIENCIAS;
  readonly departments = DEPARTMENTS;
  readonly form = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(5)] }),
    audiencia: new FormControl(AUDIENCIAS[0], { nonNullable: true, validators: [Validators.required] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] }),
    departamentoId: new FormControl('', { nonNullable: true }),
    data: new FormControl('2026-12-03', { nonNullable: true, validators: [Validators.required] })
  });

  destinatarios(notice: NoticeItem): number {
    const subtree = subtreeIds(notice.unidadeId);
    return this.data.people().filter(p => p.situacao === 'ativo' && subtree.has(p.unidadeId)).length;
  }

  cienciaPorUnidade(notice: NoticeItem): { unidadeId: string; pessoas: number; ciencia: number }[] {
    const subtree = subtreeIds(notice.unidadeId);
    return UNITS.filter(unit => subtree.has(unit.id))
      .map(unit => {
        const pessoas = this.data.people().filter(p => p.situacao === 'ativo' && p.unidadeId === unit.id).length;
        // projeção determinística: unidades mais próximas da origem têm ciência maior
        const fator = unit.id === notice.unidadeId ? 1 : unit.tipo === 'setor' || unit.tipo === 'campo' ? 0.8 : 0.65;
        return { unidadeId: unit.id, pessoas, ciencia: Math.round(notice.ciencia * fator) };
      })
      .filter(row => row.pessoas > 0);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.data.createNotice(this.form.getRawValue());
    this.newOpen.set(false);
    this.form.reset({ titulo: '', audiencia: AUDIENCIAS[0], unidadeId: this.context.unitId(), departamentoId: '', data: '2026-12-03' });
  }
}
