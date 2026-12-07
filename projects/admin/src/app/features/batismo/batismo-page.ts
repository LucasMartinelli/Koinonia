import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { KoDialogActionsDirective, KoDialogComponent } from '../../shared/components/ko-dialog/ko-dialog.component';
import { Select } from 'primeng/select';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { BatismoRepository } from '../../core/data/batismo.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { BatismoCandidatura, BatismoEdicao, ETAPA_BATISMO_LABELS, EtapaCandidatoBatismo } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { KoEmptyStateComponent } from '../../shared/components/ko-empty-state/ko-empty-state.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

const ETAPA_ORDER: EtapaCandidatoBatismo[] = ['levantado', 'em-preparacao', 'apto', 'encaminhado', 'batizado', 'nao-batizado'];

@Component({
  selector: 'app-batismo-page',
  imports: [DatePipe, ReactiveFormsModule, KoDialogComponent, KoDialogActionsDirective, Select, KoButtonComponent, KoEmptyStateComponent, KoStatusIndicatorComponent, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Batismo">
      @if (podeOrganizar()) { <ko-button label="Programar edição" appearance="outlined" size="small" icon="pi pi-calendar" (clicked)="novaEdicaoOpen.set(true)" /> }
      @if (podeGerir()) { <ko-button label="Nova candidatura" icon="pi pi-plus" size="small" (clicked)="abrirNovaCandidatura()" /> }
    </ko-page-header>

    <section class="pipeline-strip" aria-label="Candidatos por etapa de preparação">
      @for (etapa of etapas; track etapa) {
        <div class="pipeline-step" [class.pipeline-step--terminal]="etapa === 'batizado'">
          <strong class="pipeline-count">{{ contagemPorEtapa()[etapa] ?? 0 }}</strong>
          <span class="pipeline-label">{{ etapaLabels[etapa] }}</span>
        </div>
      }
    </section>

    <section class="panel table-scroll">
      <header class="panel__header">
        <h2>Candidatos em acompanhamento</h2>
        <span class="meta">{{ batismo.candidaturas().length }} em acompanhamento</span>
      </header>
      <p class="panel-caption muted">Levantar candidato é ato da Igreja local. A conclusão do curso não autoriza sozinha — a validação pastoral é ato humano separado.</p>
      <table class="dense-table">
        <thead><tr><th>Candidato</th><th>Igreja</th><th>Etapa</th><th>Preparação</th><th>Responsável</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (c of candidaturasOrdenadas(); track c.id) {
            <tr [animate.enter]="'ko-enter-fade'" [animate.leave]="'ko-leave-fade'">
              <td><button type="button" class="linklike" (click)="selecionada.set(c)">{{ c.pessoa }}</button><br><span class="meta muted small">levantado em {{ c.levantadoEm | date:'dd/MM/yyyy' }}</span></td>
              <td>{{ base.unitName(c.unidadeId) }}</td>
              <td><ko-status-indicator [label]="etapaLabels[c.etapa]" [status]="c.etapa" /></td>
              <td>
                {{ c.encontros.length === 1 ? '1 encontro' : c.encontros.length + ' encontros' }} — {{ presencas(c) === 1 ? '1 presença' : presencas(c) + ' presenças' }}
                @if (c.validadoEm) { <br><span class="muted small">validado em {{ c.validadoEm | date:'dd/MM/yyyy' }}</span> }
              </td>
              <td>{{ c.responsavelPreparacao ?? '—' }}</td>
              <td class="row-actions num">
                @if (c.etapa === 'levantado' || c.etapa === 'em-preparacao') {
                  @if (podeGerir()) { <ko-button label="Encontro" appearance="text" size="small" (clicked)="abrirEncontro(c)" /> }
                  @if (podeValidar()) { <ko-button label="Validar preparação" appearance="text" size="small" (clicked)="batismo.validarPreparacao(c.id)" /> }
                }
                @if (c.etapa === 'apto') {
                  @if (podeValidar()) { <ko-button label="Encaminhar" appearance="text" size="small" (clicked)="abrirEncaminhar(c)" /> }
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6"><ko-empty-state title="Nenhuma candidatura em acompanhamento." message="Levante o primeiro candidato pelo botão acima." [compact]="true" /></td></tr>
          }
        </tbody>
      </table>
    </section>

    <section class="panel">
      <header class="panel__header">
        <h2>Edições batismais</h2>
        <span class="meta">{{ edicoesOrdenadas().length === 1 ? '1 edição' : edicoesOrdenadas().length + ' edições' }}</span>
      </header>
      <p class="panel-caption muted">A edição é do organizador territorial — as igrejas locais encaminham candidatos e, após a cerimônia, reconciliam inscritos × presentes × batizados.</p>
      <div class="edicao-lista">
        @for (ed of edicoesOrdenadas(); track ed.id) {
          <div class="edicao-item">
            <div class="edicao-info">
              <strong>{{ ed.data | date:'dd/MM/yyyy' }} · {{ ed.horario }}</strong>
              <span class="muted">{{ ed.local }} — organizador: {{ base.unitName(ed.organizadorId) }}</span>
              <span class="meta muted small">{{ ed.reconciliacao.length === 1 ? '1 inscrito' : ed.reconciliacao.length + ' inscritos' }} · {{ reconciliados(ed) === 1 ? '1 reconciliado' : reconciliados(ed) + ' reconciliados' }}</span>
            </div>
            <ko-status-indicator [label]="ed.status === 'realizada' ? 'Realizada' : 'Planejada'" [status]="ed.status" />
            <ko-button label="Reconciliação" appearance="text" size="small" [disabled]="ed.reconciliacao.length === 0" (clicked)="edicaoSelecionada.set(ed)" />
          </div>
        } @empty {
          <p class="muted">Nenhuma edição programada.</p>
        }
      </div>
    </section>

    <ko-dialog header="Nova candidatura ao batismo" [(visible)]="novaOpen" size="md">
      <form #candidaturaFormRef [formGroup]="candidaturaForm" (ngSubmit)="submitCandidatura()" class="form-grid">
        <div class="field form-wide"><label for="cb-pessoa">Pessoa</label>
          <p-select inputId="cb-pessoa" [options]="candidatoOpcoes()" optionLabel="label" optionValue="value" formControlName="pessoaId" placeholder="Selecione a pessoa…" [filter]="true" filterBy="label" filterPlaceholder="Buscar por nome…" appendTo="body">
            <ng-template #item let-opcao>
              <div class="pessoa-item">
                <strong>{{ opcao.label }}</strong>
                <small class="muted">{{ opcao.detalhe }}</small>
              </div>
            </ng-template>
          </p-select>
          @if (candidatosElegiveis().length === 0) { <small class="muted">Nenhum congregado elegível no escopo — membros já batizados e candidaturas em andamento não aparecem.</small> }
        </div>
        <div class="field form-wide"><label for="cb-resp">Responsável pela preparação (opcional)</label><input id="cb-resp" formControlName="responsavel" autocomplete="off" placeholder="Ex.: pastor ou obreiro designado" /></div>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Levantar candidatura" [disabled]="candidaturaForm.invalid || candidatosElegiveis().length === 0" (clicked)="candidaturaFormRef.requestSubmit()" />
        </ng-template>
    </ko-dialog>

    <ko-dialog header="Registrar encontro de preparação" [(visible)]="encontroOpen" size="md">
      @if (encontroCandidatura(); as c) {
        <p class="muted">Curso pré-batismo de <strong>{{ c.pessoa }}</strong> — {{ c.encontros.length === 1 ? '1 encontro já registrado' : c.encontros.length + ' encontros já registrados' }}.</p>
        <form #encontroFormRef [formGroup]="encontroForm" (ngSubmit)="submitEncontro()" class="form-grid">
          <div class="field form-wide"><label for="enc-tema">Tema do encontro</label><input id="enc-tema" formControlName="tema" autocomplete="off" /></div>
          <div class="field"><label for="enc-presenca">Presença</label>
            <p-select inputId="enc-presenca" [options]="presencaOpcoes" optionLabel="label" optionValue="value" formControlName="presente" appendTo="body" />
          </div>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Registrar encontro" [disabled]="encontroForm.invalid" (clicked)="encontroFormRef.requestSubmit()" />
        </ng-template>
      }
    </ko-dialog>

    <ko-dialog header="Encaminhar para edição batismal" [(visible)]="encaminharOpen" size="md">
      @if (encaminharCandidatura(); as c) {
        <p class="muted"><strong>{{ c.pessoa }}</strong> teve a preparação validada pastoralmente e pode ser encaminhado(a).</p>
        @if (edicoesPlanejadas().length > 0) {
          <div class="edicao-picker">
            @for (ed of edicoesPlanejadas(); track ed.id) {
              <div class="edicao-item">
                <div class="edicao-info">
                  <strong>{{ ed.data | date:'dd/MM/yyyy' }} · {{ ed.horario }}</strong>
                  <span class="muted">{{ ed.local }}</span>
                </div>
                @if (podeValidar()) { <ko-button label="Encaminhar" size="small" (clicked)="batismo.encaminharParaEdicao(c.id, ed.id); encaminharOpen.set(false)" /> }
              </div>
            }
          </div>
        } @else {
          <p class="muted">Nenhuma edição planejada no momento — programe uma edição ou aguarde o organizador territorial.</p>
        }
      }
    </ko-dialog>

    <ko-dialog header="Reconciliação pós-cerimônia" [visible]="edicaoViva() !== null" (visibleChange)="!$event && edicaoSelecionada.set(null)" size="lg">
      @if (edicaoViva(); as ed) {
        <p class="muted">Edição de {{ ed.data | date:'dd/MM/yyyy' }} — inscritos × presentes × batizados. <strong>Batizado</strong> movimenta o rol e emite o certificado local automaticamente.</p>
        @for (r of ed.reconciliacao; track r.candidaturaId) {
          @if (candidaturaPorId(r.candidaturaId); as c) {
            <div class="reconc-item">
              <div class="edicao-info">
                <strong>{{ c.pessoa }}</strong>
                <span class="muted">{{ base.unitName(c.unidadeId) }}</span>
              </div>
              @if (r.desfecho) {
                <ko-status-indicator [label]="desfechoLabel(r.desfecho)" [status]="r.desfecho" />
              } @else {
                <span class="reconc-actions">
                  @if (podeOrganizar()) { <ko-button label="Batizado" size="small" (clicked)="batismo.registrarDesfecho(ed.id, r.candidaturaId, 'batizado')" />
                  <ko-button label="Ausente" appearance="outlined" size="small" (clicked)="batismo.registrarDesfecho(ed.id, r.candidaturaId, 'ausente')" />
                  <ko-button label="Desistiu" appearance="text" size="small" (clicked)="batismo.registrarDesfecho(ed.id, r.candidaturaId, 'desistiu')" /> }
                </span>
              }
            </div>
          }
        }
      }
    </ko-dialog>

    <ko-dialog header="Candidatura" [visible]="candidaturaViva() !== null" (visibleChange)="!$event && selecionada.set(null)" size="md">
      @if (candidaturaViva(); as c) {
        <div class="form-grid">
          <p><strong>Candidato</strong><br>{{ c.pessoa }} <span class="meta muted small">{{ c.id }}</span></p>
          <p><strong>Igreja</strong><br>{{ base.unitName(c.unidadeId) }}</p>
          <p><strong>Etapa</strong><br><ko-status-indicator [label]="etapaLabels[c.etapa]" [status]="c.etapa" /></p>
          <p><strong>Levantado em</strong><br>{{ c.levantadoEm | date:'dd/MM/yyyy' }}</p>
          @if (c.validadoEm) { <p><strong>Validação pastoral</strong><br>{{ c.validadoPor }} · {{ c.validadoEm | date:'dd/MM/yyyy' }}</p> }
          @if (c.observacao) { <p class="form-wide"><strong>Observação</strong><br>{{ c.observacao }}</p> }
        </div>
        <section class="encontros-section">
          <h3>Encontros de preparação</h3>
          @for (e of c.encontros; track e.data + e.tema) {
            <p class="encontro-line"><span class="meta">{{ e.data | date:'dd/MM' }}</span> {{ e.tema }} — <ko-status-indicator [label]="e.presente ? 'Presente' : 'Ausente'" [status]="e.presente ? 'presente' : 'ausente'" /></p>
          } @empty {
            <p class="muted">Nenhum encontro registrado ainda.</p>
          }
        </section>
      }
    </ko-dialog>

    <ko-dialog header="Programar edição batismal" [(visible)]="novaEdicaoOpen" size="md">
      <p class="muted">A edição é centralizada no organizador territorial e publicada na agenda; as igrejas locais encaminham seus candidatos.</p>
      <form #edicaoFormRef [formGroup]="edicaoForm" (ngSubmit)="submitEdicao()" class="form-grid">
        <div class="field"><label for="ed-data">Data</label><input id="ed-data" type="date" formControlName="data" /></div>
        <div class="field"><label for="ed-hora">Horário</label><input id="ed-hora" type="time" formControlName="horario" /></div>
        <div class="field form-wide"><label for="ed-local">Local</label><input id="ed-local" formControlName="local" autocomplete="off" /></div>
        <div class="field form-wide"><label for="ed-org">Organizador</label>
          <p-select inputId="ed-org" [options]="context.allowedUnits()" optionLabel="nome" optionValue="id" formControlName="organizadorId" appendTo="body" />
        </div>
        </form>
        <ng-template koDialogActions>
          <ko-button label="Programar edição" [disabled]="edicaoForm.invalid" (clicked)="edicaoFormRef.requestSubmit()" />
        </ng-template>
    </ko-dialog>
  `,
  styles: [`
    .pipeline-strip{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));margin:0 0 20px;overflow:hidden;background:var(--color-surface-canvas);border:1px solid var(--hairline-strong);border-radius:var(--radius-card)}
    .pipeline-step{display:flex;flex-direction:column;padding:11px 14px 10px;gap:1px;border-left:1px solid var(--hairline)}
    .pipeline-step:first-child{border-left:0}
    .pipeline-step--terminal{background:var(--accent-soft)}
    .pipeline-count{color:var(--color-text-primary);font-family:var(--font-family-display);font-size:20px;font-variant-numeric:tabular-nums slashed-zero;font-weight:600;letter-spacing:-0.03em;line-height:1.1}
    .pipeline-step--terminal .pipeline-count{color:var(--color-brand-primary-strong)}
    .pipeline-label{overflow:hidden;color:var(--color-text-secondary);font-size:12px;font-weight:600;line-height:1.2;text-overflow:ellipsis;white-space:nowrap}
    .row-actions{white-space:nowrap;text-align:right}
    .pessoa-item{display:grid;gap:1px;line-height:1.3}
    .pessoa-item small{font-size:11px}
    .linklike{border:0;background:none;padding:0;color:var(--color-brand-primary-strong);font-weight:700;font-size:13px;cursor:pointer;text-align:left}
    .linklike:hover{text-decoration:underline}
    .small{font-size:11px}
    .edicao-lista{padding:0 14px}
    .edicao-item{display:flex;align-items:center;gap:var(--space-3);padding:11px 0;border-bottom:1px solid var(--hairline);flex-wrap:wrap}
    .edicao-item:last-child{border-bottom:0}
    .edicao-info{flex:1;min-width:14rem;display:flex;flex-direction:column;gap:2px;font-size:13px}
    .edicao-picker{display:flex;flex-direction:column}
    .reconc-item{display:flex;align-items:center;gap:var(--space-3);padding:10px 0;border-bottom:1px solid var(--hairline);flex-wrap:wrap}
    .reconc-item:last-child{border-bottom:0}
    .reconc-actions{display:flex;gap:4px;flex-wrap:wrap}
    .encontros-section{border-top:1px solid var(--hairline);margin-top:var(--space-3);padding-top:var(--space-3)}
    .encontros-section h3{margin:0 0 var(--space-2);font-size:13px}
    .encontro-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px}
    @media (max-width:900px){.pipeline-strip{grid-template-columns:repeat(3,minmax(0,1fr))}}
    @media (max-width:560px){.pipeline-strip{grid-template-columns:repeat(2,minmax(0,1fr))}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BatismoPage {
  readonly base = inject(GestaoBaseRepository);
  readonly batismo = inject(BatismoRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly context = inject(AppContextService);

  readonly podeGerir = computed(() => this.context.can('batismo:gerir'));
  readonly podeValidar = computed(() => this.context.can('batismo:validar'));
  readonly podeOrganizar = computed(() => this.context.can('batismo:organizar'));

  readonly etapas = ETAPA_ORDER;
  readonly etapaLabels = ETAPA_BATISMO_LABELS;

  readonly novaOpen = signal(false);
  readonly encontroOpen = signal(false);
  readonly encaminharOpen = signal(false);
  readonly novaEdicaoOpen = signal(false);
  readonly selecionada = signal<BatismoCandidatura | null>(null);
  readonly encontroCandidatura = signal<BatismoCandidatura | null>(null);
  readonly encaminharCandidatura = signal<BatismoCandidatura | null>(null);
  readonly edicaoSelecionada = signal<BatismoEdicao | null>(null);

  readonly candidaturaForm = new FormGroup({
    pessoaId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    responsavel: new FormControl('', { nonNullable: true })
  });
  readonly encontroForm = new FormGroup({
    tema: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(4)] }),
    presente: new FormControl(true, { nonNullable: true })
  });
  readonly edicaoForm = new FormGroup({
    data: new FormControl('2027-02-28', { nonNullable: true, validators: [Validators.required] }),
    horario: new FormControl('10:00', { nonNullable: true, validators: [Validators.required] }),
    local: new FormControl('Sede do Ministério', { nonNullable: true, validators: [Validators.required] }),
    organizadorId: new FormControl('sede', { nonNullable: true, validators: [Validators.required] })
  });

  /** Edição viva: o diálogo de reconciliação precisa refletir cada desfecho registrado, não o snapshot do clique. */
  readonly edicaoViva = computed(() => {
    const sel = this.edicaoSelecionada();
    return sel ? this.batismo.edicoes().find(e => e.id === sel.id) ?? null : null;
  });
  readonly candidaturaViva = computed(() => {
    const sel = this.selecionada();
    return sel ? this.batismo.candidaturas().find(c => c.id === sel.id) ?? null : null;
  });

  readonly candidaturasOrdenadas = computed(() =>
    [...this.batismo.candidaturas()].sort((a, b) => ETAPA_ORDER.indexOf(a.etapa) - ETAPA_ORDER.indexOf(b.etapa) || a.pessoa.localeCompare(b.pessoa)));
  readonly edicoesOrdenadas = computed(() => [...this.batismo.edicoes()].sort((a, b) => a.data.localeCompare(b.data)));
  readonly edicoesPlanejadas = computed(() => this.edicoesOrdenadas().filter(ed => ed.status === 'planejada'));

  readonly contagemPorEtapa = computed(() => {
    const mapa = {} as Record<EtapaCandidatoBatismo, number>;
    for (const etapa of ETAPA_ORDER) mapa[etapa] = 0;
    for (const c of this.batismo.candidaturas()) mapa[c.etapa] = (mapa[c.etapa] ?? 0) + 1;
    return mapa;
  });

  readonly candidatosElegiveis = computed(() =>
    this.pessoas.people().filter(p =>
      p.vinculo !== 'membro' &&
      !this.batismo.candidaturas().some(c => c.pessoaId === p.id && !['batizado', 'nao-batizado'].includes(c.etapa))));

  readonly candidatoOpcoes = computed(() =>
    this.candidatosElegiveis().map(p => ({
      value: p.id,
      label: p.nome,
      detalhe: `${this.base.unitName(p.unidadeId)} · ${p.vinculo}`
    })));

  readonly presencaOpcoes = [
    { value: true, label: 'Presente' },
    { value: false, label: 'Ausente' }
  ];

  presencas(c: BatismoCandidatura): number {
    return c.encontros.filter(e => e.presente).length;
  }

  reconciliados(ed: BatismoEdicao): number {
    return ed.reconciliacao.filter(r => r.desfecho).length;
  }

  candidaturaPorId(id: string): BatismoCandidatura | undefined {
    return this.batismo.candidaturas().find(c => c.id === id);
  }

  desfechoLabel(desfecho: 'batizado' | 'ausente' | 'desistiu' | undefined): string {
    return desfecho === 'batizado' ? 'Batizado' : desfecho === 'ausente' ? 'Ausente' : desfecho === 'desistiu' ? 'Desistiu' : 'Pendente';
  }

  abrirNovaCandidatura(): void {
    const primeira = this.candidatosElegiveis()[0];
    this.candidaturaForm.reset({ pessoaId: primeira?.id ?? '', responsavel: '' });
    this.novaOpen.set(true);
  }

  submitCandidatura(): void {
    if (this.candidaturaForm.invalid) return;
    const values = this.candidaturaForm.getRawValue();
    const pessoa = this.pessoas.people().find(p => p.id === values.pessoaId);
    if (!pessoa) return;
    this.batismo.criarCandidatura(values.pessoaId, pessoa.unidadeId, values.responsavel || undefined);
    this.novaOpen.set(false);
  }

  abrirEncontro(c: BatismoCandidatura): void {
    this.encontroCandidatura.set(c);
    this.encontroForm.reset({ tema: '', presente: true });
    this.encontroOpen.set(true);
  }

  submitEncontro(): void {
    const c = this.encontroCandidatura();
    if (!c || this.encontroForm.invalid) return;
    const values = this.encontroForm.getRawValue();
    this.batismo.registrarEncontro(c.id, values.tema, values.presente);
    this.encontroOpen.set(false);
  }

  abrirEncaminhar(c: BatismoCandidatura): void {
    this.encaminharCandidatura.set(c);
    this.encaminharOpen.set(true);
  }

  submitEdicao(): void {
    if (this.edicaoForm.invalid) return;
    const values = this.edicaoForm.getRawValue();
    this.batismo.criarEdicao({ organizadorId: this.context.homeUnit().id, data: values.data, horario: values.horario, local: values.local });
    this.novaEdicaoOpen.set(false);
  }
}
