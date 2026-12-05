import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Dialog } from 'primeng/dialog';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { DocumentosRepository } from '../../core/data/documentos.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { Person, REQUEST_TYPES } from '../../core/models';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { StatusSeverityPipe } from '../../shared/pipes/status-severity.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { inputValue } from '../../shared/input-value';

@Component({
  selector: 'app-pessoas-page',
  imports: [DatePipe, RouterLink, ReactiveFormsModule, InputText, Dialog, KoButtonComponent, KoTagComponent, StatusSeverityPipe, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Pessoas" description="Cadastro de membros, congregados e candidatos a batismo.">
      <a class="header-link" routerLink="/gestao/pessoas/pre-habilitar">Pré-habilitar acesso</a>
      <ko-button label="Importar lista" appearance="text" (clicked)="openImport()" />
      <ko-button label="Nova pessoa" appearance="outlined" (clicked)="newOpen.set(true)" />
    </ko-page-header>


    <div class="filters">
      <input pInputText class="search-input" placeholder="Buscar por nome, cargo ou unidade…" aria-label="Buscar pessoa por nome, cargo ou unidade" [value]="term()" (input)="term.set(inputValue($event))" />
      <span class="muted">{{ filtered().length }} de {{ pessoas.people().length }} registros</span>
    </div>

    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Nome</th><th>Cargo</th><th>Unidade</th><th>Situação</th><th>Atualização</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (person of filtered(); track person.id) {
            <tr>
              <td class="mono">{{ person.id }}</td>
              <td><strong>{{ person.nome }}</strong><br><small class="muted">{{ person.telefone }}</small></td>
              <td>{{ person.papel }}<br><small class="muted">{{ person.vinculo }}</small></td>
              <td>{{ base.unitName(person.unidadeId) }}</td>
              <td><ko-tag [value]="person.situacao" [severity]="person.situacao | statusSeverity" /></td>
              <td class="mono">{{ person.atualizadoEm | date:'dd/MM/yyyy' }}</td>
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
        <div class="form-grid">
          <p><strong>Nome</strong><br>{{ person.nome }}</p>
          <p><strong>ID</strong><br><span class="mono">{{ person.id }}</span></p>
          <p><strong>Unidade</strong><br>{{ base.unitName(person.unidadeId) }}</p>
          <p><strong>Cargo declarado</strong><br>{{ person.papel }} · {{ person.situacao }}</p>
          <p><strong>Vínculo / admissão</strong><br>{{ person.vinculo }}@if (person.formaAdmissao) { · {{ person.formaAdmissao }} }@if (person.dataAdmissao) { · {{ person.dataAdmissao | date:'dd/MM/yyyy' }} }</p>
          <p><strong>Código legado</strong><br><span class="mono">{{ person.codigoLegado ?? 'sem código legado' }}</span></p>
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

    <p-dialog header="Nova pessoa" [(visible)]="newOpen" [modal]="true" [style]="{width: '36rem'}">
      <form [formGroup]="form" (ngSubmit)="submitNewPerson()" class="form-grid">
        <div class="field">
          <label for="mock-person-name">Nome completo</label>
          <input id="mock-person-name" formControlName="nome" autocomplete="off" />
          @if (form.controls.nome.touched && form.controls.nome.invalid) { <small class="field-error">Informe um nome com ao menos 3 caracteres.</small> }
        </div>
        <div class="field">
          <label for="mock-person-phone">Telefone</label>
          <input id="mock-person-phone" formControlName="telefone" autocomplete="off" />
          @if (form.controls.telefone.touched && form.controls.telefone.invalid) { <small class="field-error">Informe um telefone.</small> }
        </div>
        <div class="field">
          <label for="mock-person-unit">Unidade</label>
          <select id="mock-person-unit" formControlName="unidadeId">
            @for (unit of operationalUnits(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="mock-person-role">Cargo</label>
          <input id="mock-person-role" formControlName="papel" autocomplete="off" />
          @if (form.controls.papel.touched && form.controls.papel.invalid) { <small class="field-error">Informe o cargo.</small> }
        </div>
        <p class="muted form-wide">A pessoa entra no cadastro com situação ativa.</p>
        <div class="form-wide"><ko-button label="Cadastrar pessoa" type="submit" [disabled]="form.invalid" /></div>
      </form>
    </p-dialog>
  `,
  styles: [`
    .header-link{display:inline-flex;align-items:center;min-height:32px;font-size:13px;font-weight:700;color:var(--color-brand-primary-strong);text-decoration:none;padding:0 4px}
    .header-link:hover,.header-link:focus-visible{text-decoration:underline}
    .ficha-section{border-top:1px solid var(--color-border-subtle);margin-top:var(--space-3);padding-top:var(--space-3)}
    .ficha-section h3{margin:0 0 var(--space-2);font-size:13px}
    .ficha-line{display:flex;align-items:center;gap:var(--space-2);margin:0 0 4px;font-size:13px}
    .import-review{display:block;margin-top:3px;border:0;background:transparent;padding:0;color:var(--color-brand-primary-strong);font-size:11px;font-weight:700;cursor:pointer;text-decoration:underline}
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
  readonly requestOpen = signal(false);
  readonly requestPerson = signal<Person | null>(null);
  readonly requestTypes = REQUEST_TYPES;
  readonly form = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    telefone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    unidadeId: new FormControl(this.defaultOperationalUnit(), { nonNullable: true, validators: [Validators.required] }),
    papel: new FormControl('Membro', { nonNullable: true, validators: [Validators.required] })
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

  submitNewPerson(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.pessoas.createPerson(this.form.getRawValue());
    this.newOpen.set(false);
    this.form.reset({ nome: '', telefone: '', unidadeId: this.defaultOperationalUnit(), papel: 'Membro' });
  }
}
