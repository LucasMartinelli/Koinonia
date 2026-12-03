import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { ScaleItem } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';

@Component({
  selector: 'app-escalas-page',
  imports: [DatePipe, ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent],
  template: `
    <div class="page-header"><div><h1>Escalas</h1><p>Publicar, confirmar e substituir participantes — tudo apenas em memória.</p></div></div>
    @if (data.lastMutation()) { <div class="notice"><span>{{ data.lastMutation() }}</span><span class="mono">memória</span></div> }
    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Data</th><th>Evento</th><th>Função</th><th>Pessoa</th><th>Status</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (scale of data.scales(); track scale.id) {
            <tr>
              <td class="mono">{{ scale.id }}</td><td class="mono">{{ scale.data | date:'dd/MM/yyyy' }}</td>
              <td><strong>{{ scale.evento }}</strong><br><small class="muted">{{ data.unitName(scale.unidadeId) }}</small></td>
              <td>{{ scale.funcao }}</td>
              <td>{{ scale.pessoa }} @if (!scale.publicada) { <ko-tag value="rascunho" severity="secondary" /> }</td>
              <td><ko-tag [value]="scale.status" [severity]="scale.status === 'confirmada' ? 'success' : scale.status === 'substituicao' ? 'danger' : scale.status === 'cancelada' ? 'secondary' : 'warn'" /></td>
              <td class="row-actions">
                <ko-button label="Detalhe" size="small" appearance="text" (clicked)="openDetail(scale)" />
                <ko-button label="Confirmar" size="small" appearance="text" [disabled]="scale.status === 'confirmada' || scale.status === 'cancelada'" (clicked)="data.confirmScale(scale.id)" />
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted">Nenhuma escala fictícia neste recorte. Um grupo sem escala exibe este estado vazio.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <p-dialog header="Detalhe da escala — simulação" [visible]="detail() !== null" (visibleChange)="!$event && detailId.set(null)" [modal]="true" [style]="{width: '38rem'}">
      @if (detail(); as scale) {
        <div class="form-grid">
          <p><strong>Evento</strong><br>{{ scale.evento }}</p>
          <p><strong>Data</strong><br><span class="mono">{{ scale.data | date:'dd/MM/yyyy' }}</span></p>
          <p><strong>Função</strong><br>{{ scale.funcao }}</p>
          <p><strong>Unidade</strong><br>{{ data.unitName(scale.unidadeId) }}</p>
          <p><strong>Participante atual</strong><br>{{ scale.pessoa }}</p>
          <p><strong>Situação</strong><br><ko-tag [value]="scale.status" [severity]="scale.status === 'confirmada' ? 'success' : scale.status === 'substituicao' ? 'danger' : scale.status === 'cancelada' ? 'secondary' : 'warn'" />
            @if (!scale.publicada) { <ko-tag value="não publicada" severity="secondary" /> }
          </p>
        </div>

        <section class="detail-section">
          <h3>Outras atribuições do mesmo evento no recorte</h3>
          @for (other of siblingsOf(scale); track other.id) {
            <p class="detail-line"><span class="mono">{{ other.id }}</span> {{ other.funcao }} — {{ other.pessoa }} (<ko-tag [value]="other.status" [severity]="other.status === 'confirmada' ? 'success' : other.status === 'substituicao' ? 'danger' : other.status === 'cancelada' ? 'secondary' : 'warn'" />)</p>
          } @empty {
            <p class="muted">Nenhuma outra atribuição fictícia para este evento no recorte.</p>
          }
        </section>

        <section class="detail-section">
          <h3>Ações simuladas</h3>
          @if (!scale.publicada) {
            <p class="muted">A escala ainda é rascunho: publicar tornaria a escala visível aos participantes fictícios.</p>
          }
          <div class="header-actions">
            <ko-button label="Publicar escala" [disabled]="scale.publicada || scale.status === 'cancelada'" (clicked)="data.publishScale(scale.id); refreshDetail()" />
            <ko-button label="Confirmar participação" appearance="outlined" [disabled]="scale.status === 'confirmada' || scale.status === 'cancelada'" (clicked)="data.confirmScale(scale.id); refreshDetail()" />
          </div>

          <form class="substitute-form" (submit)="submitSubstitution(); $event.preventDefault()">
            <div class="field">
              <label for="substitute-select">Substituir por pessoa ativa do recorte (mesma unidade primeiro)</label>
              <select id="substitute-select" [formControl]="substituteControl">
                <option value="" disabled>Selecione o substituto fictício…</option>
                @for (candidate of candidates(); track candidate.id) { <option [value]="candidate.id">{{ candidate.nome }} — {{ candidate.id }} · {{ candidate.papel }}{{ candidate.unidadeId === scale.unidadeId ? ' · mesma unidade' : '' }}</option> }
              </select>
            </div>
            <ko-button label="Simular substituição" severity="danger" appearance="outlined" type="submit" [disabled]="substituteControl.invalid || scale.status === 'cancelada'" />
          </form>
        </section>
      }
    </p-dialog>
  `,
  styles: [`
    .detail-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .detail-section h3{margin:0 0 var(--space-2);font-size:13px}
    .detail-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px;flex-wrap:wrap}
    .substitute-form{display:grid;gap:var(--space-2);margin-top:var(--space-3);max-width:26rem}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EscalasPage {
  readonly data = inject(GestaoDataRepository);
  readonly detailId = signal<string | null>(null);
  readonly substituteControl = new FormControl('', { nonNullable: true, validators: [Validators.required] });

  readonly detail = computed(() => {
    const id = this.detailId();
    return id ? this.data.scales().find(scale => scale.id === id) ?? null : null;
  });

  readonly candidates = computed(() => {
    const scale = this.detail();
    if (!scale) return [];
    return this.data.people()
      .filter(person => person.id !== scale.pessoaId && person.situacao === 'ativo')
      .slice()
      .sort((a, b) => Number(b.unidadeId === scale.unidadeId) - Number(a.unidadeId === scale.unidadeId));
  });

  openDetail(scale: ScaleItem): void {
    this.detailId.set(scale.id);
    this.substituteControl.reset('');
  }

  refreshDetail(): void {
    this.detailId.update(id => id);
  }

  siblingsOf(scale: ScaleItem) {
    return this.data.scales().filter(item => item.id !== scale.id && item.eventoId === scale.eventoId);
  }

  submitSubstitution(): void {
    const scale = this.detail();
    if (this.substituteControl.invalid || !scale) {
      this.substituteControl.markAsTouched();
      return;
    }
    this.data.substituteScale(scale.id, this.substituteControl.value);
    this.substituteControl.reset('');
  }
}
