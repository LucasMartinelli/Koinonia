import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { AcessosRepository } from '../../core/data/acessos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { StepUpService } from '../../core/stepup/step-up.service';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { AppContextService } from '../../core/context/app-context.service';
import { IdentityService, ContaResumo } from '../../core/identity/identity.service';
import { capacidadesDaConcessao, delegacaoDoPerfil } from '../../core/identity/delegacao';
import { mascararCpf } from '../../core/identity/cpf';
import { AccessGrant, CAPABILITY_LABELS, DEPARTMENTS, PAPEL_SOFTWARE_LABELS, PapelSoftware } from '../../core/models';
import { MOCK_TODAY } from '../../core/clock';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { KoCodigoAtivacaoComponent } from '../../shared/components/ko-codigo-ativacao/ko-codigo-ativacao.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

type ReemissaoState =
  | { etapa: 'confirmar'; conta: ContaResumo }
  | { etapa: 'codigo'; codigo: string; validade: string; pessoaNome: string };

@Component({
  selector: 'app-acessos-page',
  imports: [ReactiveFormsModule, RouterLink, KoDialogComponent, KoDialogActionsDirective, Select, KoButtonComponent, KoEmptyStateComponent, KoStatusIndicatorComponent, KoCodigoAtivacaoComponent, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Acessos">
      <a class="header-link" routerLink="/gestao/pessoas/pre-habilitar">Pré-habilitar acesso</a>
      <ko-button label="Conceder papel" icon="pi pi-plus" size="small" [disabled]="papeisConcediveis().length === 0" (clicked)="abrirConcessao()" />
    </ko-page-header>

    <section class="panel table-scroll">
      <header class="panel__header"><h2>Contas de acesso</h2><span class="meta">{{ contasVisiveis().length }} no escopo</span></header>
      <table class="dense-table">
        <thead><tr><th>Pessoa</th><th>CPF</th><th>Unidade</th><th>Situação</th><th>Código de ativação</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (item of contasVisiveis(); track item.conta.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><strong>{{ item.pessoaNome }}</strong></td>
              <td class="meta">{{ mascararCpf(item.conta.cpf) }}</td>
              <td>{{ base.unitName(item.unidadeId) }}</td>
              <td>
                <ko-status-indicator [label]="item.conta.estado === 'ativa' ? 'Ativa' : 'Pendente de ativação'" [status]="item.conta.estado === 'ativa' ? 'ativo' : 'pendente'" />
                @if (item.conta.estado === 'ativa' && item.conta.privilegiada && !item.conta.mfaConfigurado) {
                  <br><small class="muted">verificação adicional pendente</small>
                }
              </td>
              <td>
                @if (item.conta.estado === 'ativa') {
                  <span class="muted">consumido na ativação</span>
                } @else if (item.codigoVigente) {
                  <span>vigente até <strong>{{ item.codigoVigente.expiraEm }}</strong></span><br>
                  <small class="muted">{{ item.codigoVigente.tentativasRestantes }} tentativas restantes</small>
                } @else if (item.codigoExpirado) {
                  <ko-status-indicator label="Expirado" status="expirado" />
                } @else {
                  <span class="muted">sem código vigente</span>
                }
              </td>
              <td class="row-actions">
                @if (item.conta.estado === 'pendente') {
                  <ko-button label="Reemitir código" size="small" appearance="text" (clicked)="abrirReemissao(item)" />
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6"><ko-empty-state title="Nenhuma conta de acesso no escopo atual." [compact]="true" /></td></tr>
          }
        </tbody>
      </table>
    </section>

    <div class="grid-2 grid-2--wide">
      <section class="panel table-scroll">
        <header class="panel__header"><h2>Concessões de papel</h2></header>
        <table class="dense-table"><thead><tr><th>Pessoa</th><th>Papel</th><th>Unidade e abrangência</th><th>Vigência</th><th class="num">Ações</th></tr></thead><tbody>
          @for (grant of acessos.accesses(); track grant.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><strong>{{ grant.pessoa }}</strong><br><small class="muted">cargo: {{ cargoOf(grant.pessoaId) }}</small></td>
              <td>{{ papelLabel(grant.papel) }}<br><small class="muted">{{ menuPreview(grant).length }} áreas liberadas</small></td>
              <td>{{ base.unitName(grant.unidadeId) }}<br><small class="muted">{{ abrangenciaLabel(grant.abrangencia) }}@if (grant.departamentoId) { · {{ base.departmentName(grant.departamentoId) }} }</small></td>
              <td class="meta">{{ vigenciaLabel(grant) }}</td>
              <td class="row-actions"><ko-button label="Revogar" size="small" appearance="text" severity="danger" [disabled]="!podeRevogar(grant)" [title]="podeRevogar(grant) ? '' : 'Este papel está fora da sua matriz de delegação'" (clicked)="revogar(grant.id, grant.papel)" /></td>
            </tr>
          } @empty {
            <tr><td colspan="5"><ko-empty-state title="Nenhuma concessão encontrada." [compact]="true" /></td></tr>
          }
        </tbody></table>
      </section>

      <section class="panel">
        <header class="panel__header"><h2>Trilha de auditoria</h2><span class="meta">{{ base.auditTrail().length }} eventos</span></header>
        <div class="panel__body audit-body">
          @for (event of base.auditTrail(); track event.id) {
            <article class="audit-event">
              <strong>{{ event.acao }}</strong>
              <p>{{ event.detalhe }}</p>
              <small class="meta">{{ event.data }} · {{ event.ator }}</small>
            </article>
          } @empty {
            <p class="muted">Nenhum evento registrado. Emissões de código, concessões, revogações e ativações registram um evento aqui — nunca com CPF completo nem códigos.</p>
          }
        </div>
      </section>
    </div>

    <section class="panel panel--institucional"><header class="panel__header"><h2>Papel, unidade e abrangência</h2></header><div class="panel__body"><p>Uma concessão combina três dimensões: <strong>papel</strong> (o que a conta pode fazer), <strong>unidade</strong> (onde) e <strong>abrangência</strong> (somente a unidade ou também as subordinadas). “Secretaria local” e “secretaria setorial” não são papéis diferentes — é a mesma capacidade <strong>Secretaria</strong> com unidade e abrangência distintas. Cargo eclesiástico não muda com concessões, e nenhuma concessão migra sozinha quando o vínculo muda.</p></div></section>

    <ko-dialog header="Conceder papel" [(visible)]="newOpen" size="lg">
      <form #grantFormRef [formGroup]="form" (ngSubmit)="submitGrant()" class="form-grid">
        <div class="field form-wide">
          <label for="grant-person">Pessoa</label>
          <p-select inputId="grant-person" [options]="pessoaOpcoes()" optionLabel="label" optionValue="value" formControlName="pessoaId" placeholder="Selecione a pessoa…" [filter]="true" filterBy="label" filterPlaceholder="Buscar por nome…" appendTo="body">
            <ng-template #item let-opcao>
              <div class="pessoa-item">
                <strong>{{ opcao.label }}</strong>
                <small class="muted">{{ opcao.detalhe }}</small>
              </div>
            </ng-template>
          </p-select>
        </div>
        <div class="field">
          <label for="grant-role">Papel de software</label>
          <p-select inputId="grant-role" [options]="papelOpcoes()" optionLabel="label" optionValue="value" formControlName="papel" appendTo="body" />
          <small class="muted">Somente papéis que seu perfil pode delegar.</small>
        </div>
        <div class="field">
          <label for="grant-unit">Unidade</label>
          <p-select inputId="grant-unit" [options]="context.allowedUnits()" optionLabel="nome" optionValue="id" formControlName="unidadeId" appendTo="body" />
        </div>
        <div class="field">
          <label for="grant-scope">Abrangência</label>
          <p-select inputId="grant-scope" [options]="abrangenciaOpcoes()" optionLabel="label" optionValue="value" formControlName="abrangencia" appendTo="body" />
          @if (!delegacao().podeConcederAbrangenciaAmpla) { <small class="muted">Abrangência em subordinadas só pode ser concedida pela Sede do Ministério.</small> }
        </div>
        <div class="field">
          <label for="grant-department">Departamento</label>
          <p-select inputId="grant-department" [options]="departamentoOpcoes" optionLabel="label" optionValue="value" formControlName="departamentoId" appendTo="body" />
          @if (form.controls.papel.value === 'LIDER') { <small class="muted">Obrigatório quando a liderança for de departamento ou grupo.</small> }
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
          <h3>O que será liberado</h3>
          <p class="muted">
            Cargo eclesiástico declarado: <strong>{{ cargoOf(form.controls.pessoaId.value) }}</strong> — não muda com esta concessão.
            O papel só passa a valer quando a conta da pessoa estiver ativada e a verificação adicional concluída, quando exigida.
          </p>
          <div class="preview-chips">
            @for (item of menuPreviewAtual(); track item) {
              <span class="preview-chip">{{ item }}</span>
            } @empty {
              <span class="muted">Este papel não libera nenhuma área.</span>
            }
          </div>
        </aside>

        <p class="muted form-wide">A concessão exige verificação adicional e é registrada na trilha de auditoria.</p>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Confirmar concessão" [disabled]="form.invalid" (clicked)="grantFormRef.requestSubmit()" />
        </ng-template>
    </ko-dialog>

    <ko-dialog [header]="reemissao()?.etapa === 'codigo' ? 'Código reemitido' : 'Reemitir código de ativação'" [visible]="reemissao() !== null" (visibleChange)="!$event && reemissao.set(null)" size="md" [closeLabel]="reemissao()?.etapa === 'codigo' ? 'Concluir' : 'Cancelar'">
      @if (reemissao(); as estado) {
        @if (estado.etapa === 'confirmar') {
          <div class="form-grid">
            <p class="form-wide">Reemitir para <strong>{{ estado.conta.pessoaNome }}</strong> invalida todos os códigos anteriores desta conta — inclusive um que já esteja a caminho do titular.</p>
            <label class="reemissao-check form-wide">
              <input type="checkbox" [formControl]="identidadeControl" />
              <span>A pessoa titular está presente e conferi a identidade dela conforme o procedimento da secretaria.</span>
            </label>
            <p class="muted form-wide">A reemissão exige verificação adicional do operador e é registrada na auditoria.</p>

          </div>
        } @else {
          <ko-codigo-ativacao [codigo]="estado.codigo" [validade]="estado.validade" />

        }
        <ng-template koDialogActions>
          @if (estado.etapa === 'confirmar') {
            <ko-button label="Reemitir código" [disabled]="identidadeControl.value !== true" (clicked)="confirmarReemissao(estado.conta)" />
          }
        </ng-template>
      }
    </ko-dialog>
  `,
  styles: [`
    .grid-2--wide{grid-template-columns:minmax(0,1fr);margin-bottom:var(--space-4)}
    .audit-body{display:grid;gap:var(--space-3);max-height:26rem;overflow:auto}
    .audit-event{padding-bottom:var(--space-3);border-bottom:1px solid color-mix(in srgb, var(--color-border-subtle) 76%, transparent)}
    .audit-event p{margin:2px 0;font-size:13px}
    .audit-event small{color:var(--color-text-secondary)}
    .panel--institucional{margin-bottom:var(--space-4)}
    .preview{border:1px dashed var(--color-border-subtle);border-radius:var(--radius-card);padding:var(--space-3)}
    .preview h3{margin:0 0 var(--space-2);font-size:13px}
    .preview-chips{display:flex;flex-wrap:wrap;gap:6px;margin:var(--space-2) 0}
    .preview-chip{border:1px solid color-mix(in srgb, var(--color-brand-primary) 30%, var(--color-border-subtle));color:var(--color-brand-primary-strong);border-radius:calc(var(--radius-button) - 2px);padding:3px 9px;font-size:12px;font-weight:700}
    .pessoa-item{display:grid;gap:1px;line-height:1.3}
    .pessoa-item small{font-size:11px}
    .reemissao-check{display:flex;gap:9px;align-items:flex-start;font-size:13px;font-weight:700;line-height:1.4}
    .reemissao-check input{width:17px;height:17px;margin-top:1px}
    .step-actions{display:flex;gap:10px;align-items:center;margin-top:var(--space-3)}
    .step-actions--codigo{margin-top:var(--space-4)}
    @media (max-width:1024px){.grid-2--wide{grid-template-columns:1fr}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AcessosPage {
  readonly base = inject(GestaoBaseRepository);
  readonly acessos = inject(AcessosRepository);
  readonly pessoas = inject(PessoasRepository);
  private readonly stepup = inject(StepUpService);
  private readonly feedback = inject(FeedbackService);
  readonly context = inject(AppContextService);
  private readonly identity = inject(IdentityService);
  readonly newOpen = signal(false);
  readonly reemissao = signal<ReemissaoState | null>(null);
  readonly departments = DEPARTMENTS;
  readonly mascararCpf = mascararCpf;
  readonly identidadeControl = new FormControl(false, { nonNullable: true });

  readonly delegacao = computed(() => delegacaoDoPerfil(this.context.roleId(), this.context.levelId()));
  readonly papeisConcediveis = computed(() => this.delegacao().papeisConcediveis);
  readonly contasVisiveis = computed(() => this.identity.contasNoEscopo());

  readonly pessoaOpcoes = computed(() =>
    this.pessoas.people().map(person => ({
      value: person.id,
      label: person.nome,
      detalhe: `${this.base.unitName(person.unidadeId)} · cargo: ${person.papel}`
    })));

  readonly papelOpcoes = computed(() =>
    this.papeisConcediveis().map(role => ({ value: role, label: this.papelLabel(role) })));

  readonly abrangenciaOpcoes = computed(() => {
    const opcoes: { value: 'SOMENTE_UNIDADE' | 'UNIDADE_E_SUBORDINADAS'; label: string }[] = [{ value: 'SOMENTE_UNIDADE', label: 'Somente a unidade' }];
    if (this.delegacao().podeConcederAbrangenciaAmpla) {
      opcoes.push({ value: 'UNIDADE_E_SUBORDINADAS' as const, label: 'Unidade e subordinadas vigentes' });
    }
    return opcoes;
  });

  readonly departamentoOpcoes = [
    { label: 'Sem departamento específico', value: '' },
    ...DEPARTMENTS.map(dep => ({ label: dep.nome, value: dep.id }))
  ];

  readonly form = new FormGroup({
    pessoaId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    papel: new FormControl<PapelSoftware>('LIDER', { nonNullable: true, validators: [Validators.required] }),
    unidadeId: new FormControl(this.context.unitId(), { nonNullable: true, validators: [Validators.required] }),
    abrangencia: new FormControl<'SOMENTE_UNIDADE' | 'UNIDADE_E_SUBORDINADAS'>('SOMENTE_UNIDADE', { nonNullable: true }),
    departamentoId: new FormControl('', { nonNullable: true }),
    vigenciaInicio: new FormControl(MOCK_TODAY, { nonNullable: true, validators: [Validators.required] }),
    vigenciaFim: new FormControl('2027-12-31', { nonNullable: true })
  });

  papelLabel(papel: PapelSoftware): string {
    return PAPEL_SOFTWARE_LABELS[papel] ?? papel;
  }

  abrangenciaLabel(abrangencia: 'SOMENTE_UNIDADE' | 'UNIDADE_E_SUBORDINADAS'): string {
    return abrangencia === 'UNIDADE_E_SUBORDINADAS' ? 'unidade e subordinadas' : 'somente a unidade';
  }

  menuPreview(grant: { papel: PapelSoftware; unidadeId: string; abrangencia: 'SOMENTE_UNIDADE' | 'UNIDADE_E_SUBORDINADAS' }): string[] {
    return capacidadesDaConcessao(grant.papel, grant.unidadeId).map(capability => CAPABILITY_LABELS[capability]);
  }

  menuPreviewAtual(): string[] {
    const values = this.form.getRawValue();
    return capacidadesDaConcessao(values.papel, values.unidadeId).map(capability => CAPABILITY_LABELS[capability]);
  }

  cargoOf(pessoaId: string): string {
    return this.pessoas.people().find(person => person.id === pessoaId)?.papel ?? this.pessoas.personById(pessoaId)?.papel ?? 'sem cargo cadastrado';
  }

  vigenciaLabel(grant: { vigenciaInicio: string; vigenciaFim?: string }): string {
    return `${grant.vigenciaInicio} — ${grant.vigenciaFim ?? 'sem fim'}`;
  }

  abrirConcessao(): void {
    const papeis = this.papeisConcediveis();
    if (papeis.length === 0) return;
    this.form.reset({
      pessoaId: '',
      papel: papeis[0],
      unidadeId: this.context.unitId(),
      abrangencia: 'SOMENTE_UNIDADE',
      departamentoId: '',
      vigenciaInicio: MOCK_TODAY,
      vigenciaFim: '2027-12-31'
    });
    this.newOpen.set(true);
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
    if (!this.papeisConcediveis().includes(values.papel)) {
      this.feedback.error('Seu perfil não tem autoridade para conceder este papel.');
      return;
    }
    this.stepup.require(
      `Conceder o papel ${this.papelLabel(values.papel)} em ${this.base.unitName(values.unidadeId)} (${this.abrangenciaLabel(values.abrangencia)})`,
      () => {
        this.acessos.grantAccess({ ...values, vigenciaFim: values.vigenciaFim || undefined });
        this.newOpen.set(false);
      },
      () => this.feedback.info('Concessão cancelada — nenhum acesso foi criado e o formulário continua preenchido.')
    );
  }

  /** Revogação segue a mesma matriz de delegação da concessão (SPEC-F02): secretaria local só revoga LIDER, nunca TESOUREIRO/SECRETARIA. */
  podeRevogar(grant: AccessGrant): boolean {
    return this.context.can('acessos:revogar') && this.papeisConcediveis().includes(grant.papel);
  }

  revogar(id: string, papel: PapelSoftware): void {
    this.stepup.require(
      `Revogar a concessão ${id} (${this.papelLabel(papel)})`,
      () => this.acessos.revokeAccess(id)
    );
  }

  abrirReemissao(conta: ContaResumo): void {
    this.identidadeControl.reset();
    this.reemissao.set({ etapa: 'confirmar', conta });
  }

  confirmarReemissao(resumo: ContaResumo): void {
    if (this.identidadeControl.value !== true) return;
    this.stepup.require(
      `Reemitir o código de ativação de ${resumo.pessoaNome}, invalidando os anteriores`,
      () => {
        const resultado = this.identity.reemitirCodigo(resumo.conta.id);
        if (resultado.tipo === 'negado') {
          this.feedback.error(resultado.mensagem);
          this.reemissao.set(null);
          return;
        }
        this.feedback.success(`Novo código emitido para a conta ${resumo.conta.id}; os anteriores foram invalidados.`);
        this.reemissao.set({ etapa: 'codigo', codigo: resultado.codigo.codigo, validade: resultado.codigo.expiraEm, pessoaNome: resumo.pessoaNome });
      },
      () => this.feedback.info('Reemissão cancelada — os códigos anteriores continuam como estavam.')
    );
  }
}
