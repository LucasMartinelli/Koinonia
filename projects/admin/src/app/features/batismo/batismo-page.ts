import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { BatismoRepository } from '../../core/data/batismo.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { BatismoCandidatura, BatismoEdicao, ETAPA_BATISMO_LABELS, EtapaCandidatoBatismo } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

const ETAPA_ORDER: EtapaCandidatoBatismo[] = ['levantado', 'em-preparacao', 'apto', 'encaminhado', 'batizado', 'nao-batizado'];

@Component({
  selector: 'app-batismo-page',
  imports: [DatePipe, ReactiveFormsModule, Dialog, KoButtonComponent, KoTagComponent, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Batismo" subtitle="Pipeline local de candidatos e edições batismais do organizador territorial">
      <div class="page-actions">
        <ko-button label="Nova candidatura" icon="pi pi-plus" (clicked)="abrirNovaCandidatura()" />
        <ko-button label="Programar edição" appearance="outlined" icon="pi pi-calendar" (clicked)="novaEdicaoOpen.set(true)" />
      </div>
    </ko-page-header>

    <section class="pipeline-strip">
      @for (etapa of etapas; track etapa) {
        <div class="pipeline-step" [class.pipeline-step--terminal]="etapa === 'batizado'">
          <span class="pipeline-count mono">{{ contagemPorEtapa()[etapa] ?? 0 }}</span>
          <span class="pipeline-label">{{ etapaLabels[etapa] }}</span>
        </div>
      }
    </section>

    <section class="panel">
      <h2>Candidatos em acompanhamento</h2>
      <p class="muted">Levantar candidato é ato da Igreja local. A conclusão do curso não autoriza sozinha — a validação pastoral é ato humano separado.</p>
      <table class="data-table">
        <thead><tr><th>Candidato</th><th>Igreja</th><th>Etapa</th><th>Preparação</th><th>Responsável</th><th></th></tr></thead>
        <tbody>
          @for (c of candidaturasOrdenadas(); track c.id) {
            <tr>
              <td><button type="button" class="linklike" (click)="selecionada.set(c)">{{ c.pessoa }}</button><br><span class="mono muted small">{{ c.id }} · levantado em {{ c.levantadoEm | date:'dd/MM/yyyy' }}</span></td>
              <td>{{ base.unitName(c.unidadeId) }}</td>
              <td><ko-tag [value]="etapaLabels[c.etapa]" [severity]="etapaSeverity(c.etapa)" /></td>
              <td>
                {{ c.encontros.length }} encontro(s) — {{ presencas(c) }} presença(s)
                @if (c.validadoEm) { <br><span class="muted small">validado em {{ c.validadoEm | date:'dd/MM/yyyy' }}</span> }
                @if (c.edicaoId) { <br><span class="muted small mono">{{ c.edicaoId }}</span> }
              </td>
              <td>{{ c.responsavelPreparacao ?? '—' }}</td>
              <td class="row-actions">
                @if (c.etapa === 'levantado' || c.etapa === 'em-preparacao') {
                  <ko-button label="Encontro" appearance="text" size="small" (clicked)="abrirEncontro(c)" />
                  <ko-button label="Validar preparação" appearance="text" size="small" (clicked)="batismo.validarPreparacao(c.id)" />
                }
                @if (c.etapa === 'apto') {
                  <ko-button label="Encaminhar" appearance="text" size="small" (clicked)="abrirEncaminhar(c)" />
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="muted">Nenhuma candidatura no escopo atual. Levante o primeiro candidato pelo botão acima.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <section class="panel">
      <h2>Edições batismais</h2>
      <p class="muted">A edição é do organizador territorial — as igrejas locais encaminham candidatos e, após a cerimônia, reconciliam inscritos × presentes × batizados.</p>
      @for (ed of edicoesOrdenadas(); track ed.id) {
        <div class="edicao-item">
          <div class="edicao-info">
            <strong>{{ ed.data | date:'dd/MM/yyyy' }} · {{ ed.horario }}</strong>
            <span class="muted">{{ ed.local }} — organizador: {{ base.unitName(ed.organizadorId) }}</span>
            <span class="mono muted small">{{ ed.id }} · {{ ed.reconciliacao.length }} inscrito(s) · {{ reconciliados(ed) }} reconciliado(s)</span>
          </div>
          <ko-tag [value]="ed.status" [severity]="ed.status === 'realizada' ? 'success' : 'info'" />
          <ko-button label="Reconciliação" appearance="text" size="small" [disabled]="ed.reconciliacao.length === 0" (clicked)="edicaoSelecionada.set(ed)" />
        </div>
      } @empty {
        <p class="muted">Nenhuma edição programada.</p>
      }
    </section>

    <p-dialog header="Nova candidatura ao batismo" [(visible)]="novaOpen" [modal]="true" [style]="{width: '34rem'}">
      <form [formGroup]="candidaturaForm" (ngSubmit)="submitCandidatura()" class="form-grid">
        <div class="field form-wide"><label for="cb-pessoa">Pessoa</label>
          <select id="cb-pessoa" formControlName="pessoaId">
            @for (p of candidatosElegiveis(); track p.id) { <option [value]="p.id">{{ p.nome }} — {{ base.unitName(p.unidadeId) }} ({{ p.vinculo }})</option> }
          </select>
          @if (candidatosElegiveis().length === 0) { <small class="muted">Nenhum congregado elegível no escopo — membros já batizados e candidaturas em andamento não aparecem.</small> }
        </div>
        <div class="field form-wide"><label for="cb-resp">Responsável pela preparação (opcional)</label><input id="cb-resp" formControlName="responsavel" autocomplete="off" placeholder="Ex.: pastor ou obreiro designado" /></div>
        <div class="form-wide"><ko-button label="Levantar candidatura" type="submit" [disabled]="candidaturaForm.invalid || candidatosElegiveis().length === 0" /></div>
      </form>
    </p-dialog>

    <p-dialog header="Registrar encontro de preparação" [(visible)]="encontroOpen" [modal]="true" [style]="{width: '32rem'}">
      @if (encontroCandidatura(); as c) {
        <p class="muted">Curso pré-batismo de <strong>{{ c.pessoa }}</strong> — {{ c.encontros.length }} encontro(s) já registrado(s).</p>
        <form [formGroup]="encontroForm" (ngSubmit)="submitEncontro()" class="form-grid">
          <div class="field form-wide"><label for="enc-tema">Tema do encontro</label><input id="enc-tema" formControlName="tema" autocomplete="off" /></div>
          <div class="field"><label for="enc-presenca">Presença</label>
            <select id="enc-presenca" formControlName="presente"><option [value]="true">Presente</option><option [value]="false">Ausente</option></select>
          </div>
          <div class="form-wide"><ko-button label="Registrar encontro" type="submit" [disabled]="encontroForm.invalid" /></div>
        </form>
      }
    </p-dialog>

    <p-dialog header="Encaminhar para edição batismal" [(visible)]="encaminharOpen" [modal]="true" [style]="{width: '32rem'}">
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
                <ko-button label="Encaminhar" size="small" (clicked)="batismo.encaminharParaEdicao(c.id, ed.id); encaminharOpen.set(false)" />
              </div>
            }
          </div>
        } @else {
          <p class="muted">Nenhuma edição planejada no momento — programe uma edição ou aguarde o organizador territorial.</p>
        }
      }
    </p-dialog>

    <p-dialog header="Reconciliação pós-cerimônia" [visible]="edicaoViva() !== null" (visibleChange)="!$event && edicaoSelecionada.set(null)" [modal]="true" [style]="{width: '36rem'}">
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
                <ko-tag [value]="r.desfecho" [severity]="r.desfecho === 'batizado' ? 'success' : 'warn'" />
              } @else {
                <span class="reconc-actions">
                  <ko-button label="Batizado" size="small" (clicked)="batismo.registrarDesfecho(ed.id, r.candidaturaId, 'batizado')" />
                  <ko-button label="Ausente" appearance="outlined" size="small" (clicked)="batismo.registrarDesfecho(ed.id, r.candidaturaId, 'ausente')" />
                  <ko-button label="Desistiu" appearance="text" size="small" (clicked)="batismo.registrarDesfecho(ed.id, r.candidaturaId, 'desistiu')" />
                </span>
              }
            </div>
          }
        }
      }
    </p-dialog>

    <p-dialog header="Candidatura" [visible]="candidaturaViva() !== null" (visibleChange)="!$event && selecionada.set(null)" [modal]="true" [style]="{width: '34rem'}">
      @if (candidaturaViva(); as c) {
        <div class="form-grid">
          <p><strong>Candidato</strong><br>{{ c.pessoa }} <span class="mono muted small">{{ c.id }}</span></p>
          <p><strong>Igreja</strong><br>{{ base.unitName(c.unidadeId) }}</p>
          <p><strong>Etapa</strong><br><ko-tag [value]="etapaLabels[c.etapa]" [severity]="etapaSeverity(c.etapa)" /></p>
          <p><strong>Levantado em</strong><br>{{ c.levantadoEm | date:'dd/MM/yyyy' }}</p>
          @if (c.validadoEm) { <p><strong>Validação pastoral</strong><br>{{ c.validadoPor }} · {{ c.validadoEm | date:'dd/MM/yyyy' }}</p> }
          @if (c.observacao) { <p class="form-wide"><strong>Observação</strong><br>{{ c.observacao }}</p> }
        </div>
        <section class="encontros-section">
          <h3>Encontros de preparação</h3>
          @for (e of c.encontros; track e.data + e.tema) {
            <p class="encontro-line"><span class="mono">{{ e.data | date:'dd/MM' }}</span> {{ e.tema }} — <ko-tag [value]="e.presente ? 'presente' : 'ausente'" [severity]="e.presente ? 'success' : 'warn'" /></p>
          } @empty {
            <p class="muted">Nenhum encontro registrado ainda.</p>
          }
        </section>
      }
    </p-dialog>

    <p-dialog header="Programar edição batismal" [(visible)]="novaEdicaoOpen" [modal]="true" [style]="{width: '32rem'}">
      <p class="muted">A edição é centralizada no organizador territorial e publicada na agenda; as igrejas locais encaminham seus candidatos.</p>
      <form [formGroup]="edicaoForm" (ngSubmit)="submitEdicao()" class="form-grid">
        <div class="field"><label for="ed-data">Data</label><input id="ed-data" type="date" formControlName="data" /></div>
        <div class="field"><label for="ed-hora">Horário</label><input id="ed-hora" type="time" formControlName="horario" /></div>
        <div class="field form-wide"><label for="ed-local">Local</label><input id="ed-local" formControlName="local" autocomplete="off" /></div>
        <div class="field form-wide"><label for="ed-org">Organizador</label>
          <select id="ed-org" formControlName="organizadorId">@for (unit of context.allowedUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }</select>
        </div>
        <div class="form-wide"><ko-button label="Programar edição" type="submit" [disabled]="edicaoForm.invalid" /></div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .page-actions{display:flex;gap:var(--space-2)}
    .pipeline-strip{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:var(--space-2);margin-bottom:var(--space-4)}
    .pipeline-step{background:var(--color-surface-canvas);border:1px solid var(--color-border-subtle);border-radius:8px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
    .pipeline-step--terminal{background:color-mix(in srgb, var(--color-brand-primary) 6%, white)}
    .pipeline-count{font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}
    .pipeline-label{font-size:11px;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:.04em;font-weight:600}
    .panel{background:var(--color-surface-canvas);border:1px solid var(--color-border-subtle);border-radius:8px;padding:var(--space-4);margin-bottom:var(--space-4)}
    .panel h2{margin:0 0 4px;font-size:15px}
    .data-table{width:100%;border-collapse:collapse;margin-top:var(--space-3);font-size:13px}
    .data-table th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:var(--color-text-secondary);padding:6px 8px;border-bottom:1px solid var(--color-border-subtle)}
    .data-table td{padding:8px;border-bottom:1px solid var(--color-border-subtle);vertical-align:top}
    .data-table tr:last-child td{border-bottom:0}
    .row-actions{white-space:nowrap;text-align:right}
    .linklike{border:0;background:none;padding:0;color:var(--color-brand-primary-strong);font-weight:600;font-size:13px;cursor:pointer;text-align:left}
    .linklike:hover{text-decoration:underline}
    .small{font-size:11px}
    .edicao-item{display:flex;align-items:center;gap:var(--space-3);padding:10px 0;border-bottom:1px solid var(--color-border-subtle);flex-wrap:wrap}
    .edicao-item:last-child{border-bottom:0}
    .edicao-info{flex:1;min-width:14rem;display:flex;flex-direction:column;gap:2px;font-size:13px}
    .edicao-picker{display:flex;flex-direction:column}
    .reconc-item{display:flex;align-items:center;gap:var(--space-3);padding:10px 0;border-bottom:1px solid var(--color-border-subtle);flex-wrap:wrap}
    .reconc-item:last-child{border-bottom:0}
    .reconc-actions{display:flex;gap:4px;flex-wrap:wrap}
    .encontros-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .encontros-section h3{margin:0 0 var(--space-2);font-size:13px}
    .encontro-line{display:flex;align-items:center;gap:6px;margin:0 0 4px;font-size:13px}
    @media (max-width:900px){.pipeline-strip{grid-template-columns:repeat(3,minmax(0,1fr))}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BatismoPage {
  readonly base = inject(GestaoBaseRepository);
  readonly batismo = inject(BatismoRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly context = inject(AppContextService);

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

  presencas(c: BatismoCandidatura): number {
    return c.encontros.filter(e => e.presente).length;
  }

  reconciliados(ed: BatismoEdicao): number {
    return ed.reconciliacao.filter(r => r.desfecho).length;
  }

  candidaturaPorId(id: string): BatismoCandidatura | undefined {
    return this.batismo.candidaturas().find(c => c.id === id);
  }

  etapaSeverity(etapa: EtapaCandidatoBatismo): 'success' | 'info' | 'warn' | 'danger' {
    if (etapa === 'batizado') return 'success';
    if (etapa === 'nao-batizado') return 'danger';
    if (etapa === 'apto' || etapa === 'encaminhado') return 'info';
    return 'warn';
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
    this.batismo.criarEdicao({ organizadorId: values.organizadorId, data: values.data, horario: values.horario, local: values.local });
    this.novaEdicaoOpen.set(false);
  }
}
