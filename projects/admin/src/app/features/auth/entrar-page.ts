import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';

@Component({
  selector: 'app-entrar-page',
  imports: [ReactiveFormsModule, KoButtonComponent],
  template: `
    <div class="login-screen">
      <section class="login-card">
        <aside class="login-aside">
          <div class="login-brand"><img class="login-logo" src="brand/brasao-ad-belem-negativo.png" alt="Brasão da AD Belém" width="34" height="40"><div><strong>AD Belém</strong><small>sistema de gestão</small></div></div>
          <div class="login-aside-copy">
            <span>Gestão da igreja</span>
            <strong>Secretaria, agenda, escalas e tesouraria em um só lugar.</strong>
            <p>Acompanhe pessoas, trâmites, finanças e estrutura com uma visão clara da igreja.</p>
          </div>
          <div class="login-aside-meta"><span aria-hidden="true"></span>AD Belém</div>
        </aside>

        <div class="login-panel">
          @if (motivo() === 'expirada') {
            <div class="login-alert" role="alert"><strong>Sua sessão expirou.</strong> Entre novamente para continuar.</div>
          } @else if (motivo() === 'anon') {
            <div class="login-alert login-alert--info" role="status">Você saiu da sua sessão. Escolha um perfil para entrar novamente.</div>
          }

          <div class="login-heading">
            <span>Acesso</span>
            <h1>Acessar a gestão da igreja</h1>
            <p class="muted">Escolha seu perfil para acessar as áreas e responsabilidades correspondentes.</p>
          </div>

          <div class="login-form">
            <label class="login-field" for="login-profile">Entrar como</label>
            <select id="login-profile" [formControl]="profileControl">
              @for (option of context.profileOptions; track option.value) { <option [value]="option.value">{{ option.label }}</option> }
            </select>
            <p class="login-desc">{{ descricao() }}</p>
          </div>

          <ko-button label="Entrar" (clicked)="entrar()" />
          <p class="login-foot muted">O acesso é individual e as permissões variam conforme o perfil.</p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .login-screen{min-height:100dvh;display:grid;place-items:center;padding:24px;background:var(--color-surface-muted)}
    .login-card{width:min(820px,100%);min-height:480px;display:grid;grid-template-columns:minmax(250px,.82fr) minmax(0,1.18fr);overflow:hidden;border:1px solid color-mix(in srgb, var(--color-border-subtle) 82%, transparent);border-radius:14px;background:var(--color-surface-canvas);box-shadow:0 18px 48px color-mix(in srgb, var(--color-surface-inverse) 10%, transparent)}
    .login-aside{display:flex;flex-direction:column;padding:28px 26px;color:var(--color-text-inverse);background:var(--color-surface-inverse)}
    .login-brand{display:flex;gap:10px;align-items:center}
    .login-brand strong{display:block;font-family:var(--font-family-display);font-size:16px;font-weight:700;letter-spacing:-.02em}
    .login-brand small{display:block;margin-top:2px;color:color-mix(in srgb, var(--color-text-inverse) 66%, transparent);font-family:var(--font-family-body);font-size:10px;letter-spacing:.04em}
    .login-logo{width:34px;height:40px;flex:0 0 auto;object-fit:contain}
    .login-aside-copy{display:grid;gap:9px;margin-top:auto;padding:44px 0}
    .login-aside-copy>span{color:color-mix(in srgb, var(--color-text-inverse) 62%, transparent);font-family:var(--font-family-body);font-size:10px;letter-spacing:.08em;text-transform:uppercase}
    .login-aside-copy strong{font-family:var(--font-family-display);font-size:24px;font-weight:650;letter-spacing:-.035em;line-height:1.15;text-wrap:balance}
    .login-aside-copy p{max-width:29ch;margin:0;color:color-mix(in srgb, var(--color-text-inverse) 72%, transparent);font-size:12px;line-height:1.5}
    .login-aside-meta{display:inline-flex;align-items:center;gap:7px;color:color-mix(in srgb, var(--color-text-inverse) 72%, transparent);font-family:var(--font-family-body);font-size:10px;letter-spacing:.02em}
    .login-aside-meta span{width:6px;height:6px;background:var(--color-brand-accent);border-radius:50%;box-shadow:0 0 0 2px color-mix(in srgb, var(--color-brand-accent) 20%, transparent)}
    .login-panel{display:flex;flex-direction:column;justify-content:center;padding:34px 36px;gap:16px}
    .login-alert{border-radius:8px;padding:10px 12px;font-size:12px;background:color-mix(in srgb, var(--color-status-danger) 6%, var(--color-surface-canvas));border:1px solid color-mix(in srgb, var(--color-status-danger) 24%, var(--color-border-subtle))}
    .login-alert--info{background:color-mix(in srgb, var(--color-brand-primary) 5%, var(--color-surface-canvas));border-color:color-mix(in srgb, var(--color-brand-primary) 22%, var(--color-border-subtle))}
    .login-heading{display:grid;gap:8px}
    .login-heading>span{color:var(--color-text-secondary);font-family:var(--font-family-body);font-size:10px;font-weight:500;letter-spacing:.08em;text-transform:uppercase}
    h1{margin:0;color:var(--color-text-primary);font-family:var(--font-family-display);font-size:26px;line-height:1.12;letter-spacing:-.035em;text-wrap:balance}
    .login-heading p{margin:0;font-size:13px;line-height:1.5}
    .login-form{display:grid;gap:7px}
    .login-field{font-size:12px;font-weight:700;color:var(--color-text-secondary)}
    select{min-height:40px;border:1px solid color-mix(in srgb, var(--color-border-subtle) 88%, transparent);border-radius:8px;padding:8px 10px;background:var(--color-surface-canvas);color:var(--color-text-primary);font-size:13px}
    select:focus-visible{outline:2px solid var(--color-focus-ring);outline-offset:1px}
    .login-desc{margin:0;font-size:12px;color:var(--color-text-secondary);min-height:2.4em}
    .login-foot{font-size:11px;margin:0}
    @media (max-width:700px){
      .login-screen{padding:14px;align-items:start}
      .login-card{grid-template-columns:1fr;min-height:0;margin-top:8px}
      .login-aside{padding:20px 18px;gap:18px}
      .login-aside-copy{margin-top:0;padding:10px 0 4px}
      .login-aside-copy strong{font-size:20px}
      .login-aside-meta{display:none}
      .login-panel{padding:24px 20px}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EntrarPage {
  readonly context = inject(AppContextService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly profileControl = new FormControl(this.context.profileId(), { nonNullable: true });
  readonly motivo = signal(this.route.snapshot.queryParamMap.get('motivo') ?? '');
  readonly descricao = signal('');

  constructor() {
    const update = () => this.descricao.set(this.context.profiles.find(p => p.id === this.profileControl.value)?.descricao ?? '');
    effect(() => {
      const profileId = this.context.profileId();
      if (this.profileControl.value !== profileId) {
        this.profileControl.setValue(profileId, { emitEvent: false });
      }
      this.descricao.set(this.context.profiles.find(p => p.id === profileId)?.descricao ?? '');
    });
    update();
    this.profileControl.valueChanges.subscribe(update);
  }

  entrar(): void {
    this.context.entrar(this.profileControl.value);
    void this.router.navigateByUrl('/gestao/inicio');
  }
}
