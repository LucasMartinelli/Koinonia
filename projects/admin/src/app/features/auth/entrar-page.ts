import { ChangeDetectionStrategy, Component, effect, inject, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { IdentityService } from '../../core/identity/identity.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoCpfInputComponent } from '../../shared/components/ko-cpf-input/ko-cpf-input.component';
import { AuthShellComponent } from './auth-shell.component';
import { ChurchLevel, ContaAcesso, MockRole } from '../../core/models';
import { cpfCompleto, apenasDigitos, cpfValido, mascararCpf } from '../../core/identity/cpf';

type EtapaLogin = 'cpf' | 'desbloqueio' | 'membro-sem-gestao' | 'entrando';

@Component({
  selector: 'app-entrar-page',
  imports: [ReactiveFormsModule, RouterLink, KoButtonComponent, AuthShellComponent, KoCpfInputComponent],
  template: `
    <app-auth-shell>
      @if (motivo() === 'expirada') {
        <div class="login-alert" role="alert"><strong>Sua sessão expirou.</strong> Entre novamente para continuar.</div>
      } @else if (motivo() === 'anon') {
        <div class="login-alert login-alert--info" role="status">Você saiu da sua sessão. Informe seu CPF para entrar novamente.</div>
      }

      <div class="login-heading">
        <span>Acesso</span>
        <h1>Acessar a gestão da igreja</h1>
        @if (etapa() === 'cpf') {
          <p class="muted">Informe seu CPF para localizar sua conta. O acesso é confirmado no próprio aparelho — o CPF identifica seu cadastro, não é uma senha.</p>
        }
      </div>

      @switch (etapa()) {
        @case ('cpf') {
          <form class="login-form" (submit)="continuarComCpf($event)">
            <label class="login-field" for="login-cpf">CPF</label>
            <ko-cpf-input inputId="login-cpf" inputClass="login-input" describedby="login-cpf-hint" [(value)]="cpfMascarado" />
            <small id="login-cpf-hint" class="muted">Somente números; usado para localizar ou iniciar o cadastro.</small>
            @if (erroCpf()) {
              <div class="login-alert" role="alert">{{ erroCpf() }}</div>
            }
            @if (orientarPrimeiroAcesso()) {
              <div class="login-alert login-alert--info" role="status">
                <strong>Esta conta ainda não foi ativada.</strong> Use o código de ativação recebido da secretaria no
                <a routerLink="/primeiro-acesso">primeiro acesso</a>.
              </div>
            }
            <ko-button label="Continuar" type="submit" [disabled]="!cpfPreenchido()" />
          </form>
        }
        @case ('desbloqueio') {
          @if (desbloqueio(); as passo) {
            <div class="unlock-card">
              <span class="unlock-badge" aria-hidden="true"></span>
              <strong>{{ passo.primeiroNome }}, confirme que é você</strong>
              <p class="muted">Conta localizada para o CPF {{ mascararCpf(passo.conta.cpf) }}. Use o desbloqueio do aparelho para entrar — a mesma verificação que você usa para desbloquear a tela.</p>
              <ko-button label="Usar desbloqueio do aparelho" (clicked)="confirmarDesbloqueio(passo.conta)" />
              <button type="button" class="login-link" (click)="voltarParaCpf()">Entrar com outro CPF</button>
            </div>
          }
        }
        @case ('membro-sem-gestao') {
          <div class="login-alert login-alert--info" role="status">
            <strong>Seu acesso de membro é pelo aplicativo da igreja.</strong>
            Esta área é destinada às lideranças e secretarias. Se você recebeu um papel de liderança e acredita que deveria acessar, procure a secretaria da sua igreja.
          </div>
          <button type="button" class="login-link" (click)="voltarParaCpf()">Voltar</button>
        }
        @case ('entrando') {
          <div class="unlock-card" aria-live="polite">
            <span class="unlock-badge unlock-badge--ok" aria-hidden="true"></span>
            <strong>Verificação confirmada</strong>
            <p class="muted">Abrindo sua área de trabalho…</p>
          </div>
        }
      }

      @if (etapa() === 'cpf') {
        <p class="login-foot muted">Primeira vez aqui? <a class="login-inline-link" routerLink="/primeiro-acesso">Ative sua conta</a> com o código recebido da secretaria.</p>

        <details class="demo-drawer" id="login-demo-drawer">
          <summary>Acesso de demonstração do protótipo</summary>
          <div class="demo-drawer__body">
            <p class="muted">Este protótipo é navegável sem autenticação real. Escolha um recorte para explorar diretamente, ou use um CPF de exemplo: secretaria local <span class="mono">456.789.012-49</span>, dirigente <span class="mono">567.890.123-03</span>, tesouraria <span class="mono">678.901.234-69</span>.</p>
            <label class="login-field" for="login-level">Nível da igreja</label>
            <select id="login-level" [formControl]="levelControl">
              @for (option of context.levelOptions; track option.value) { <option [value]="option.value">{{ option.label }}</option> }
            </select>
            <label class="login-field" for="login-role">Perfil do usuário</label>
            <select id="login-role" [formControl]="roleControl">
              @for (option of context.roleOptions; track option.value) { <option [value]="option.value">{{ option.label }}</option> }
            </select>
            <p class="login-desc">{{ descricao() }}</p>
            <ko-button label="Entrar" appearance="outlined" (clicked)="entrarDemo()" />
          </div>
        </details>
      }
    </app-auth-shell>
  `,
  styles: [`
    .login-alert{border-radius:8px;padding:10px 12px;font-size:12px;background:color-mix(in srgb, var(--color-status-danger) 6%, var(--color-surface-canvas));border:1px solid color-mix(in srgb, var(--color-status-danger) 24%, var(--color-border-subtle))}
    .login-alert--info{background:color-mix(in srgb, var(--color-brand-primary) 5%, var(--color-surface-canvas));border-color:color-mix(in srgb, var(--color-brand-primary) 22%, var(--color-border-subtle))}
    .login-alert a{color:var(--color-brand-primary-strong);font-weight:700}
    .login-heading{display:grid;gap:8px}
    .login-heading>span{color:var(--color-text-secondary);font-family:var(--font-family-body);font-size:10px;font-weight:500;letter-spacing:.08em;text-transform:uppercase}
    h1{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:26px;line-height:1.12;letter-spacing:-.035em;text-wrap:balance}
    .login-heading p{margin:0;font-size:13px;line-height:1.5}
    .login-form{display:grid;gap:7px}
    .login-field{font-size:12px;font-weight:700;color:var(--color-text-secondary)}
    .login-input{min-height:44px;border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:8px;padding:8px 12px;background:var(--color-surface-canvas);color:var(--color-text-primary);font-size:16px;letter-spacing:.04em}
    .login-input:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .login-input::placeholder{color:color-mix(in srgb, var(--color-text-secondary) 55%, transparent)}
    select{min-height:40px;border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:8px;padding:8px 10px;background:var(--color-surface-canvas);color:var(--color-text-primary);font-size:13px}
    select:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .unlock-card{display:grid;gap:9px;justify-items:start}
    .unlock-card strong{font-family:var(--font-family-display);font-size:18px;letter-spacing:-.02em}
    .unlock-card p{margin:0;font-size:13px;line-height:1.5}
    .unlock-badge{width:34px;height:34px;border-radius:9px;background:color-mix(in srgb, var(--color-brand-primary) 10%, var(--color-surface-canvas));border:1px solid color-mix(in srgb, var(--color-brand-primary) 28%, var(--color-border-subtle));position:relative}
    .unlock-badge::after{content:'';position:absolute;inset:9px;border-radius:4px;border:2px solid var(--color-brand-primary-strong);border-top-width:5px}
    .unlock-badge--ok{background:color-mix(in srgb, var(--color-status-success) 10%, var(--color-surface-canvas));border-color:color-mix(in srgb, var(--color-status-success) 32%, var(--color-border-subtle))}
    .unlock-badge--ok::after{border-color:var(--color-status-success)}
    .login-link{border:0;background:transparent;padding:0;color:var(--color-brand-primary-strong);font-size:12px;font-weight:700;cursor:pointer;text-decoration:underline}
    .login-inline-link{color:var(--color-brand-primary-strong);font-weight:700}
    .login-foot{font-size:11px;margin:0}
    .login-desc{margin:0;font-size:12px;color:var(--color-text-secondary);min-height:2.4em}
    .demo-drawer{border-top:1px solid var(--color-border-subtle);padding-top:10px}
    .demo-drawer summary{cursor:pointer;font-size:11px;font-weight:650;letter-spacing:.02em;color:var(--color-text-secondary)}
    .demo-drawer summary:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:2px;border-radius:4px}
    .demo-drawer__body{display:grid;gap:7px;margin-top:10px}
    .demo-drawer__body .muted{font-size:11px;margin:0}
    .mono{font-family:var(--font-family-mono,monospace)}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EntrarPage {
  readonly context = inject(AppContextService);
  private readonly identity = inject(IdentityService);
  readonly pessoas = inject(PessoasRepository);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly levelControl = new FormControl<ChurchLevel>(this.context.levelId(), { nonNullable: true });
  readonly roleControl = new FormControl<MockRole>(this.context.roleId(), { nonNullable: true });
  readonly motivo = signal(this.route.snapshot.queryParamMap.get('motivo') ?? '');
  readonly descricao = signal('');

  readonly etapa = signal<EtapaLogin>('cpf');
  readonly desbloqueio = signal<{ conta: ContaAcesso; primeiroNome: string } | null>(null);
  readonly cpfMascarado = signal('');
  readonly cpfPreenchido = computed(() => cpfCompleto(this.cpfMascarado()));
  private readonly limparErrosAoDigitar = effect(() => { this.cpfMascarado(); this.erroCpf.set(''); this.orientarPrimeiroAcesso.set(false); });
  readonly erroCpf = signal('');
  readonly orientarPrimeiroAcesso = signal(false);
  readonly mascararCpf = mascararCpf;

  constructor() {
    const update = () => this.descricao.set(this.context.previewProfile(this.levelControl.value, this.roleControl.value).descricao);
    effect(() => {
      const level = this.context.levelId();
      const role = this.context.roleId();
      if (this.levelControl.value !== level) {
        this.levelControl.setValue(level, { emitEvent: false });
      }
      if (this.roleControl.value !== role) {
        this.roleControl.setValue(role, { emitEvent: false });
      }
      update();
    });
    update();
    this.levelControl.valueChanges.pipe(takeUntilDestroyed()).subscribe(update);
    this.roleControl.valueChanges.pipe(takeUntilDestroyed()).subscribe(update);
  }


  continuarComCpf(event: Event): void {
    event.preventDefault();
    const digitos = apenasDigitos(this.cpfMascarado());
    if (!cpfValido(digitos)) {
      this.erroCpf.set('Confira os números digitados — este CPF não é válido.');
      return;
    }
    const conta = this.identity.contaPorCpf(digitos);
    if (!conta) {
      this.erroCpf.set('CPF não reconhecido ou acesso não liberado. Se você ainda não ativou sua conta, use o primeiro acesso com o código recebido da secretaria.');
      return;
    }
    if (conta.estado === 'pendente') {
      this.orientarPrimeiroAcesso.set(true);
      this.erroCpf.set('');
      return;
    }
    if (!conta.profileId) {
      this.etapa.set('membro-sem-gestao');
      return;
    }
    const primeiroNome = (this.pessoas.personById(conta.pessoaId)?.nome ?? '').split(' ')[0] || 'Olá';
    this.desbloqueio.set({ conta, primeiroNome });
    this.etapa.set('desbloqueio');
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

  entrarDemo(): void {
    this.context.entrarComContexto(this.levelControl.value, this.roleControl.value);
    void this.router.navigateByUrl('/gestao/inicio');
  }
}
