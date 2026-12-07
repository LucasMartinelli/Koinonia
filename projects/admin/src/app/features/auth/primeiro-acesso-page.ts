import { ChangeDetectionStrategy, Component, inject, signal, effect } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { InputText } from 'primeng/inputtext';
import { LucideDynamicIcon, LucideCircleCheck, LucideInfo, LucideKeyRound } from '@lucide/angular';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { IdentityService, ResultadoValidacaoAtivacao } from '../../core/identity/identity.service';
import { KoCpfInputComponent } from '../../shared/components/ko-cpf-input/ko-cpf-input.component';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { AuthShellComponent } from './auth-shell.component';
import { ContaAcesso } from '../../core/models';
import { apenasDigitos, codigoAtivacaoCompleto, cpfCompleto, cpfValido, formatarCodigoAtivacao, mascararCpf } from '../../core/identity/cpf';
import { inputValue } from '../../shared/input-value';

type EtapaAtivacao = 'identificacao' | 'confirmacao' | 'criar-acesso' | 'mfa' | 'concluido';

const ERRO_PAR_NEUTRO = 'CPF ou código não reconhecidos. Confira os dados digitados: eles são validados juntos e não é possível informar qual deles está errado.';

@Component({
  selector: 'app-primeiro-acesso-page',
  imports: [RouterLink, InputText, LucideDynamicIcon, KoButtonComponent, AuthShellComponent, KoCpfInputComponent],
  template: `
    <app-auth-shell>
      <div class="auth-heading">
        <h1>Ativar sua conta</h1>
        @if (etapa() === 'identificacao') {
          <p>Informe o CPF e o código de ativação recebido da secretaria.</p>
        }
      </div>

      <ol class="auth-steps" aria-label="Etapas da ativação">
        @for (passo of passosVisiveis(); track passo.id) {
          <li [class.auth-steps__atual]="passo.id === etapa()" [class.auth-steps__feito]="passo.feito" [attr.aria-current]="passo.id === etapa() ? 'step' : null">
            @if (passo.feito) { <svg [lucideIcon]="checkIcon" aria-hidden="true"></svg> }{{ passo.rotulo }}
          </li>
        }
      </ol>

      @switch (etapa()) {
        @case ('identificacao') {
          <div class="auth-step">
            <form class="auth-form" (submit)="validarPar($event)">
              <div class="auth-field">
                <label for="ativacao-cpf">CPF</label>
                <ko-cpf-input inputId="ativacao-cpf" [(value)]="cpfMascarado" />
              </div>
              <div class="auth-field">
                <label for="ativacao-codigo">Código de ativação</label>
                <input pInputText id="ativacao-codigo" inputmode="numeric" autocomplete="off" placeholder="000-000"
                  [value]="codigoMascarado()" (input)="codigoMascarado.set(formatarCodigoAtivacao(inputValue($event))); erroPar.set('')" />
              </div>
              @if (erroPar()) {
                <div class="auth-notice auth-notice--error" role="alert">
                  <svg [lucideIcon]="infoIcon" aria-hidden="true"></svg>
                  <span>{{ erroPar() }}</span>
                </div>
              }
              @if (orientacao()) {
                <div class="auth-notice auth-notice--info" role="status">
                  <svg [lucideIcon]="infoIcon" aria-hidden="true"></svg>
                  <span>{{ orientacao() }}</span>
                </div>
              }
              <ko-button label="Validar e continuar" type="submit" size="large" [fluid]="true" />
              <p class="auth-note">O código é entregue presencialmente pela secretaria e tem validade curta. Não peça nem compartilhe códigos por mensagem.</p>
            </form>

            <div class="auth-utilities">
              <p>Já ativou sua conta? <a routerLink="/entrar">Entrar</a></p>
            </div>
          </div>
        }
        @case ('confirmacao') {
          @if (validacao(); as ok) {
            <div class="auth-step auth-unlock">
              <strong>É você?</strong>
              <p>Encontramos o cadastro de <strong class="auth-unlock__destaque">{{ nomeParcial() }}</strong>, CPF {{ mascararCpf(ok.conta.cpf) }}, vinculado à {{ unidadeNome() }}. Antes de continuar, confirme que este cadastro é seu.</p>
              <ko-button label="Sim, sou eu" size="large" [fluid]="true" (clicked)="etapa.set('criar-acesso')" />
              <button type="button" class="auth-link" (click)="recomecar()">Não sou eu — recomeçar</button>
            </div>
          }
        }
        @case ('criar-acesso') {
          <div class="auth-step auth-unlock">
            <svg class="auth-unlock__icon" [lucideIcon]="keyIcon" aria-hidden="true"></svg>
            <strong>Ative o acesso neste aparelho</strong>
            <p>Sua sessão fica protegida neste aparelho e entra com o mesmo desbloqueio que você já usa na tela, sem senha para memorizar. Em um aparelho novo, a secretaria precisará orientar o acesso novamente.</p>
            <ko-button label="Ativar com o desbloqueio do aparelho" size="large" [fluid]="true" (clicked)="ativarNoAparelho()" />
          </div>
        }
        @case ('mfa') {
          <div class="auth-step auth-unlock">
            <svg class="auth-unlock__icon" [lucideIcon]="keyIcon" aria-hidden="true"></svg>
            <strong>Verificação adicional obrigatória</strong>
            <p>Sua conta tem um papel de liderança com responsabilidades ampliadas. Antes de usar essas capacidades, configure a verificação adicional: um código do aplicativo autenticador ou a confirmação do aparelho em cada ação sensível.</p>
            <ko-button label="Configurar verificação adicional" size="large" [fluid]="true" (clicked)="configurarMfa()" />
            <button type="button" class="auth-link" (click)="concluirSemMfa()">Configurar depois — as capacidades ampliadas ficam bloqueadas até lá</button>
          </div>
        }
        @case ('concluido') {
          <div class="auth-step auth-unlock" aria-live="polite">
            <svg class="auth-unlock__icon auth-unlock__icon--ok" [lucideIcon]="checkIcon" aria-hidden="true"></svg>
            <strong>Conta ativada</strong>
            @if (contaAtivada()?.profileId) {
              <p>Seu acesso está pronto e o código usado foi invalidado. Na primeira entrada, mostramos o que seu papel pode fazer na gestão da igreja.</p>
              <ko-button label="Entrar na gestão da igreja" size="large" [fluid]="true" (clicked)="entrarNaGestao()" />
            } @else {
              <p>Seu acesso está pronto e o código usado foi invalidado. O autoatendimento de membro — escalas, avisos e seus dados — é pelo aplicativo da igreja. Esta área é destinada a lideranças e secretarias.</p>
              <a class="auth-link" routerLink="/entrar">Voltar ao início</a>
            }
          </div>
        }
      }
    </app-auth-shell>
  `,
  styles: [`
    .auth-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:-8px 0 22px;padding:0;list-style:none}
    .auth-steps li{position:relative;display:flex;min-width:0;align-items:flex-start;gap:3px;padding-top:9px;color:var(--color-text-tertiary);font-size:10.5px;font-weight:600;line-height:1.2}
    .auth-steps li::before{content:'';position:absolute;top:0;right:3px;left:0;height:2px;background:var(--color-border-subtle);border-radius:1px}
    .auth-steps li:last-child::before{right:0}
    .auth-steps li svg{width:10px;height:10px;flex:0 0 auto;margin-top:-1px;color:var(--color-brand-primary)}
    .auth-steps li.auth-steps__atual{color:var(--color-brand-primary-strong);font-weight:700}
    .auth-steps li.auth-steps__atual::before,.auth-steps li.auth-steps__feito::before{background:var(--color-brand-primary)}
    .auth-steps li.auth-steps__feito{color:var(--color-text-secondary)}
    .auth-note{margin:0;color:var(--color-text-secondary);font-size:12px;line-height:1.5}
    .auth-unlock__destaque{font-family:inherit;font-size:inherit}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PrimeiroAcessoPage {
  readonly inputValue = inputValue;
  private readonly identity = inject(IdentityService);
  readonly base = inject(GestaoBaseRepository);
  readonly pessoas = inject(PessoasRepository);
  private readonly context = inject(AppContextService);
  private readonly router = inject(Router);

  readonly checkIcon = LucideCircleCheck;
  readonly infoIcon = LucideInfo;
  readonly keyIcon = LucideKeyRound;

  readonly etapa = signal<EtapaAtivacao>('identificacao');
  readonly cpfMascarado = signal('');
  readonly codigoMascarado = signal('');
  readonly erroPar = signal('');
  private readonly limparErroAoDigitar = effect(() => { this.cpfMascarado(); this.codigoMascarado(); this.erroPar.set(''); });
  readonly orientacao = signal('');
  readonly validacao = signal<Extract<ResultadoValidacaoAtivacao, { tipo: 'valido' }> | null>(null);
  readonly contaAtivada = signal<ContaAcesso | null>(null);
  readonly formatarCodigoAtivacao = formatarCodigoAtivacao;
  readonly mascararCpf = mascararCpf;

  passosVisiveis(): { id: EtapaAtivacao; rotulo: string; feito: boolean }[] {
    const ordem: EtapaAtivacao[] = this.contaPrivilegiadaPendente()
      ? ['identificacao', 'confirmacao', 'criar-acesso', 'mfa', 'concluido']
      : ['identificacao', 'confirmacao', 'criar-acesso', 'concluido'];
    const rotulos: Record<EtapaAtivacao, string> = {
      identificacao: 'CPF e código',
      confirmacao: 'Confirmação',
      'criar-acesso': 'Acesso no aparelho',
      mfa: 'Verificação adicional',
      concluido: 'Pronto'
    };
    const atual = ordem.indexOf(this.etapa());
    return ordem.map((id, indice) => ({ id, rotulo: rotulos[id], feito: indice < atual || this.etapa() === 'concluido' }));
  }

  contaPrivilegiadaPendente(): boolean {
    return Boolean(this.validacao()?.conta.privilegiada) || Boolean(this.contaAtivada()?.privilegiada);
  }

  parCompleto(): boolean {
    return cpfCompleto(this.cpfMascarado()) && codigoAtivacaoCompleto(this.codigoMascarado());
  }

  validarPar(event: Event): void {
    event.preventDefault();
    const cpf = apenasDigitos(this.cpfMascarado());
    if (!cpfValido(cpf)) {
      this.erroPar.set('Confira os números do CPF: ele não é válido.');
      return;
    }
    const resultado = this.identity.validarParAtivacao(cpf, apenasDigitos(this.codigoMascarado()));
    this.orientacao.set('');
    switch (resultado.tipo) {
      case 'valido':
        this.erroPar.set('');
        this.validacao.set(resultado);
        this.etapa.set('confirmacao');
        return;
      case 'conta-ja-ativada':
        this.erroPar.set('');
        this.orientacao.set('Esta conta já foi ativada. Entre com seu CPF na tela de acesso.');
        return;
      case 'codigo-sem-validade':
        this.erroPar.set('');
        this.orientacao.set('Este código não está mais válido: códigos expiram, são substituídos quando reemitidos ou bloqueados após tentativas erradas. Procure a secretaria da sua igreja para receber um novo.');
        return;
      case 'par-invalido':
        this.validacao.set(null);
        if (resultado.tentativasRestantes !== undefined && resultado.tentativasRestantes === 0) {
          this.erroPar.set('Este código foi bloqueado após repetidas tentativas. Procure a secretaria da sua igreja para receber um novo código.');
        } else if (resultado.tentativasRestantes !== undefined && resultado.tentativasRestantes <= 2) {
          this.erroPar.set(`${ERRO_PAR_NEUTRO} Atenção: restam poucas tentativas antes do bloqueio do código.`);
        } else {
          this.erroPar.set(ERRO_PAR_NEUTRO);
        }
        return;
    }
  }

  nomeParcial(): string {
    const conta = this.validacao()?.conta;
    if (!conta) return '';
    const nome = this.pessoas.personById(conta.pessoaId)?.nome ?? '';
    const partes = nome.split(' ');
    if (partes.length <= 1) return nome;
    return `${partes[0]} ${partes[partes.length - 1][0]}.`;
  }

  unidadeNome(): string {
    const conta = this.validacao()?.conta;
    if (!conta) return '';
    const pessoa = this.pessoas.personById(conta.pessoaId);
    return pessoa ? this.base.unitName(pessoa.unidadeId) : '';
  }

  recomecar(): void {
    this.validacao.set(null);
    this.codigoMascarado.set('');
    this.etapa.set('identificacao');
  }

  ativarNoAparelho(): void {
    const validacao = this.validacao();
    if (!validacao) return;
    const ativada = this.identity.concluirAtivacao(validacao.conta.id);
    if (!ativada) {
      this.erroPar.set('Não foi possível concluir a ativação. Tente novamente.');
      this.etapa.set('identificacao');
      return;
    }
    this.contaAtivada.set(ativada);
    this.etapa.set(ativada.privilegiada ? 'mfa' : 'concluido');
  }

  configurarMfa(): void {
    const conta = this.contaAtivada();
    if (!conta) return;
    this.identity.configurarMfa(conta.id);
    this.contaAtivada.set({ ...conta, mfaConfigurado: true });
    this.etapa.set('concluido');
  }

  concluirSemMfa(): void {
    this.etapa.set('concluido');
  }

  entrarNaGestao(): void {
    const conta = this.contaAtivada();
    if (!conta) return;
    this.context.entrarComConta(conta);
    void this.router.navigateByUrl('/gestao/bem-vindo');
  }
}
