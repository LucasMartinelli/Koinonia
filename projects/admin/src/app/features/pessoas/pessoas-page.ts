import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { DocumentosRepository } from '../../core/data/documentos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { Person, REQUEST_TYPES, VinculoPessoa } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { StatusSeverityPipe } from '../../shared/pipes/status-severity.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { inputValue } from '../../shared/input-value';
import { MOCK_TODAY, somarDias } from '../../core/clock';
import { apenasDigitos, cpfValido, mascararCpf } from '../../core/identity/cpf';

const VINCULO_OPTIONS: { value: VinculoPessoa; label: string }[] = [
  { value: 'membro', label: 'Membro' },
  { value: 'congregado', label: 'Congregado' },
  { value: 'visitante', label: 'Visitante' },
  { value: 'candidato-batismo', label: 'Candidato a batismo' }
];

function nomeCompletoValidator(control: AbstractControl): ValidationErrors | null {
  const partes = String(control.value ?? '').trim().split(/\s+/).filter(Boolean);
  return partes.length >= 2 ? null : { nomeIncompleto: true };
}

function cpfOpcionalValidator(control: AbstractControl): ValidationErrors | null {
  const digitos = apenasDigitos(String(control.value ?? ''));
  if (digitos.length === 0) return null;
  return cpfValido(digitos) ? null : { cpfInvalido: true };
}

function normalizarNome(nome: string): string {
  return nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

@Component({
  selector: 'app-pessoas-page',
  imports: [DatePipe, RouterLink, ReactiveFormsModule, InputText, Dialog, KoButtonComponent, KoTagComponent, StatusSeverityPipe, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Pessoas" description="Cadastro de membros, congregados e candidatos a batismo.">
      <a class="header-link" routerLink="/gestao/pessoas/pre-habilitar">Pré-habilitar acesso</a>
      <ko-button label="Importar lista" appearance="text" (clicked)="openImport()" />
      <ko-button label="Nova pessoa" appearance="outlined" (clicked)="openCreate()" />
    </ko-page-header>

    <section class="panel aniversarios">
      <header class="panel__header">
        <h2>Aniversariantes — dezembro/2026</h2>
        <span class="aniversarios-actions">
          <ko-button label="Exportar lista do mês" appearance="text" size="small" [disabled]="aniversariantesMes().length === 0" (clicked)="exportarAniversariantes()" />
        </span>
      </header>
      <div class="aniversarios-grid">
        <div>
          <h3>Esta semana ({{ diaMes(MOCK_TODAY) }} a {{ diaMes(fimDaSemana) }})</h3>
          @for (item of aniversariantesSemana(); track item.person.id) {
            <p class="aniversario-line">
              <span class="mono aniversario-data">{{ item.diaMes }}</span>
              <span class="avatar avatar--sm" [style.background-image]="item.person.foto ? 'url(' + item.person.foto + ')' : null">{{ item.person.foto ? '' : iniciais(item.person.nome) }}</span>
              <strong>{{ item.person.nome }}</strong>
              <small class="muted">{{ base.unitName(item.person.unidadeId) }}</small>
              @if (menorDeIdade(item.person)) { <ko-tag value="menor de idade" severity="secondary" /> }
            </p>
          } @empty {
            <p class="muted">Nenhum aniversariante nos próximos 7 dias.</p>
          }
        </div>
        <div>
          <h3>Restante do mês</h3>
          @for (item of aniversariantesRestanteMes(); track item.person.id) {
            <p class="aniversario-line">
              <span class="mono aniversario-data">{{ item.diaMes }}</span>
              <span class="avatar avatar--sm" [style.background-image]="item.person.foto ? 'url(' + item.person.foto + ')' : null">{{ item.person.foto ? '' : iniciais(item.person.nome) }}</span>
              <strong>{{ item.person.nome }}</strong>
              <small class="muted">{{ base.unitName(item.person.unidadeId) }}</small>
              @if (menorDeIdade(item.person)) { <ko-tag value="menor de idade" severity="secondary" /> }
            </p>
          } @empty {
            <p class="muted">Nenhum outro aniversariante em dezembro.</p>
          }
        </div>
      </div>
      <p class="aniversarios-nota muted">A lista operacional nunca mostra ano de nascimento nem telefone. Divulgação mais ampla depende de preferência da pessoa e não exibe aniversário de menores — {{ semNascimento() }} cadastro(s) ainda sem data de nascimento.</p>
    </section>

    <div class="filters">
      <input pInputText class="search-input" placeholder="Buscar por nome, cargo ou unidade…" aria-label="Buscar pessoa por nome, cargo ou unidade" [value]="term()" (input)="term.set(inputValue($event))" />
      <span class="muted">{{ filtered().length }} de {{ pessoas.people().length }} registros</span>
    </div>

    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Nome</th><th>Cargo</th><th>Unidade</th><th>Completude</th><th>Situação</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (person of filtered(); track person.id) {
            <tr>
              <td class="mono">{{ person.id }}</td>
              <td>
                <span class="pessoa-cell">
                  <span class="avatar avatar--sm" [style.background-image]="person.foto ? 'url(' + person.foto + ')' : null">{{ person.foto ? '' : iniciais(person.nome) }}</span>
                  <span><strong>{{ person.nome }}</strong><br><small class="muted">{{ person.telefone || 'sem telefone' }}</small></span>
                </span>
              </td>
              <td>{{ person.papel }}<br><small class="muted">{{ person.vinculo }}</small></td>
              <td>{{ base.unitName(person.unidadeId) }}</td>
              <td>
                @for (pendencia of pendenciasCadastro(person); track pendencia) {
                  <ko-tag [value]="'sem ' + pendencia" severity="warn" />
                } @empty {
                  <ko-tag value="completo" severity="success" />
                }
              </td>
              <td><ko-tag [value]="person.situacao" [severity]="person.situacao | statusSeverity" /></td>
              <td class="row-actions"><ko-button label="Ficha" appearance="text" size="small" (clicked)="selected.set(person)" /></td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted">Nenhuma pessoa encontrada.</td></tr>
          }
        </tbody>
      </table>
    </section>

    <p-dialog header="Ficha da pessoa" [visible]="selected() !== null" (visibleChange)="!$event && selected.set(null)" [modal]="true" [style]="{width: '38rem'}">
      @if (selected(); as person) {
        <div class="ficha-topo">
          <span class="avatar avatar--lg" [style.background-image]="person.foto ? 'url(' + person.foto + ')' : null">{{ person.foto ? '' : iniciais(person.nome) }}</span>
          <div>
            <strong>{{ person.nome }}</strong><br>
            <small class="muted mono">{{ person.id }} · {{ base.unitName(person.unidadeId) }}</small><br>
            @for (pendencia of pendenciasCadastro(person); track pendencia) {
              <ko-tag [value]="'sem ' + pendencia" severity="warn" />
            }
          </div>
        </div>
        <div class="form-grid">
          <p><strong>Vínculo</strong><br>{{ person.vinculo }} · {{ person.situacao }}@if (person.dataAdmissao) { · desde {{ dataBr(person.dataAdmissao) }} }</p>
          <p><strong>Nascimento</strong><br>{{ person.nascimento ? dataBr(person.nascimento) : 'não informado' }}</p>
          <p><strong>Telefone</strong><br>{{ person.telefone || 'não informado' }}</p>
          <p><strong>E-mail</strong><br>{{ person.email || 'não informado' }}</p>
          <p><strong>CPF</strong><br><span class="mono">{{ person.cpf ? mascararCpf(person.cpf) : 'não informado' }}</span></p>
          <p><strong>Cargo declarado</strong><br>{{ person.papel }}</p>
          <p><strong>Código legado</strong><br><span class="mono">{{ person.codigoLegado ?? 'sem código legado' }}</span></p>
        </div>

        <div class="header-actions">
          <ko-button label="Editar dados cadastrais" appearance="outlined" size="small" (clicked)="openEdit(person)" />
        </div>

        <section class="ficha-section">
          <h3>Solicitações desta pessoa</h3>
          @for (request of requestsOf(person); track request.id) {
            <p class="ficha-line">
              <span class="mono">{{ request.id }}</span> {{ request.tipo }} —
              <ko-tag [value]="request.status" [severity]="request.status | statusSeverity" />
            </p>
          } @empty {
            <p class="muted">Nenhuma solicitação vinculada.</p>
          }
        </section>


        <section class="ficha-section">
          <h3>Movimentações do rol</h3>
          @for (movement of movementsOf(person); track movement.id) {
            <p class="ficha-line">
              <span class="mono">{{ movement.id }}</span> {{ movement.tipo }} —
              @if (movement.deUnidadeId) { {{ base.unitName(movement.deUnidadeId) }} → }{{ base.unitName(movement.paraUnidadeId ?? person.unidadeId) }}
              <small class="muted">{{ movement.data | date:'dd/MM/yyyy' }} · {{ movement.autoridade }}</small>
            </p>
          } @empty {
            <p class="muted">Nenhuma movimentação registrada.</p>
          }
        </section>

        <section class="ficha-section">
          <h3>Documentos vinculados</h3>
          @for (doc of documentsOf(person); track doc.id) {
            <p class="ficha-line"><span class="mono">{{ doc.id }}</span> {{ doc.tipo }} — <ko-tag [value]="doc.status" [severity]="doc.status === 'emitido' ? 'success' : 'warn'" /></p>
          } @empty {
            <p class="muted">Nenhum documento vinculado.</p>
          }
        </section>

        <p class="muted">A ação abaixo inicia o trâmite da secretaria; a solicitação entra na fila da unidade como pendente.</p>
        <div class="header-actions">
          <ko-button label="Iniciar solicitação/documento" (clicked)="openRequestFor(person)" />
        </div>
      }
    </p-dialog>

    <p-dialog header="Nova solicitação" [(visible)]="requestOpen" [modal]="true" [style]="{width: '36rem'}">
      @if (requestPerson(); as person) {
        <form [formGroup]="requestForm" (ngSubmit)="submitRequest()" class="form-grid">
          <p class="form-wide"><strong>{{ person.nome }}</strong> · {{ base.unitName(person.unidadeId) }}<br><small class="muted">A solicitação entra como pendente e fica visível para secretaria setorial e pastor/dirigente autorizado.</small></p>
          <div class="field">
            <label for="request-type">Tipo de trâmite</label>
            <select id="request-type" formControlName="tipo">
              @for (type of requestTypes; track type) { <option [value]="type">{{ type }}</option> }
            </select>
          </div>
          @if ((requestForm.controls.tipo.value === 'Carta de transferência' || requestForm.controls.tipo.value === 'Carta de mudança')) {
            <div class="field">
              <label for="request-destino">Unidade de destino</label>
              <select id="request-destino" formControlName="destinoId">
                <option value="" disabled>Selecione a igreja de destino…</option>
                @for (unit of destinoOptions(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
              </select>
              @if (destinoMissing()) { <small class="field-error">Transferência exige unidade de destino.</small> }
            </div>
          }
          <div class="field form-wide">
            <label for="request-detail">Detalhe ou justificativa</label>
            <textarea id="request-detail" formControlName="detalhe" rows="3"></textarea>
            @if (requestForm.controls.detalhe.touched && requestForm.controls.detalhe.invalid) { <small class="field-error">Descreva o motivo com ao menos 10 caracteres.</small> }
          </div>
          <p class="muted form-wide">Tipos documentais emitem documento somente após aprovação autorizada. Cartas de transferência/mudança passam por <strong>aprovação da origem</strong> e depois <strong>aceite do destino</strong>; o vínculo só muda na segunda etapa.</p>
          <div class="form-wide"><ko-button label="Abrir solicitação" type="submit" [disabled]="requestForm.invalid" /></div>
        </form>
      }
    </p-dialog>

    <p-dialog header="Importar pessoas" [(visible)]="importOpen" [modal]="true" [style]="{width: '42rem'}">
      <div class="form-grid">
        <p class="form-wide muted">Cole uma lista no formato <span class="mono">Nome; telefone</span>, uma pessoa por linha. A prévia aponta duplicados por nome exato, mas homônimos podem ser pessoas diferentes. Duplicados ficam fora da importação por padrão; revise linha a linha para incluir um homônimo como pessoa distinta.</p>
        <div class="field form-wide">
          <label for="import-paste">Lista de pessoas</label>
          <textarea id="import-paste" rows="5" [value]="importText()" (input)="parseImport(inputValue($event))" placeholder="Mariana Souza; (11) 98812-3401&#10;Felipe Oliveira; (11) 97745-2208"></textarea>
        </div>
        <div class="field">
          <label for="import-unit">Unidade de destino</label>
          <select id="import-unit" [value]="importUnit()" (change)="importUnit.set(inputValue($event))">
            @for (unit of operationalUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
          </select>
        </div>
        <div class="field">
          <span class="field-label">Resumo da prévia</span>
          <p class="import-summary">
            <strong>{{ importValid().length }}</strong> válidas ·
            <strong>{{ importRows().filter(r => r.problema === 'duplicado').length }}</strong> duplicadas ·
            <strong>{{ importRows().filter(r => r.problema === 'inválido').length }}</strong> inválidas
          </p>
        </div>
        @if (importRows().length > 0) {
          <div class="form-wide import-preview table-scroll">
            <table class="dense-table">
              <thead><tr><th>Linha</th><th>Nome</th><th>Telefone</th><th>Situação</th></tr></thead>
              <tbody>
                @for (row of importRows(); track row.linha) {
                  <tr>
                    <td class="mono">{{ row.linha }}</td>
                    <td>{{ row.nome || '—' }}</td>
                    <td class="mono">{{ row.telefone || '—' }}</td>
                    <td>
                      <ko-tag [value]="row.problema === 'duplicado' && row.incluir ? 'revisada' : row.problema ?? 'válida'" [severity]="row.problema === 'duplicado' ? (row.incluir ? 'info' : 'warn') : row.problema === 'inválido' ? 'danger' : 'success'" />
                      @if (row.problema === 'duplicado') {
                        <button type="button" class="import-review" (click)="toggleImportRow(row.linha)">{{ row.incluir ? 'não importar' : 'importar como pessoa distinta' }}</button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
        <div class="form-wide header-actions">
          <ko-button label="Confirmar importação" [disabled]="importValid().length === 0" (clicked)="submitImport()" />
        </div>
      </div>
    </p-dialog>

    <p-dialog [header]="editingId() ? 'Editar dados cadastrais' : 'Nova pessoa'" [(visible)]="newOpen" [modal]="true" [style]="{width: '38rem'}">
      @if (dedupCandidatos(); as candidatos) {
        <div class="form-grid">
          <p class="form-wide"><strong>Possível cadastro já existente.</strong> Antes de gravar, confira se a pessoa já está cadastrada — duplicar cadastro fragmenta histórico, solicitações e movimentações do rol.</p>
          @for (candidato of candidatos; track candidato.id) {
            <p class="ficha-line form-wide">
              <span class="avatar avatar--sm" [style.background-image]="candidato.foto ? 'url(' + candidato.foto + ')' : null">{{ candidato.foto ? '' : iniciais(candidato.nome) }}</span>
              <span><strong>{{ candidato.nome }}</strong> <span class="mono">{{ candidato.id }}</span><br>
              <small class="muted">{{ base.unitName(candidato.unidadeId) }}@if (candidato.nascimento) { · nasc. {{ diaMes(candidato.nascimento) }} } · {{ motivoDedup(candidato) }}</small></span>
              <ko-button label="Abrir ficha" appearance="text" size="small" (clicked)="abrirExistente(candidato)" />
            </p>
          }
          <div class="form-wide header-actions">
            <ko-button label="Voltar e revisar" appearance="text" (clicked)="dedupCandidatos.set(null)" />
            <ko-button label="Não é a mesma pessoa — cadastrar" severity="danger" appearance="outlined" (clicked)="confirmarNovoMesmoAssim()" />
          </div>
        </div>
      } @else {
        <form [formGroup]="form" (ngSubmit)="submitNewPerson()" class="form-grid">
          <div class="field form-wide foto-field">
            <span class="avatar avatar--lg" [style.background-image]="fotoPreview() ? 'url(' + fotoPreview() + ')' : null">{{ fotoPreview() ? '' : iniciais(form.controls.nome.value || '?') }}</span>
            <span>
              <label for="person-foto" class="field-label">Foto cadastral</label>
              <input id="person-foto" type="file" accept="image/*" (change)="fotoSelecionada($event)" />
              <small class="muted">Uso interno da secretaria — identificação e carteira de membro. Não aparece em listas comemorativas.</small>
              @if (fotoPreview()) { <button type="button" class="import-review" (click)="fotoPreview.set(null)">remover foto</button> }
            </span>
          </div>
          <div class="field form-wide">
            <label for="person-nome">Nome completo</label>
            <input id="person-nome" formControlName="nome" autocomplete="off" />
            @if (form.controls.nome.touched && form.controls.nome.errors?.['required']) { <small class="field-error">Informe o nome completo.</small> }
            @if (form.controls.nome.touched && form.controls.nome.errors?.['nomeIncompleto']) { <small class="field-error">Informe nome e sobrenome.</small> }
          </div>
          <div class="field">
            <label for="person-vinculo">Categoria de vínculo</label>
            <select id="person-vinculo" formControlName="vinculo">
              @for (opt of vinculoOptions; track opt.value) { <option [value]="opt.value">{{ opt.label }}</option> }
            </select>
          </div>
          <div class="field">
            <label for="person-inicio">Início do vínculo</label>
            <input id="person-inicio" type="date" formControlName="dataAdmissao" />
            @if (form.controls.dataAdmissao.touched && form.controls.dataAdmissao.invalid) { <small class="field-error">Confira a data de início do vínculo.</small> }
          </div>
          <div class="field">
            <label for="person-unit">Unidade</label>
            <select id="person-unit" formControlName="unidadeId">
              @for (unit of operationalUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
            </select>
          </div>
          <div class="field">
            <label for="person-nascimento">Data de nascimento</label>
            <input id="person-nascimento" type="date" formControlName="nascimento" />
          </div>
          <div class="field">
            <label for="person-telefone">Telefone</label>
            <input id="person-telefone" formControlName="telefone" autocomplete="off" />
          </div>
          <div class="field">
            <label for="person-email">E-mail</label>
            <input id="person-email" type="email" formControlName="email" autocomplete="off" />
            @if (form.controls.email.touched && form.controls.email.invalid) { <small class="field-error">Confira o endereço de e-mail.</small> }
          </div>
          <div class="field">
            <label for="person-cpf">CPF (opcional)</label>
            <input id="person-cpf" formControlName="cpf" autocomplete="off" placeholder="somente números" />
            @if (form.controls.cpf.touched && form.controls.cpf.invalid) { <small class="field-error">Confira os números digitados — este CPF não é válido.</small> }
          </div>
          <p class="muted form-wide">Telefone, e-mail e nascimento são opcionais no cadastro inicial, mas alimentam aniversariantes, contato e deduplicação — cadastros incompletos entram no relatório de completude. A pessoa entra com situação ativa.</p>
          <div class="form-wide"><ko-button [label]="editingId() ? 'Salvar alterações' : 'Cadastrar pessoa'" type="submit" [disabled]="form.invalid" /></div>
        </form>
      }
    </p-dialog>
  `,
  styles: [`
    .header-link{display:inline-flex;align-items:center;min-height:32px;font-size:13px;font-weight:700;color:var(--color-brand-primary-strong);text-decoration:none;padding:0 4px}
    .header-link:hover,.header-link:focus-visible{text-decoration:underline}
    .ficha-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .ficha-section h3{margin:0 0 var(--space-2);font-size:13px}
    .ficha-line{display:flex;align-items:center;gap:var(--space-2);margin:0 0 4px;font-size:13px}
    .import-review{display:block;margin-top:3px;border:0;background:transparent;padding:0;color:var(--color-brand-primary-strong);font-size:11px;font-weight:700;cursor:pointer;text-decoration:underline}
    .avatar{display:inline-flex;align-items:center;justify-content:center;flex:none;border-radius:50%;background-color:color-mix(in srgb, var(--color-brand-primary) 14%, var(--color-surface-canvas));background-size:cover;background-position:center;color:var(--color-brand-primary-strong);font-weight:700;text-transform:uppercase}
    .avatar--sm{width:28px;height:28px;font-size:10px}
    .avatar--lg{width:56px;height:56px;font-size:18px}
    .pessoa-cell{display:inline-flex;align-items:center;gap:var(--space-2)}
    .ficha-topo{display:flex;align-items:center;gap:var(--space-3);margin-bottom:var(--space-3)}
    .foto-field{display:flex;align-items:center;gap:var(--space-3)}
    .foto-field input[type=file]{font-size:12px}
    .aniversarios{margin-bottom:var(--space-3)}
    .aniversarios-actions{display:inline-flex}
    .aniversarios-grid{display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3);padding:0 var(--space-4)}
    .aniversarios-grid h3{margin:0 0 var(--space-2);font-size:13px}
    .aniversario-line{display:flex;align-items:center;gap:var(--space-2);margin:0 0 6px;font-size:13px}
    .aniversario-data{min-width:44px;font-weight:700}
    .aniversarios-nota{padding:var(--space-2) var(--space-4) var(--space-3);margin:0;font-size:12px}
    @media (max-width:760px){.aniversarios-grid{grid-template-columns:1fr}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PessoasPage {
  readonly inputValue = inputValue;
  readonly base = inject(GestaoBaseRepository);
  readonly documentos = inject(DocumentosRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly context = inject(AppContextService);
  private readonly route = inject(ActivatedRoute);

  readonly MOCK_TODAY = MOCK_TODAY;
  readonly mascararCpf = mascararCpf;
  readonly vinculoOptions = VINCULO_OPTIONS;
  readonly fimDaSemana = somarDias(MOCK_TODAY, 6);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const id = params.get('pessoa');
      if (!id) return;
      const person = this.pessoas.people().find(item => item.id === id);
      if (person) this.selected.set(person);
    });
  }
  readonly term = signal('');
  readonly selected = signal<Person | null>(null);
  readonly newOpen = signal(false);
  readonly editingId = signal<string | null>(null);
  readonly fotoPreview = signal<string | null>(null);
  readonly dedupCandidatos = signal<Person[] | null>(null);
  readonly requestOpen = signal(false);
  readonly requestPerson = signal<Person | null>(null);
  readonly requestTypes = REQUEST_TYPES;
  readonly form = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, nomeCompletoValidator] }),
    vinculo: new FormControl<VinculoPessoa>('membro', { nonNullable: true, validators: [Validators.required] }),
    dataAdmissao: new FormControl(MOCK_TODAY, { nonNullable: true, validators: [Validators.required] }),
    unidadeId: new FormControl(this.defaultOperationalUnit(), { nonNullable: true, validators: [Validators.required] }),
    nascimento: new FormControl('', { nonNullable: true }),
    telefone: new FormControl('', { nonNullable: true }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.email] }),
    cpf: new FormControl('', { nonNullable: true, validators: [cpfOpcionalValidator] })
  });
  readonly requestForm = new FormGroup({
    tipo: new FormControl<string>(REQUEST_TYPES[0], { nonNullable: true, validators: [Validators.required] }),
    destinoId: new FormControl('', { nonNullable: true }),
    detalhe: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(10)] })
  });
  readonly importOpen = signal(false);
  readonly importText = signal('');
  readonly importUnit = signal(this.defaultOperationalUnit());
  readonly importRows = signal<{ linha: number; nome: string; telefone: string; problema?: 'duplicado' | 'inválido'; incluir?: boolean }[]>([]);

  readonly filtered = computed(() => {
    const term = this.term().toLowerCase().trim();
    return this.pessoas.people().filter(person =>
      !term || [person.nome, person.papel, person.id, this.base.unitName(person.unidadeId)].join(' ').toLowerCase().includes(term)
    );
  });

  readonly destinoOptions = computed(() => {
    const person = this.requestPerson();
    return this.context.units.filter(unit => unit.tipo === 'igreja' && unit.operacional && unit.id !== person?.unidadeId);
  });

  readonly importValid = computed(() => this.importRows().filter(row => !row.problema || (row.problema === 'duplicado' && row.incluir)));

  private readonly aniversariantesDe = computed(() => this.pessoas.people()
    .filter(person => person.nascimento && person.situacao !== 'falecido' && person.situacao !== 'excluido')
    .map(person => ({ person, mmdd: person.nascimento!.slice(5), diaMes: this.diaMes(person.nascimento!) }))
  );

  readonly aniversariantesSemana = computed(() => {
    const inicio = MOCK_TODAY.slice(5);
    const fim = this.fimDaSemana.slice(5);
    return this.aniversariantesDe()
      .filter(item => item.mmdd >= inicio && item.mmdd <= fim)
      .sort((a, b) => a.mmdd.localeCompare(b.mmdd));
  });

  readonly aniversariantesRestanteMes = computed(() => {
    const mes = MOCK_TODAY.slice(5, 7);
    const semana = new Set(this.aniversariantesSemana().map(item => item.person.id));
    return this.aniversariantesDe()
      .filter(item => item.mmdd.startsWith(mes) && !semana.has(item.person.id))
      .sort((a, b) => a.mmdd.localeCompare(b.mmdd));
  });

  readonly aniversariantesMes = computed(() => [...this.aniversariantesSemana(), ...this.aniversariantesRestanteMes()]);

  readonly semNascimento = computed(() => this.pessoas.people().filter(person => !person.nascimento).length);

  diaMes(iso: string): string {
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  }

  dataBr(iso: string): string {
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
  }

  iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return '?';
    const primeira = partes[0][0];
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
    return `${primeira}${ultima}`;
  }

  idade(person: Person): number | null {
    if (!person.nascimento) return null;
    const ano = Number(person.nascimento.slice(0, 4));
    const mmddNasc = person.nascimento.slice(5);
    const mmddHoje = MOCK_TODAY.slice(5);
    let idade = Number(MOCK_TODAY.slice(0, 4)) - ano;
    if (mmddHoje < mmddNasc) idade -= 1;
    return idade;
  }

  menorDeIdade(person: Person): boolean {
    const idade = this.idade(person);
    return idade !== null && idade < 18;
  }

  pendenciasCadastro(person: Person): string[] {
    const pendencias: string[] = [];
    if (!person.nascimento) pendencias.push('nascimento');
    if (!person.foto) pendencias.push('foto');
    if (!person.telefone && !person.email) pendencias.push('contato');
    return pendencias;
  }

  exportarAniversariantes(): void {
    const linhas = ['Dia/mes;Nome;Unidade;Menor de idade'];
    for (const item of this.aniversariantesMes()) {
      linhas.push(`${item.diaMes};${item.person.nome};${this.base.unitName(item.person.unidadeId)};${this.menorDeIdade(item.person) ? 'sim' : 'nao'}`);
    }
    const blob = new Blob(['\uFEFF' + linhas.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aniversariantes-2026-12.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  destinoMissing(): boolean {
    return (this.requestForm.controls.tipo.value === 'Carta de transferência' || this.requestForm.controls.tipo.value === 'Carta de mudança') && !this.requestForm.controls.destinoId.value && this.requestForm.controls.destinoId.touched;
  }

  openImport(): void {
    this.importText.set('');
    this.importRows.set([]);
    this.importUnit.set(this.defaultOperationalUnit());
    this.importOpen.set(true);
  }

  parseImport(text: string): void {
    this.importText.set(text);
    const existing = new Set(this.pessoas.people().map(person => person.nome.toLowerCase().trim()));
    const seen = new Set<string>();
    const rows = text.split('\n')
      .map((line, index) => ({ line, index }))
      .filter(entry => entry.line.trim().length > 0)
      .map(entry => {
        const [nome = '', telefone = ''] = entry.line.split(';').map(part => part.trim());
        const key = nome.toLowerCase();
        let problema: 'duplicado' | 'inválido' | undefined;
        if (nome.length < 3 || !telefone) problema = 'inválido';
        else if (existing.has(key) || seen.has(key)) problema = 'duplicado';
        seen.add(key);
        return { linha: entry.index + 1, nome, telefone, problema };
      });
    this.importRows.set(rows);
  }

  toggleImportRow(linha: number): void {
    this.importRows.update(rows => rows.map(row => row.linha === linha ? { ...row, incluir: !row.incluir } : row));
  }

  submitImport(): void {
    const valid = this.importValid();
    if (valid.length === 0) return;
    this.pessoas.importPeople(valid.map(row => ({ nome: row.nome, telefone: row.telefone, papel: 'Membro', unidadeId: this.importUnit() })));
    this.importOpen.set(false);
  }

  movementsOf(person: Person) {
    return this.pessoas.rolMovements().filter(movement => movement.pessoaId === person.id);
  }

  operationalUnits() {
    return this.context.allowedUnits().filter(unit => unit.operacional && unit.tipo === 'igreja');
  }

  private defaultOperationalUnit(): string {
    const units = this.operationalUnits();
    return units.some(unit => unit.id === this.context.unitId()) ? this.context.unitId() : units[0]?.id ?? '';
  }

  requestsOf(person: Person) {
    return this.solicitacoes.requests().filter(request => request.pessoaId === person.id);
  }

  documentsOf(person: Person) {
    return this.documentos.documents().filter(doc => doc.referenciaId === person.id);
  }

  openRequestFor(person: Person): void {
    this.requestPerson.set(person);
    this.selected.set(null);
    this.requestOpen.set(true);
  }

  openCreate(): void {
    this.editingId.set(null);
    this.form.controls.unidadeId.enable();
    this.fotoPreview.set(null);
    this.dedupCandidatos.set(null);
    this.form.reset({ nome: '', vinculo: 'membro', dataAdmissao: MOCK_TODAY, unidadeId: this.defaultOperationalUnit(), nascimento: '', telefone: '', email: '', cpf: '' });
    this.newOpen.set(true);
  }

  openEdit(person: Person): void {
    this.editingId.set(person.id);
    this.fotoPreview.set(person.foto ?? null);
    this.dedupCandidatos.set(null);
    this.form.reset({
      nome: person.nome,
      vinculo: person.vinculo,
      dataAdmissao: person.dataAdmissao ?? MOCK_TODAY,
      unidadeId: person.unidadeId,
      nascimento: person.nascimento ?? '',
      telefone: person.telefone ?? '',
      email: person.email ?? '',
      cpf: person.cpf ?? ''
    });
    this.form.controls.unidadeId.disable();
    this.selected.set(null);
    this.newOpen.set(true);
  }

  fotoSelecionada(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => this.fotoPreview.set(String(reader.result));
    reader.readAsDataURL(file);
  }

  motivoDedup(candidato: Person): string {
    const cpfDigitos = apenasDigitos(this.form.controls.cpf.value);
    if (cpfDigitos && candidato.cpf === cpfDigitos) return 'mesmo CPF';
    if (candidato.nascimento && candidato.nascimento === this.form.controls.nascimento.value) return 'mesmo nome e nascimento';
    return 'mesmo nome';
  }

  private buscarDuplicados(nome: string, cpf: string): Person[] {
    const alvo = normalizarNome(nome);
    const cpfDigitos = apenasDigitos(cpf);
    return this.pessoas.people().filter(person => {
      if (cpfDigitos && person.cpf === cpfDigitos) return true;
      return normalizarNome(person.nome) === alvo;
    });
  }

  abrirExistente(candidato: Person): void {
    this.newOpen.set(false);
    this.dedupCandidatos.set(null);
    this.selected.set(candidato);
  }

  confirmarNovoMesmoAssim(): void {
    this.dedupCandidatos.set(null);
    this.persistir();
  }

  submitNewPerson(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.editingId()) {
      const duplicados = this.buscarDuplicados(this.form.controls.nome.value, this.form.controls.cpf.value);
      if (duplicados.length > 0) {
        this.dedupCandidatos.set(duplicados);
        return;
      }
    }
    this.persistir();
  }

  private persistir(): void {
    const value = this.form.getRawValue();
    const foto = this.fotoPreview() ?? undefined;
    const payload = {
      nome: value.nome.trim(),
      telefone: value.telefone,
      email: value.email,
      cpf: apenasDigitos(value.cpf),
      nascimento: value.nascimento || undefined,
      vinculo: value.vinculo,
      dataAdmissao: value.dataAdmissao,
      ...(foto ? { foto } : {})
    };
    const editing = this.editingId();
    if (editing) {
      this.pessoas.updatePerson(editing, payload);
    } else {
      this.pessoas.createPerson({ ...payload, papel: 'Membro', unidadeId: value.unidadeId });
    }
    this.newOpen.set(false);
    this.editingId.set(null);
    this.dedupCandidatos.set(null);
    this.form.controls.unidadeId.enable();
    this.form.reset({ nome: '', vinculo: 'membro', dataAdmissao: MOCK_TODAY, unidadeId: this.defaultOperationalUnit(), nascimento: '', telefone: '', email: '', cpf: '' });
    this.fotoPreview.set(null);
  }

  submitRequest(): void {
    const person = this.requestPerson();
    const needsDestino = (this.requestForm.controls.tipo.value === 'Carta de transferência' || this.requestForm.controls.tipo.value === 'Carta de mudança') && !this.requestForm.controls.destinoId.value;
    if (this.requestForm.invalid || !person || needsDestino) {
      this.requestForm.markAllAsTouched();
      return;
    }
    const value = this.requestForm.getRawValue();
    this.solicitacoes.createRequest({
      tipo: value.tipo,
      pessoaId: person.id,
      unidadeId: person.unidadeId,
      detalhe: value.detalhe,
      ...((value.tipo === 'Carta de transferência' || value.tipo === 'Carta de mudança') && value.destinoId ? { destinoId: value.destinoId } : {})
    });
    this.requestOpen.set(false);
    this.requestForm.reset({ tipo: REQUEST_TYPES[0], destinoId: '', detalhe: '' });
  }
}
