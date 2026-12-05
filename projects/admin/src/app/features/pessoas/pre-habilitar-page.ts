import { ChangeDetectionStrategy, Component, computed, inject, signal, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { IdentityService, ResultadoEmissao } from '../../core/identity/identity.service';
import { StepUpService } from '../../core/stepup/step-up.service';
import { FeedbackService } from '../../core/feedback/feedback.service';
import { KoCpfInputComponent } from '../../shared/components/ko-cpf-input/ko-cpf-input.component';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { KoCodigoAtivacaoComponent } from '../../shared/components/ko-codigo-ativacao/ko-codigo-ativacao.component';
import { Person, VinculoPessoa } from '../../core/models';
import { MOCK_TODAY } from '../../core/clock';
import { cpfCompleto, apenasDigitos, cpfValido, formatarCpf, formatarCodigoAtivacao, mascararCpf } from '../../core/identity/cpf';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

type EtapaWizard = 'unidade-cpf' | 'dados-minimos' | 'conciliada' | 'fora-de-escopo' | 'ja-ativada' | 'confirmar-identidade' | 'codigo';

type ConsultaCpf =
  | { tipo: 'novo' }
  | { tipo: 'encontrada'; person: Person; contaAtiva: boolean; contaPendente: boolean }
  | { tipo: 'fora-de-escopo' };

const VINCULO_OPTIONS: { value: VinculoPessoa; label: string }[] = [
  { value: 'membro', label: 'Membro' },
  { value: 'congregado', label: 'Congregado' },
  { value: 'candidato-batismo', label: 'Candidato a batismo' },
  { value: 'visitante', label: 'Visitante' }
];

@Component({
  selector: 'app-pre-habilitar-page',
  imports: [ReactiveFormsModule, RouterLink, KoButtonComponent, KoTagComponent, KoCodigoAtivacaoComponent, KoCpfInputComponent, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Pré-habilitar acesso" description="Cadastro pelo CPF, sem duplicar pessoas, com código de ativação entregue presencialmente.">
      <a class="wizard-back" routerLink="/gestao/pessoas">← Voltar a Pessoas</a>
    </ko-page-header>

    <ol class="wizard-steps" aria-label="Etapas da pré-habilitação">
      @for (passo of passos(); track passo.rotulo) {
        <li [class.wizard-steps__item--atual]="passo.atual" [class.wizard-steps__item--feito]="passo.feito">{{ passo.rotulo }}</li>
      }
    </ol>

    @switch (etapa()) {
      @case ('unidade-cpf') {
        <section class="panel wizard-panel">
          <header class="panel__header"><h2>Unidade e CPF</h2></header>
          <div class="panel__body">
            <form class="form-grid" (submit)="consultarCpf($event)">
              <div class="field">
                <label for="pre-unit">Unidade do vínculo</label>
                <select id="pre-unit" [formControl]="unidadeControl">
                  @for (unit of unidadesEscopo(); track unit.id) { <option [value]="unit.id">{{ unit.nome }}</option> }
                </select>
                <small class="muted">Somente unidades sob sua responsabilidade aparecem aqui.</small>
              </div>
              <div class="field">
                <label for="pre-cpf">CPF da pessoa</label>
                <ko-cpf-input inputId="pre-cpf" [(value)]="cpfMascarado" />
                <small class="muted">O CPF serve para localizar ou iniciar o cadastro — nunca como senha.</small>
                @if (erroCpf()) { <small class="field-error">{{ erroCpf() }}</small> }
              </div>
              <div class="form-wide wizard-actions">
                <ko-button label="Consultar CPF" type="submit" [disabled]="!cpfPreenchido()" />
              </div>
            </form>
          </div>
        </section>
      }

      @case ('dados-minimos') {
        <section class="panel wizard-panel">
          <header class="panel__header"><h2>Novo cadastro</h2><ko-tag value="CPF não encontrado" severity="info" /></header>
          <div class="panel__body">
            <p class="muted">Nenhum cadastro da organização usa o CPF {{ mascararCpf(cpfMascarado()) }}. Complete os dados mínimos — o restante pode ser completado depois.</p>
            <form class="form-grid" [formGroup]="dadosForm" (ngSubmit)="continuarDados()">
              <div class="field form-wide">
                <label for="pre-nome">Nome</label>
                <input id="pre-nome" formControlName="nome" autocomplete="off" />
                @if (dadosForm.controls.nome.touched && dadosForm.controls.nome.invalid) { <small class="field-error">Informe um nome com ao menos 3 caracteres.</small> }
              </div>
              <div class="field">
                <label for="pre-vinculo">Categoria de vínculo</label>
                <select id="pre-vinculo" formControlName="vinculo">
                  @for (option of vinculoOptions; track option.value) { <option [value]="option.value">{{ option.label }}</option> }
                </select>
              </div>
              <div class="field">
                <label for="pre-inicio">Início da vigência</label>
                <input id="pre-inicio" type="date" formControlName="inicioVigencia" />
              </div>
              <div class="field form-wide">
                <label for="pre-telefone">Telefone (opcional)</label>
                <input id="pre-telefone" formControlName="telefone" autocomplete="off" placeholder="(11) 90000-0000" />
              </div>
              <div class="form-wide wizard-actions">
                <ko-button label="Continuar" type="submit" [disabled]="dadosForm.invalid" />
                <button type="button" class="wizard-link" (click)="recomecar()">Voltar e corrigir o CPF</button>
              </div>
            </form>
          </div>
        </section>
      }

      @case ('conciliada') {
        @if (consulta(); as resultado) {
          @if (resultado.tipo === 'encontrada') {
            <section class="panel wizard-panel">
              <header class="panel__header"><h2>Cadastro encontrado</h2><ko-tag value="sem duplicidade" severity="success" /></header>
              <div class="panel__body">
                <div class="wizard-person">
                  <strong>{{ resultado.person.nome }}</strong>
                  <span class="muted">
                    {{ base.unitName(resultado.person.unidadeId) }} · {{ resultado.person.vinculo }} · situação {{ resultado.person.situacao }}
                    · CPF {{ mascararCpf(resultado.person.cpf ?? '') }}
                  </span>
                </div>
                @if (resultado.person.unidadeId !== unidadeControl.value) {
                  <p class="wizard-note">Esta pessoa já tem vínculo em <strong>{{ base.unitName(resultado.person.unidadeId) }}</strong>; a habilitação segue o vínculo existente. Transferências entre igrejas são um fluxo separado, com aprovação das duas unidades.</p>
                }
                <p class="muted">O cadastro existente será reutilizado como referência — nenhuma pessoa duplicada será criada.
                  {{ resultado.contaPendente ? 'Já existe uma conta pendente para este CPF: emitir um novo código invalida os anteriores.' : 'O próximo passo cria a conta em estado pendente de ativação.' }}
                </p>
                <div class="wizard-actions">
                  <ko-button [label]="resultado.contaPendente ? 'Continuar para reemissão' : 'Continuar'" (clicked)="etapa.set('confirmar-identidade')" />
                  <button type="button" class="wizard-link" (click)="recomecar()">Não é esta pessoa — corrigir o CPF</button>
                </div>
              </div>
            </section>
          }
        }
      }

      @case ('fora-de-escopo') {
        <section class="panel wizard-panel">
          <header class="panel__header"><h2>Cadastro fora da sua unidade</h2></header>
          <div class="panel__body">
            <p>Este CPF já está vinculado a uma unidade fora da sua área de responsabilidade. Por isso, esta tela não exibe o cadastro e nenhum dado pode ser copiado.</p>
            <p class="muted">Se a pessoa está se transferindo para a sua igreja, o caminho é o fluxo autorizado de transferência ou revisão pela secretaria da unidade de origem — procure a administração da igreja para orientar o trâmite.</p>
            <div class="wizard-actions">
              <button type="button" class="wizard-link" (click)="recomecar()">Consultar outro CPF</button>
            </div>
          </div>
        </section>
      }

      @case ('ja-ativada') {
        <section class="panel wizard-panel">
          <header class="panel__header"><h2>Conta já ativada</h2></header>
          <div class="panel__body">
            <p>Este CPF já tem acesso ativado. Não é possível criar outra conta nem gerar novo código por este fluxo.</p>
            <p class="muted">Se a pessoa perdeu o acesso ou trocou de aparelho, a recuperação de acesso é um fluxo separado, com verificação de identidade pela secretaria.</p>
            <div class="wizard-actions">
              <button type="button" class="wizard-link" (click)="recomecar()">Consultar outro CPF</button>
            </div>
          </div>
        </section>
      }

      @case ('confirmar-identidade') {
        <section class="panel wizard-panel">
          <header class="panel__header"><h2>Verificação presencial</h2></header>
          <div class="panel__body">
            <div class="form-grid">
              <div class="form-wide wizard-review">
                <h3>Resumo antes da emissão</h3>
                <dl>
                  <div><dt>Unidade</dt><dd>{{ unidadeDestinoNome() }}</dd></div>
                  <div><dt>CPF</dt><dd class="mono">{{ mascararCpf(cpfMascarado()) }}</dd></div>
                  @if (pessoaReutilizada(); as person) {
                    <div><dt>Cadastro</dt><dd>{{ person.nome }} — reutilizado, sem duplicidade</dd></div>
                  } @else {
                    <div><dt>Cadastro</dt><dd>Novo: {{ dadosForm.controls.nome.value }} ({{ dadosForm.controls.vinculo.value }})</dd></div>
                  }
                  <div><dt>Resultado</dt><dd>Conta pendente de ativação — nenhum acesso é liberado antes do titular ativar</dd></div>
                </dl>
              </div>
              <label class="wizard-check form-wide">
                <input type="checkbox" [formControl]="identidadeControl" />
                <span>A pessoa titular está presente e conferi a identidade dela conforme o procedimento da secretaria.</span>
              </label>
              <p class="muted form-wide">A emissão é uma ação de gestão de acesso e exige verificação adicional do operador. O código aparece <strong>uma única vez</strong> na próxima tela e não é enviado por mensagem.</p>
              <div class="form-wide wizard-actions">
                <ko-button [label]="reemissao() ? 'Reemitir código de ativação' : 'Emitir código de ativação'" [disabled]="identidadeControl.value !== true" (clicked)="solicitarEmissao()" />
                <button type="button" class="wizard-link" (click)="recomecar()">Cancelar</button>
              </div>
            </div>
          </div>
        </section>
      }

      @case ('codigo') {
        @if (emissao(); as emitido) {
          <section class="panel wizard-panel wizard-panel--codigo">
            <header class="panel__header"><h2>Código de ativação emitido</h2><ko-tag value="exibido uma única vez" severity="warn" /></header>
            <div class="panel__body">
              <ko-codigo-ativacao [codigo]="emitido.codigo.codigo" [validade]="emitido.codigo.expiraEm" />
              <div class="wizard-actions">
                <ko-button label="Concluir" (clicked)="concluir()" />
                <button type="button" class="wizard-link" (click)="recomecar()">Pré-habilitar outra pessoa</button>
              </div>
            </div>
          </section>
        }
      }
    }
  `,
  styles: [`
    .wizard-steps{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 var(--space-4);padding:0;list-style:none}
    .wizard-steps li{border:1px solid var(--color-border-subtle);border-radius:var(--radius-pill);padding:4px 12px;font-size:11px;font-weight:650;letter-spacing:.03em;color:var(--color-text-secondary)}
    .wizard-steps li.wizard-steps__item--atual{border-color:color-mix(in srgb, var(--color-brand-primary) 45%, var(--color-border-subtle));color:var(--color-brand-primary-strong);background:color-mix(in srgb, var(--color-brand-primary) 6%, var(--color-surface-canvas))}
    .wizard-steps li.wizard-steps__item--feito{color:var(--color-status-success);border-color:color-mix(in srgb, var(--color-status-success) 30%, var(--color-border-subtle))}
    .wizard-panel{max-width:56rem;margin-bottom:var(--space-4)}
    .wizard-panel form .field input,.wizard-panel form .field select{max-width:26rem}
    .wizard-panel--codigo{border-color:color-mix(in srgb, var(--color-brand-primary) 30%, var(--color-border-subtle))}
    .wizard-actions{display:flex;gap:14px;align-items:center;margin-top:var(--space-2)}
    .wizard-back{font-size:12px;font-weight:700;color:var(--color-brand-primary-strong);text-decoration:none}
    .wizard-back:hover,.wizard-back:focus-visible{text-decoration:underline}
    .wizard-link{border:0;background:transparent;padding:0;color:var(--color-brand-primary-strong);font-size:12px;font-weight:700;cursor:pointer;text-decoration:underline}
    .wizard-person{display:grid;gap:3px;border:1px solid var(--color-border-subtle);border-radius:var(--radius-card);padding:10px 12px;margin-bottom:var(--space-3)}
    .wizard-person strong{font-size:14px}
    .wizard-person span{font-size:12px}
    .wizard-note{border-radius:8px;padding:9px 12px;font-size:12px;line-height:1.5;background:color-mix(in srgb, var(--color-status-warning) 8%, var(--color-surface-canvas));border:1px solid color-mix(in srgb, var(--color-status-warning) 28%, var(--color-border-subtle))}
    .wizard-review{border:1px dashed var(--color-border-subtle);border-radius:var(--radius-card);padding:var(--space-3)}
    .wizard-review h3{margin:0 0 var(--space-2);font-size:13px}
    .wizard-review dl{margin:0;display:grid;gap:6px}
    .wizard-review dl div{display:flex;gap:10px;font-size:13px}
    .wizard-review dt{min-width:90px;color:var(--color-text-secondary);font-size:12px;font-weight:700}
    .wizard-review dd{margin:0}
    .wizard-check{display:flex;gap:9px;align-items:flex-start;font-size:13px;font-weight:650;line-height:1.4}
    .wizard-check input{width:17px;height:17px;margin-top:1px}
    .mono{font-family:var(--font-family-mono,monospace)}
    .field-error{color:var(--color-status-danger);font-size:11px;font-weight:650}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PreHabilitarPage {
  readonly base = inject(GestaoBaseRepository);
  readonly pessoas = inject(PessoasRepository);
  readonly context = inject(AppContextService);
  private readonly identity = inject(IdentityService);
  private readonly stepup = inject(StepUpService);
  private readonly feedback = inject(FeedbackService);

  readonly etapa = signal<EtapaWizard>('unidade-cpf');
  readonly cpfMascarado = signal('');
  readonly cpfPreenchido = computed(() => cpfCompleto(this.cpfMascarado()));
  private readonly limparErroAoDigitar = effect(() => { this.cpfMascarado(); this.erroCpf.set(''); });
  readonly erroCpf = signal('');
  readonly consulta = signal<ConsultaCpf | null>(null);
  readonly emissao = signal<Extract<ResultadoEmissao, { tipo: 'emitido' }> | null>(null);
  readonly reemissao = signal(false);
  readonly pessoaReutilizada = signal<Person | null>(null);
  readonly vinculoOptions = VINCULO_OPTIONS;
  readonly formatarCpf = formatarCpf;
  readonly formatarCodigoAtivacao = formatarCodigoAtivacao;
  readonly mascararCpf = mascararCpf;

  readonly unidadeControl = new FormControl('', { nonNullable: true });
  readonly dadosForm = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    vinculo: new FormControl<VinculoPessoa>('membro', { nonNullable: true }),
    inicioVigencia: new FormControl(MOCK_TODAY, { nonNullable: true, validators: [Validators.required] }),
    telefone: new FormControl('', { nonNullable: true })
  });
  readonly identidadeControl = new FormControl(false, { nonNullable: true });

  constructor() {
    const opcoes = this.unidadesEscopo();
    const preferida = opcoes.some(unit => unit.id === this.context.unitId()) ? this.context.unitId() : opcoes[0]?.id ?? '';
    this.unidadeControl.setValue(preferida);
  }

  readonly unidadesEscopo = computed(() =>
    this.context.allowedUnits().filter(unit => unit.operacional && unit.tipo === 'igreja')
  );

  passos(): { rotulo: string; atual: boolean; feito: boolean }[] {
    const indicePorEtapa: Record<EtapaWizard, number> = {
      'unidade-cpf': 0, 'dados-minimos': 0, 'conciliada': 0, 'fora-de-escopo': 0, 'ja-ativada': 0,
      'confirmar-identidade': 1, codigo: 2
    };
    const atual = indicePorEtapa[this.etapa()];
    return ['Unidade e CPF', 'Verificação presencial', 'Código de ativação']
      .map((rotulo, indice) => ({ rotulo, atual: indice === atual, feito: indice < atual }));
  }


  consultarCpf(event: Event): void {
    event.preventDefault();
    const digitos = apenasDigitos(this.cpfMascarado());
    if (!cpfValido(digitos)) {
      this.erroCpf.set('Confira os números digitados — este CPF não é válido.');
      return;
    }
    this.erroCpf.set('');
    const person = this.pessoas.buscarPessoaPorCpf(digitos);
    if (!person) {
      this.consulta.set({ tipo: 'novo' });
      this.pessoaReutilizada.set(null);
      this.reemissao.set(false);
      this.etapa.set('dados-minimos');
      return;
    }
    const permitidas = new Set(this.context.allowedUnits().map(unit => unit.id));
    if (!permitidas.has(person.unidadeId)) {
      this.consulta.set({ tipo: 'fora-de-escopo' });
      this.etapa.set('fora-de-escopo');
      return;
    }
    const conta = this.identity.contaPorCpf(digitos);
    if (conta?.estado === 'ativa') {
      this.etapa.set('ja-ativada');
      return;
    }
    const pendente = Boolean(conta);
    this.consulta.set({ tipo: 'encontrada', person, contaAtiva: false, contaPendente: pendente });
    this.pessoaReutilizada.set(person);
    this.reemissao.set(pendente);
    this.etapa.set('conciliada');
  }

  continuarDados(): void {
    if (this.dadosForm.invalid) {
      this.dadosForm.markAllAsTouched();
      return;
    }
    this.pessoaReutilizada.set(null);
    this.reemissao.set(false);
    this.etapa.set('confirmar-identidade');
  }

  unidadeDestinoNome(): string {
    const reutilizada = this.pessoaReutilizada();
    if (reutilizada) return this.base.unitName(reutilizada.unidadeId);
    return this.base.unitName(this.unidadeControl.value);
  }

  solicitarEmissao(): void {
    if (this.identidadeControl.value !== true) return;
    const acao = this.reemissao() ? 'Reemitir' : 'Emitir';
    this.stepup.require(
      `${acao} código de ativação e manter a conta pendente até o titular ativar`,
      () => this.executarEmissao(),
      () => this.feedback.info('Emissão cancelada — nenhum código foi gerado e a verificação presencial continua preenchida.')
    );
  }

  private executarEmissao(): void {
    let pessoaId = this.pessoaReutilizada()?.id;
    if (!pessoaId) {
      const dados = this.dadosForm.getRawValue();
      pessoaId = this.pessoas.createPerson({
        nome: dados.nome,
        telefone: dados.telefone,
        papel: 'Membro',
        unidadeId: this.unidadeControl.value,
        vinculo: dados.vinculo,
        dataAdmissao: dados.inicioVigencia,
        cpf: apenasDigitos(this.cpfMascarado())
      });
      if (!pessoaId) return;
    }
    const resultado = this.identity.emitirCodigo(pessoaId);
    if (resultado.tipo === 'negado') {
      this.feedback.error(resultado.mensagem);
      return;
    }
    this.emissao.set(resultado);
    this.etapa.set('codigo');
  }

  concluir(): void {
    this.recomecar();
  }

  recomecar(): void {
    this.etapa.set('unidade-cpf');
    this.cpfMascarado.set('');
    this.erroCpf.set('');
    this.consulta.set(null);
    this.emissao.set(null);
    this.reemissao.set(false);
    this.pessoaReutilizada.set(null);
    this.identidadeControl.reset();
    this.dadosForm.reset({ nome: '', vinculo: 'membro', inicioVigencia: MOCK_TODAY, telefone: '' });
  }

}
