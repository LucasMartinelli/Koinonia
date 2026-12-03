import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { StepUpService } from '../../core/stepup/step-up.service';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { AppContextService } from '../../core/context/app-context.service';
import { CAPABILITY_LABELS, DEPARTMENTS, ROLE_CAPABILITIES, SOFTWARE_ROLES } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';

@Component({
  selector: 'app-acessos-page',
  imports: [ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent],
  template: `
    <div class="page-header">
      <div><h1>Acessos</h1><p>Concessões fictícias com papel, escopo, vigência e sensibilidade.</p></div>
      <div class="header-actions"><ko-button label="Conceder acesso" appearance="outlined" (clicked)="newOpen.set(true)" /></div>
    </div>
    @if (data.lastMutation()) { <div class="notice"><span>{{ data.lastMutation() }}</span><span class="mono">memória</span></div> }

    <div class="grid-2 grid-2--wide">
      <section class="panel table-scroll">
        <table class="dense-table"><thead><tr><th>ID</th><th>Pessoa</th><th>Papel de software</th><th>Unidade</th><th>Vigência</th><th>Sensibilidade</th><th class="num">Ações</th></tr></thead><tbody>
          @for (grant of data.accesses(); track grant.id) {
            <tr>
              <td class="mono">{{ grant.id }}</td>
              <td><strong>{{ grant.pessoa }}</strong><br><small class="muted">cargo: {{ cargoOf(grant.pessoaId) }}</small></td>
              <td>{{ grant.papel }}<br><small class="muted">{{ menuPreview(grant.papel).length }} áreas de menu</small></td>
              <td>{{ data.unitName(grant.unidadeId) }}<br><small class="muted">{{ data.departmentName(grant.departamentoId) }}</small></td><td class="mono">{{ vigenciaLabel(grant) }}</td>
              <td><ko-tag [value]="grant.sensibilidade" [severity]="grant.sensibilidade === 'restrita' ? 'danger' : 'info'" /></td>
              <td class="row-actions"><ko-button label="Revogar" size="small" appearance="text" severity="danger" [disabled]="!context.can('acessos:revogar')" (clicked)="data.revokeAccess(grant.id)" /></td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted">Nenhuma concessão fictícia neste recorte.</td></tr>
          }
        </tbody></table>
      </section>

      <section class="panel">
        <header class="panel__header"><h2>Trilha fictícia de auditoria</h2><span class="mono">{{ data.auditTrail().length }} eventos</span></header>
        <div class="panel__body audit-body">
          @for (event of data.auditTrail(); track event.id) {
            <article class="audit-event">
              <strong>{{ event.acao }}</strong>
              <p>{{ event.detalhe }}</p>
              <small class="mono">{{ event.id }} · {{ event.data }} · {{ event.ator }}</small>
            </article>
          } @empty {
            <p class="muted">Nenhum evento registrado nesta sessão. Conceder, revogar, aprovar, devolver ou estornar registra um evento fictício aqui.</p>
          }
        </div>
      </section>
    </div>

    <section class="panel panel--institucional"><header class="panel__header"><h2>Leitura institucional</h2></header><div class="panel__body"><p><strong>Cargo eclesiástico</strong> e <strong>papel de software</strong> são conceitos separados: uma pessoa pode ser “Membro” no cargo e receber “Tesouraria local” no sistema — e o contrário não acontece automaticamente. A concessão abaixo simula como o menu daquela pessoa mudaria; ela não altera o perfil atualmente selecionado no shell.</p></div></section>

    <p-dialog header="Conceder acesso — simulação" [(visible)]="newOpen" [modal]="true" [style]="{width: '40rem'}">
      <form [formGroup]="form" (ngSubmit)="submitGrant()" class="form-grid">
        <div class="field form-wide">
          <label for="grant-person">Pessoa fictícia</label>
          <select id="grant-person" formControlName="pessoaId">
            @for (person of data.people(); track person.id) { <option [value]="person.id">{{ person.nome }} — {{ person.id }} · cargo: {{ person.papel }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="grant-role">Papel de software</label>
          <select id="grant-role" formControlName="papel">
            @for (role of roles; track role) { <option [value]="role">{{ role }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="grant-unit">Unidade</label>
          <select id="grant-unit" formControlName="unidadeId">@for (unit of context.allowedUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }</select>
        </div>
        <div class="field">
          <label for="grant-department">Departamento</label>
          <select id="grant-department" formControlName="departamentoId"><option value="">Sem recorte departamental</option>@for (dep of departments; track dep.id) { <option [value]="dep.id">{{ dep.nome }}</option> }</select>
        </div>
        <div class="field">
          <label for="grant-sensitivity">Sensibilidade</label>
          <select id="grant-sensitivity" formControlName="sensibilidade"><option value="normal">Normal</option><option value="restrita">Restrita</option></select>
        </div>
        <div class="field">
          <label for="grant-validity-start">Início da vigência</label>
          <input id="grant-validity-start" type="date" formControlName="vigenciaInicio" />
        </div>
        <div class="field">
          <label for="grant-validity-end">Fim da vigência</label>
          <input id="grant-validity-end" type="date" formControlName="vigenciaFim" />
          @if (form.controls.vigenciaFim.hasError('ordemInvalida')) { <small class="field-error">O fim precisa ser igual ou posterior ao início.</small> }
        </div>

        <aside class="preview form-wide" aria-live="polite">
          <h3>Como o menu dessa pessoa mudaria</h3>
          <p class="muted">
            Cargo eclesiástico declarado: <strong>{{ cargoOf(form.controls.pessoaId.value) }}</strong> — não muda com esta concessão.
          </p>
          <div class="preview-chips">
            @for (item of menuPreview(form.controls.papel.value); track item) {
              <span class="preview-chip">{{ item }}</span>
            } @empty {
              <span class="muted">Este papel não destrava áreas de menu no mock.</span>
            }
          </div>
          @if (form.controls.sensibilidade.value === 'restrita') {
            <p class="preview-warning">Sensibilidade restrita: na implementação real exigiria MFA/step-up e revisão periódica de acesso.</p>
          }
        </aside>

        <p class="muted form-wide">A concessão é adicionada somente em memória e registrada na trilha fictícia.</p>
        <div class="form-wide"><ko-button label="Simular concessão" type="submit" [disabled]="form.invalid" /></div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .grid-2--wide{grid-template-columns:1.6fr 1fr;margin-bottom:var(--space-4)}
    .audit-body{display:grid;gap:var(--space-3);max-height:26rem;overflow:auto}
    .audit-event{border-left:2px solid var(--color-brand-primary);padding-left:var(--space-3)}
    .audit-event p{margin:2px 0;font-size:13px}
    .audit-event small{color:var(--color-text-secondary)}
    .panel--institucional{margin-bottom:var(--space-4)}
    .preview{border:1px dashed var(--color-border-subtle);border-radius:var(--radius-card);padding:var(--space-3)}
    .preview h3{margin:0 0 var(--space-2);font-size:13px}
    .preview-chips{display:flex;flex-wrap:wrap;gap:6px;margin:var(--space-2) 0}
    .preview-chip{border:1px solid color-mix(in srgb, var(--color-brand-primary) 45%, white);color:var(--color-brand-primary-strong);border-radius:var(--radius-pill);padding:3px 9px;font-size:12px;font-weight:700}
    .preview-warning{color:var(--color-status-warning);font-size:12px;font-weight:700;margin:var(--space-2) 0 0}
    @media (max-width:1024px){.grid-2--wide{grid-template-columns:1fr}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AcessosPage {
  readonly data = inject(GestaoDataRepository);
  private readonly stepup = inject(StepUpService);
  private readonly feedback = inject(FeedbackService);
  readonly context = inject(AppContextService);
  readonly newOpen = signal(false);
  readonly roles = SOFTWARE_ROLES;
  readonly departments = DEPARTMENTS;
  readonly form = new FormGroup({
    pessoaId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    papel: new FormControl('Secretaria local', { nonNullable: true, validators: [Validators.required] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] }),
    departamentoId: new FormControl('', { nonNullable: true }),
    vigenciaInicio: new FormControl('2026-12-03', { nonNullable: true, validators: [Validators.required] }),
    vigenciaFim: new FormControl('2027-12-31', { nonNullable: true }),
    sensibilidade: new FormControl<'normal' | 'restrita'>('normal', { nonNullable: true, validators: [Validators.required] })
  });

  menuPreview(papel: string): string[] {
    return (ROLE_CAPABILITIES[papel] ?? []).map(capability => CAPABILITY_LABELS[capability]);
  }

  cargoOf(pessoaId: string): string {
    return this.data.people().find(person => person.id === pessoaId)?.papel ?? 'não vinculado às fixtures';
  }

  vigenciaLabel(grant: { vigenciaInicio: string; vigenciaFim?: string }): string {
    return `${grant.vigenciaInicio} — ${grant.vigenciaFim ?? 'sem fim'}`;
  }

  submitGrant(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const values = this.form.getRawValue();
    if (values.vigenciaFim && values.vigenciaFim < values.vigenciaInicio) {
      this.form.controls.vigenciaFim.setErrors({ ordemInvalida: true });
      return;
    }
    this.form.controls.vigenciaFim.setErrors(null);
    this.stepup.require(
      `Conceder o papel "${values.papel}" com sensibilidade ${values.sensibilidade}`,
      () => {
        this.data.grantAccess({ ...values, vigenciaFim: values.vigenciaFim || undefined });
        this.newOpen.set(false);
        this.form.reset({ pessoaId: '', departamentoId: '', papel: 'Secretaria local', unidadeId: this.context.unitId(), vigenciaInicio: '2026-12-03', vigenciaFim: '2027-12-31', sensibilidade: 'normal' });
      },
      () => this.feedback.info('Concessão cancelada — nenhum acesso foi criado e o formulário continua preenchido.')
    );
  }
}
