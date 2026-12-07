import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon, LucideClock, LucideFingerprint, LucideInfo, LucideLogOut } from '@lucide/angular';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { IdentityService } from '../../core/identity/identity.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoCpfInputComponent } from '../../shared/components/ko-cpf-input/ko-cpf-input.component';
import { AuthShellComponent } from './auth-shell.component';
import { ContaAcesso } from '../../core/models';
import { apenasDigitos, cpfValido, mascararCpf } from '../../core/identity/cpf';

type EtapaLogin = 'cpf' | 'desbloqueio' | 'membro-sem-gestao' | 'entrando';

const DURACAO_AVISO_SAIDA_MS = 9000;

@Component({
  selector: 'app-entrar-page',
  imports: [RouterLink, LucideDynamicIcon, KoButtonComponent, AuthShellComponent, KoCpfInputComponent],
  template: `
    <app-auth-shell>
      @if (motivo() === 'expirada') {
        <div class="auth-notice auth-notice--attention auth-notice--sessao" role="alert">
          <svg [lucideIcon]="clockIcon" aria-hidden="true"></svg>
          <span><strong>Sua sessão expirou.</strong> Entre novamente para continuar.</span>
        </div>
      } @else if (motivo() === 'anon' && avisoSaidaVisivel()) {
        <div class="auth-notice auth-notice--sessao" role="status">
          <svg [lucideIcon]="logoutIcon" aria-hidden="true"></svg>
          <span>Você saiu da sua sessão.</span>
        </div>
      }

      <div class="auth-heading">
        <h1>Portal administrativo</h1>
        @if (etapa() === 'cpf') {
          <p>Informe seu CPF para acessar sua conta.</p>
        }
      </div>

      @switch (etapa()) {
        @case ('cpf') {
          <div class="auth-step">
            <form class="auth-form" (submit)="continuarComCpf($event)">
              <div class="auth-field">
                <label for="login-cpf">CPF</label>
                <ko-cpf-input inputId="login-cpf" [invalid]="!!erroCpf()" [describedby]="descricaoCpf()" [(value)]="cpfMascarado" />
                @if (erroCpf()) {
                  <small class="auth-field__error" id="login-cpf-erro" role="alert">{{ erroCpf() }}</small>
                }
              </div>
              <ko-button label="Continuar" type="submit" size="large" [fluid]="true" />
            </form>

            @if (orientarPrimeiroAcesso()) {
              <div class="auth-notice auth-notice--info auth-notice--apos-form" role="status">
                <svg [lucideIcon]="infoIcon" aria-hidden="true"></svg>
                <span>Esta conta ainda não foi ativada. No <a routerLink="/primeiro-acesso">primeiro acesso</a>, informe o código recebido da secretaria.</span>
              </div>
            }

            <div class="auth-utilities">
              <p>Primeiro acesso? <a routerLink="/primeiro-acesso">Ativar conta</a></p>
              <p class="auth-utilities__help">Precisa de ajuda? Procure a secretaria da sua igreja.</p>
            </div>
          </div>
        }
        @case ('desbloqueio') {
          @if (desbloqueio(); as passo) {
            <div class="auth-step auth-unlock">
              <svg class="auth-unlock__icon" [lucideIcon]="fingerprintIcon" aria-hidden="true"></svg>
              <strong tabindex="-1" data-autofocus>{{ passo.primeiroNome }}, confirme que é você</strong>
              <p>Conta localizada para o CPF {{ mascararCpf(passo.conta.cpf) }}. Para entrar, use a mesma verificação que você já usa para desbloquear a tela do aparelho.</p>
              <ko-button label="Usar desbloqueio do aparelho" size="large" [fluid]="true" (clicked)="confirmarDesbloqueio(passo.conta)" />
              <button type="button" class="auth-link" (click)="voltarParaCpf()">Entrar com outro CPF</button>
            </div>
          }
        }
        @case ('membro-sem-gestao') {
          <div class="auth-step auth-unlock">
            <div class="auth-notice auth-notice--info" role="status">
              <svg [lucideIcon]="infoIcon" aria-hidden="true"></svg>
              <span>
                <strong tabindex="-1" data-autofocus>Seu acesso de membro é pelo aplicativo da igreja.</strong><br>
                Esta área é destinada a lideranças e secretarias. Se você recebeu um papel de liderança, procure a secretaria da sua igreja.
              </span>
            </div>
            <button type="button" class="auth-link" (click)="voltarParaCpf()">Voltar</button>
          </div>
        }
        @case ('entrando') {
          <div class="auth-step auth-unlock" aria-live="polite">
            <span class="auth-spinner" aria-hidden="true"></span>
            <strong>Verificação confirmada</strong>
            <p>Abrindo sua área de trabalho…</p>
          </div>
        }
      }
    </app-auth-shell>
  `,
  styles: [`
    .auth-notice--sessao{margin-bottom:22px}
    .auth-notice--apos-form{margin-top:18px}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EntrarPage {
  private readonly context = inject(AppContextService);
  private readonly identity = inject(IdentityService);
  readonly pessoas = inject(PessoasRepository);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly host = inject(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly clockIcon = LucideClock;
  readonly logoutIcon = LucideLogOut;
  readonly infoIcon = LucideInfo;
  readonly fingerprintIcon = LucideFingerprint;

  readonly motivo = signal(this.route.snapshot.queryParamMap.get('motivo') ?? '');
  readonly avisoSaidaVisivel = signal(true);

  readonly etapa = signal<EtapaLogin>('cpf');
  readonly desbloqueio = signal<{ conta: ContaAcesso; primeiroNome: string } | null>(null);
  readonly cpfMascarado = signal('');
  readonly erroCpf = signal('');
  readonly orientarPrimeiroAcesso = signal(false);
  readonly descricaoCpf = computed(() => (this.erroCpf() ? 'login-cpf-erro' : undefined));
  private readonly limparErrosAoDigitar = effect(() => { this.cpfMascarado(); this.erroCpf.set(''); this.orientarPrimeiroAcesso.set(false); });
  readonly mascararCpf = mascararCpf;

  constructor() {
    if (this.motivo() === 'anon') {
      const timer = setTimeout(() => this.avisoSaidaVisivel.set(false), DURACAO_AVISO_SAIDA_MS);
      this.destroyRef.onDestroy(() => clearTimeout(timer));
    }
  }

  continuarComCpf(event: Event): void {
    event.preventDefault();
    const digitos = apenasDigitos(this.cpfMascarado());
    if (digitos.length < 11) {
      this.erroCpf.set('Informe os 11 números do CPF.');
      return;
    }
    if (!cpfValido(digitos)) {
      this.erroCpf.set('Este CPF não é válido. Confira os números digitados.');
      return;
    }
    const conta = this.identity.contaPorCpf(digitos);
    if (!conta) {
      this.erroCpf.set('CPF não reconhecido ou acesso não liberado.');
      return;
    }
    if (conta.estado === 'pendente') {
      this.orientarPrimeiroAcesso.set(true);
      this.erroCpf.set('');
      return;
    }
    if (!conta.profileId) {
      this.etapa.set('membro-sem-gestao');
      this.focarNoPasso();
      return;
    }
    const primeiroNome = (this.pessoas.personById(conta.pessoaId)?.nome ?? '').split(' ')[0] || 'Olá';
    this.desbloqueio.set({ conta, primeiroNome });
    this.etapa.set('desbloqueio');
    this.focarNoPasso();
  }

  confirmarDesbloqueio(conta: ContaAcesso): void {
    this.etapa.set('entrando');
    this.context.entrarComConta(conta);
    setTimeout(() => void this.router.navigateByUrl('/gestao/inicio'), 450);
  }

  voltarParaCpf(): void {
    this.desbloqueio.set(null);
    this.etapa.set('cpf');
  }

  private focarNoPasso(): void {
    setTimeout(() => (this.host.nativeElement as HTMLElement).querySelector<HTMLElement>('[data-autofocus]')?.focus());
  }
}
