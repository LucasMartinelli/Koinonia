import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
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
        <div class="login-brand"><span class="login-mark">K</span><div><strong>Koinonia</strong><small>backoffice mockado — sem autenticação real</small></div></div>

        @if (motivo() === 'expirada') {
          <div class="login-alert" role="alert"><strong>Sessão expirada (simulação).</strong> Na versão real, tokens expiram e o usuário precisa se reautenticar; aqui basta entrar de novo.</div>
        } @else if (motivo() === 'anon') {
          <div class="login-alert login-alert--info" role="status">Você saiu da sessão simulada. Escolha um perfil para entrar novamente.</div>
        }

        <h1>Entrar na gestão fictícia</h1>
        <p class="muted">Não há senha nem verificação real: a escolha abaixo define <strong>com quem</strong> a simulação acontece. Na implementação real, o perfil viria do servidor após autenticação — nunca de seleção do cliente.</p>

        <label class="login-field" for="login-profile">Entrar como (perfil mockado)</label>
        <select id="login-profile" [formControl]="profileControl">
          @for (option of context.profileOptions; track option.value) { <option [value]="option.value">{{ option.label }}</option> }
        </select>
        <p class="login-desc">{{ descricao() }}</p>

        <ko-button label="Entrar na simulação" (clicked)="entrar()" />
        <p class="login-foot muted">Demonstração de UX de autenticação: login, logout e sessão expirada. Autorização real será sempre no servidor.</p>
      </section>
    </div>
  `,
  styles: [`
    .login-screen{min-height:100vh;display:grid;place-items:center;background:var(--color-surface-muted);padding:20px}
    .login-card{width:min(430px,100%);background:var(--color-surface-canvas);border:1px solid var(--color-border-subtle);border-radius:14px;padding:28px;display:flex;flex-direction:column;gap:12px}
    .login-brand{display:flex;gap:10px;align-items:center;margin-bottom:4px}
    .login-brand small{display:block;color:var(--color-text-secondary);font-size:11px}
    .login-mark{width:34px;height:34px;border-radius:9px;background:var(--color-brand-primary);color:var(--color-text-inverse);display:grid;place-items:center;font-weight:800}
    .login-alert{border-radius:8px;padding:10px 12px;font-size:13px;background:color-mix(in srgb, var(--color-status-danger) 8%, white);border:1px solid color-mix(in srgb, var(--color-status-danger) 30%, white)}
    .login-alert--info{background:color-mix(in srgb, var(--color-brand-primary) 8%, white);border-color:color-mix(in srgb, var(--color-brand-primary) 30%, white)}
    h1{margin:0;font-size:20px}
    .login-field{font-size:12px;font-weight:700;color:var(--color-text-secondary)}
    select{border:1px solid var(--color-border-subtle);border-radius:var(--radius-button);padding:9px 10px;background:var(--color-surface-canvas);font-size:14px}
    .login-desc{margin:0;font-size:12px;color:var(--color-text-secondary);min-height:2.4em}
    .login-foot{font-size:11px;margin:4px 0 0}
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
    update();
    this.profileControl.valueChanges.subscribe(update);
  }

  entrar(): void {
    this.context.entrar(this.profileControl.value);
    void this.router.navigateByUrl('/gestao/inicio');
  }
}
