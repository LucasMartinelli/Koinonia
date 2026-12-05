import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Moldura das telas públicas de acesso (entrar, primeiro acesso):
 * painel de marca à esquerda, conteúdo projetado à direita.
 */
@Component({
  selector: 'app-auth-shell',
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
          <ng-content />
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
export class AuthShellComponent {}
