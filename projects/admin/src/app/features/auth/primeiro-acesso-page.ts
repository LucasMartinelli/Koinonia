import { ChangeDetectionStrategy, Component, inject, signal, effect } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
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

const ERRO_PAR_NEUTRO = 'CPF ou código não reconhecidos. Confira os dados digitados — eles são validados juntos, e não é possível informar qual deles está errado.';

@Component({
  selector: 'app-primeiro-acesso-page',
  imports: [RouterLink, KoButtonComponent, AuthShellComponent, KoCpfInputComponent],
  template: `
    <app-auth-shell>
      <div class="login-heading">
        <span>Primeiro acesso</span>
        <h1>Ativar sua conta</h1>
        @if (etapa() === 'identificacao') {
          <p class="muted">Informe o CPF e o código de ativação recebido presencialmente da secretaria, na mesma etapa.</p>
        }
      </div>

      <ol class="steps" aria-label="Etapas da ativação">
        @for (passo of passosVisiveis(); track passo.id) {
          <li [class.steps__item--atual]="passo.id === etapa()" [class.steps__item--feito]="passo.feito">{{ passo.rotulo }}</li>
        }
      </ol>

      @switch (etapa()) {
        @case ('identificacao') {
          <form class="login-form" (submit)="validarPar($event)">
            <label class="login-field" for="ativacao-cpf">CPF</label>
            <ko-cpf-input inputId="ativacao-cpf" inputClass="login-input" [(value)]="cpfMascarado" />
            <label class="login-field" for="ativacao-codigo">Código de ativação</label>
            <input id="ativacao-codigo" class="login-input" inputmode="numeric" autocomplete="off" placeholder="000-000"
              [value]="codigoMascarado()" (input)="codigoMascarado.set(formatarCodigoAtivacao(inputValue($event))); erroPar.set('')" />
            @if (erroPar()) {
              <div class="login-alert" role="alert">{{ erroPar() }}</div>
            }
            @if (orientacao()) {
              <div class="login-alert login-alert--info" role="status">{{ orientacao() }}</div>
            }
            <ko-button label="Validar e continuar" type="submit" [disabled]="!parCompleto()" />
            <p class="login-foot muted">O código é entregue presencialmente pela secretaria e tem validade curta. Não peça nem compartilhe códigos por mensagem.</p>
          </form>
        }
        @case ('confirmacao') {
          @if (validacao(); as ok) {
            <div class="unlock-card">
              <strong>É você?</strong>
              <p class="muted">Encontramos o cadastro de <strong>{{ nomeParcial() }}</strong>, CPF {{ mascararCpf(ok.conta.cpf) }}, vinculado à {{ unidadeNome() }}. Antes de continuar, confirme que este cadastro é seu.</p>
              <div class="step-actions">
                <ko-button label="Sim, sou eu" (clicked)="etapa.set('criar-acesso')" />
                <button type="button" class="login-link" (click)="recomecar()">Não sou eu — recomeçar</button>
              </div>
            </div>
          }
        }
        @case ('criar-acesso') {
          <div class="unlock-card">
            <span class="unlock-badge" aria-hidden="true"></span>
            <strong>Ative o acesso neste aparelho</strong>
            <p class="muted">Sua sessão fica protegida neste aparelho e entra com o mesmo desbloqueio que você já usa na tela — sem senha para memorizar. Em um aparelho novo, a secretaria precisará orientar o acesso novamente.</p>
            <ko-button label="Ativar com o desbloqueio do aparelho" (clicked)="ativarNoAparelho()" />
          </div>
        }
        @case ('mfa') {
          <div class="unlock-card">
            <span class="unlock-badge" aria-hidden="true"></span>
            <strong>Verificação adicional obrigatória</strong>
            <p class="muted">Sua conta tem um papel de liderança com responsabilidades ampliadas. Antes de usar essas capacidades, configure a verificação adicional: um código do aplicativo autenticador ou a confirmação do aparelho em cada ação sensível.</p>
            <ko-button label="Configurar verificação adicional" (clicked)="configurarMfa()" />
            <button type="button" class="login-link" (click)="concluirSemMfa()">Configurar depois — as capacidades ampliadas ficam bloqueadas até lá</button>
          </div>
        }
        @case ('concluido') {
          <div class="unlock-card" aria-live="polite">
            <span class="unlock-badge unlock-badge--ok" aria-hidden="true"></span>
            <strong>Conta ativada</strong>
            @if (contaAtivada()?.profileId) {
              <p class="muted">Seu acesso está pronto. O código usado foi invalidado e não pode ser reutilizado. Na primeira entrada, mostramos o que seu papel pode fazer na gestão da igreja.</p>
              <ko-button label="Entrar na gestão da igreja" (clicked)="entrarNaGestao()" />
            } @else {
              <p class="muted">Seu acesso está pronto e o código usado foi invalidado. O autoatendimento de membro — escalas, avisos e seus dados — é pelo <strong>aplicativo da igreja</strong>. Esta área é destinada às lideranças e secretarias.</p>
              <a class="login-inline-link" routerLink="/entrar">Voltar ao início</a>
            }
          </div>
        }
      }

      @if (etapa() === 'identificacao') {
        <p class="login-foot muted">Já ativou sua conta? <a class="login-inline-link" routerLink="/entrar">Entrar</a>.</p>
        <details class="demo-drawer">
          <summary>Dados de demonstração do protótipo</summary>
          <div class="demo-drawer__body">
            <p class="muted">Pares CPF + código válidos nas sementes, para explorar a jornada:</p>
            <ul class="demo-list">
              <li><span class="mono">789.012.345-05</span> + <span class="mono">417-082</span> — liderança preparada</li>
              <li><span class="mono">890.123.456-42</span> + <span class="mono">628-394</span> — secretaria com verificação adicional obrigatória</li>
              <li><span class="mono">901.234.567-70</span> + <span class="mono">552-716</span> — membro sem papel de gestão</li>
              <li><span class="mono">012.345.678-90</span> + <span class="mono">910-345</span> — código expirado (orienta reemissão)</li>
            </ul>
          </div>
        </details>
      }
    </app-auth-shell>
  `,
  styles: [`
    .login-alert{border-radius:8px;padding:10px 12px;font-size:12px;background:color-mix(in srgb, var(--color-status-danger) 6%, var(--color-surface-canvas));border:1px solid color-mix(in srgb, var(--color-status-danger) 24%, var(--color-border-subtle))}
    .login-alert--info{background:color-mix(in srgb, var(--color-brand-primary) 5%, var(--color-surface-canvas));border-color:color-mix(in srgb, var(--color-brand-primary) 22%, var(--color-border-subtle))}
    .login-heading{display:grid;gap:8px}
    .login-heading>span{color:var(--color-text-secondary);font-family:var(--font-family-body);font-size:10px;font-weight:500;letter-spacing:.08em;text-transform:uppercase}
    h1{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:26px;line-height:1.12;letter-spacing:-.035em;text-wrap:balance}
    .login-heading p{margin:0;font-size:13px;line-height:1.5}
    .steps{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
    .steps li{border:1px solid var(--color-border-subtle);border-radius:var(--radius-pill);padding:3px 10px;font-size:10px;font-weight:650;letter-spacing:.03em;color:var(--color-text-secondary)}
    .steps li.steps__item--atual{border-color:color-mix(in srgb, var(--color-brand-primary) 45%, var(--color-border-subtle));color:var(--color-brand-primary-strong);background:color-mix(in srgb, var(--color-brand-primary) 6%, var(--color-surface-canvas))}
    .steps li.steps__item--feito{color:var(--color-status-success);border-color:color-mix(in srgb, var(--color-status-success) 30%, var(--color-border-subtle))}
    .login-form{display:grid;gap:7px}
    .login-field{font-size:12px;font-weight:700;color:var(--color-text-secondary)}
    .login-input{min-height:44px;border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:8px;padding:8px 12px;background:var(--color-surface-canvas);color:var(--color-text-primary);font-size:16px;letter-spacing:.04em}
    .login-input:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .login-input::placeholder{color:color-mix(in srgb, var(--color-text-secondary) 55%, transparent)}
    .unlock-card{display:grid;gap:9px;justify-items:start}
    .unlock-card strong{font-family:var(--font-family-display);font-size:18px;letter-spacing:-.02em}
    .unlock-card p{margin:0;font-size:13px;line-height:1.5}
    .unlock-badge{width:34px;height:34px;border-radius:9px;background:color-mix(in srgb, var(--color-brand-primary) 10%, var(--color-surface-canvas));border:1px solid color-mix(in srgb, var(--color-brand-primary) 28%, var(--color-border-subtle));position:relative}
    .unlock-badge::after{content:'';position:absolute;inset:9px;border-radius:4px;border:2px solid var(--color-brand-primary-strong);border-top-width:5px}
    .unlock-badge--ok{background:color-mix(in srgb, var(--color-status-success) 10%, var(--color-surface-canvas));border-color:color-mix(in srgb, var(--color-status-success) 32%, var(--color-border-subtle))}
    .unlock-badge--ok::after{border-color:var(--color-status-success)}
    .step-actions{display:flex;gap:14px;align-items:center}
    .login-link{border:0;background:transparent;padding:0;color:var(--color-brand-primary-strong);font-size:12px;font-weight:700;cursor:pointer;text-decoration:underline;max-width:34ch;text-align:left}
    .login-inline-link{color:var(--color-brand-primary-strong);font-weight:700}
    .login-foot{font-size:11px;margin:0}
    .demo-drawer{border-top:1px solid var(--color-border-subtle);padding-top:10px}
    .demo-drawer summary{cursor:pointer;font-size:11px;font-weight:650;letter-spacing:.02em;color:var(--color-text-secondary)}
    .demo-drawer__body{display:grid;gap:7px;margin-top:10px}
    .demo-drawer__body .muted{font-size:11px;margin:0}
    .demo-list{margin:0;padding-left:18px;font-size:11px;color:var(--color-text-secondary);display:grid;gap:4px}
    .mono{font-family:var(--font-family-mono,monospace)}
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
      this.erroPar.set('Confira os números do CPF — ele não é válido.');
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
        this.orientacao.set('Este código não está mais válido — códigos expiram, são substituídos quando reemitidos ou bloqueados após tentativas erradas. Procure a secretaria da sua igreja para receber um novo.');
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
