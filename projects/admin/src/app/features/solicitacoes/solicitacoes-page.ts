import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { RequestItem } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { StatusSeverityPipe } from '../../shared/pipes/status-severity.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

type StatusFilter = 'todas' | 'pendente' | 'aprovada' | 'devolvida';

@Component({
  selector: 'app-solicitacoes-page',
  imports: [DatePipe, ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent, StatusSeverityPipe, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Solicitações" description="Fila de trâmites da secretaria; transferências exigem aprovação da origem e aceite do destino." />

    <div class="filters" aria-label="Filtro por status">
      @for (option of statusOptions; track option.value) {
        <button type="button" class="chip" [class.chip--active]="statusFilter() === option.value" (click)="statusFilter.set(option.value)">
          {{ option.label }} <span class="mono">{{ countBy(option.value) }}</span>
        </button>
      }
    </div>

    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Tipo</th><th>Pessoa</th><th>Unidade</th><th>Status / etapa</th><th>Abertura</th><th>Detalhe</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (item of filtered(); track item.id) {
            <tr>
              <td class="mono">{{ item.id }}</td>
              <td><strong>{{ item.tipo }}</strong></td>
              <td>{{ item.pessoa }}<br><small class="muted mono">{{ item.pessoaId }}</small></td>
              <td>{{ base.unitName(item.unidadeId) }}@if (item.destinoId) { <br><small class="muted">destino: {{ base.unitName(item.destinoId) }}</small> }</td>
              <td><ko-tag [value]="item.etapa === 'aceite-destino' ? item.status + ' · aceite destino' : item.status" [severity]="item.status | statusSeverity" /></td>
              <td class="mono">{{ item.abertura | date:'dd/MM/yyyy' }}</td>
              <td class="muted">
                {{ item.detalhe }}
                @if (item.origemAprovadaPor) { <br><small class="muted">Origem: {{ item.origemAprovadaPor }} · {{ base.unitName(item.origemAprovadaUnidadeId ?? item.unidadeId) }}</small> }
                @if (item.aceitePor) { <br><small class="muted">Aceite: {{ item.aceitePor }} · {{ base.unitName(item.aceiteUnidadeId ?? item.destinoId ?? item.unidadeId) }}</small> }
                @if (item.devolucao) { <br><small class="devolucao">Devolução: {{ item.devolucao }}</small> }
              </td>
              <td class="row-actions">
                <ko-button [label]="approveLabel(item)" size="small" appearance="text" [disabled]="item.status !== 'pendente' || !canDecide(item)" (clicked)="solicitacoes.approveRequest(item.id)" />
                <ko-button label="Devolver" size="small" appearance="text" severity="danger" [disabled]="item.status !== 'pendente' || !canDecide(item)" (clicked)="openReturn(item)" />
              </td>
            </tr>
          } @empty {
            <tr><td colspan="8" class="muted">Nenhuma solicitação com este status.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <p-dialog header="Devolver solicitação" [visible]="returning() !== null" (visibleChange)="!$event && returning.set(null)" [modal]="true" [style]="{width: '32rem'}">
      @if (returning(); as item) {
        <form class="form-grid" (submit)="submitReturn(); $event.preventDefault()">
          <p class="form-wide"><strong>{{ item.tipo }}</strong> de {{ item.pessoa }}<br><small class="muted">O motivo orienta a secretaria local a complementar o trâmite.</small></p>
          <div class="field form-wide">
            <label for="return-reason">Motivo da devolução</label>
            <textarea id="return-reason" [formControl]="reasonControl" rows="3"></textarea>
            @if (reasonControl.touched && reasonControl.invalid) { <small class="field-error">Informe o motivo com ao menos 8 caracteres.</small> }
          </div>
          <div class="form-wide header-actions">
            <ko-button label="Confirmar devolução" severity="danger" type="submit" [disabled]="reasonControl.invalid" />
          </div>
        </form>
      }
    </p-dialog>
  `,
  styles: [`
    .chip{border:1px solid var(--color-border-subtle);background:var(--color-surface-canvas);border-radius:var(--radius-pill);padding:6px 12px;color:var(--color-text-secondary);font-weight:700;font-size:12px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}
    .chip--active{border-color:var(--color-brand-primary);color:var(--color-brand-primary-strong);background:color-mix(in srgb, var(--color-brand-primary) 8%, white)}
    .devolucao{color:var(--color-status-danger)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SolicitacoesPage {
    readonly base = inject(GestaoBaseRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly context = inject(AppContextService);
  readonly statusFilter = signal<StatusFilter>('todas');
  readonly returning = signal<RequestItem | null>(null);
  readonly reasonControl = new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8)] });
  readonly statusOptions: { value: StatusFilter; label: string }[] = [
    { value: 'todas', label: 'Todas' },
    { value: 'pendente', label: 'Pendentes' },
    { value: 'aprovada', label: 'Aprovadas' },
    { value: 'devolvida', label: 'Devolvidas' }
  ];

  readonly filtered = computed(() => {
    const filter = this.statusFilter();
    const order: Record<RequestItem['status'], number> = { pendente: 0, devolvida: 1, aprovada: 2 };
    return this.solicitacoes.requests()
      .filter(item => filter === 'todas' || item.status === filter)
      .slice()
      .sort((a, b) => order[a.status] - order[b.status] || b.abertura.localeCompare(a.abertura));
  });

  countBy(filter: StatusFilter): number {
    return this.solicitacoes.requests().filter(item => filter === 'todas' || item.status === filter).length;
  }

  approveLabel(item: RequestItem): string {
    const transfer = (item.tipo === 'Carta de transferência' || item.tipo === 'Carta de mudança') && item.destinoId;
    if (!transfer) return 'Aprovar';
    return item.etapa === 'triagem-origem' ? 'Aprovar origem' : 'Aceitar destino';
  }

  canDecide(item: RequestItem): boolean {
    if (!this.context.can('solicitacoes:aprovar')) return false;
    const transfer = (item.tipo === 'Carta de transferência' || item.tipo === 'Carta de mudança') && item.destinoId;
    const custodiaId = transfer && item.etapa === 'aceite-destino' ? item.destinoId! : item.unidadeId;
    return this.context.isUnitInCurrentScope(custodiaId);
  }

  openReturn(item: RequestItem): void {
    this.reasonControl.reset('');
    this.returning.set(item);
  }

  submitReturn(): void {
    const item = this.returning();
    if (this.reasonControl.invalid || !item) {
      this.reasonControl.markAsTouched();
      return;
    }
    this.solicitacoes.returnRequest(item.id, this.reasonControl.value.trim());
    this.returning.set(null);
  }
}
