import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Moldura das telas públicas de acesso (entrar, primeiro acesso):
 * coluna institucional em marinho à esquerda, conteúdo projetado à direita.
 * O painel carrega apenas a identidade da instituição — nunca copy promocional.
 */
@Component({
  selector: 'app-auth-shell',
  template: `
    <div class="auth-screen">
      <aside class="auth-brand">
        <img class="auth-brand__watermark" src="brand/brasao-ad-belem-negativo.png" alt="" aria-hidden="true">
        <div class="auth-brand__content">
          <div class="auth-brand__lockup">
            <img class="auth-brand__crest" src="brand/brasao-ad-belem-negativo.png" alt="" width="647" height="757">
            <div class="auth-brand__name">
              <span>Assembleia de Deus em São Paulo</span>
              <strong>Ministério do Belém</strong>
            </div>
          </div>
        </div>
        <p class="auth-brand__foot">Acesso destinado a lideranças e secretarias.</p>
      </aside>
      <main class="auth-main">
        <div class="auth-column">
          <div class="auth-card">
            <ng-content />
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    .auth-screen{min-height:100dvh;display:grid;grid-template-columns:minmax(340px,.38fr) minmax(0,.62fr);background:var(--color-surface-app)}
    .auth-brand{position:relative;display:flex;flex-direction:column;padding:clamp(30px,4vw,52px);overflow:hidden;color:var(--color-text-inverse);background:linear-gradient(158deg,color-mix(in srgb,var(--color-surface-inverse) 78%,var(--color-brand-primary)) 0%,var(--color-surface-inverse) 48%,color-mix(in srgb,var(--color-surface-inverse) 92%,var(--color-brand-primary)) 100%);border-right:1px solid color-mix(in srgb,var(--color-surface-inverse) 74%,var(--color-brand-primary))}
    .auth-brand::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 79px,color-mix(in srgb,var(--color-text-inverse) 5%,transparent) 79px 80px);mask-image:linear-gradient(180deg,transparent 0,black 18%,black 76%,transparent 100%);opacity:.36;pointer-events:none}
    .auth-brand__watermark{position:absolute;right:-150px;bottom:-128px;width:430px;max-width:none;opacity:.045;pointer-events:none}
    .auth-brand__content{position:relative;z-index:1;display:flex;flex:1 1 auto;align-items:flex-start}
    .auth-brand__lockup{display:flex;flex-direction:column;align-items:flex-start;gap:22px;margin-top:clamp(32px,10vh,96px);text-align:left}
    .auth-brand__crest{display:block;width:auto;height:88px;flex:0 0 auto;object-fit:contain}
    .auth-brand__name{display:grid;gap:7px;min-width:0}
    .auth-brand__name span{color:color-mix(in srgb,var(--color-text-inverse) 78%,transparent);font-family:var(--font-family-body);font-size:12.5px;font-weight:600;letter-spacing:.015em;line-height:1.35}
    .auth-brand__name strong{max-width:14ch;color:var(--color-text-inverse);font-family:var(--font-family-display);font-size:clamp(22px,2vw,27px);font-weight:600;letter-spacing:-.035em;line-height:1.12;text-wrap:balance}
    .auth-brand__foot{position:relative;z-index:1;max-width:30ch;margin:0;color:color-mix(in srgb,var(--color-text-inverse) 68%,transparent);font-size:12px;line-height:1.5}
    .auth-main{display:flex;flex-direction:column;align-items:center;min-width:0;padding:48px 32px;background:linear-gradient(180deg,color-mix(in srgb,var(--color-surface-canvas) 72%,var(--color-surface-app)) 0%,var(--color-surface-app) 78%)}
    .auth-column{display:flex;flex-direction:column;width:min(424px,100%);margin:auto}
    .auth-card{padding:32px;border:1px solid color-mix(in srgb,var(--color-border-subtle) 72%,transparent);border-radius:var(--radius-modal);background:var(--color-surface-canvas);box-shadow:var(--shadow-card-proposed)}
    @media (max-width:900px){
      .auth-screen{grid-template-columns:1fr;grid-template-rows:auto 1fr}
      .auth-brand{min-height:72px;padding:14px 20px;border-right:0;border-bottom:1px solid color-mix(in srgb,var(--color-surface-inverse) 74%,var(--color-brand-primary))}
      .auth-brand::before{background:repeating-linear-gradient(90deg,transparent 0 63px,color-mix(in srgb,var(--color-text-inverse) 4%,transparent) 63px 64px);mask-image:none;opacity:.38}
      .auth-brand__watermark{right:-96px;top:-112px;bottom:auto;width:250px;opacity:.04}
      .auth-brand__content{align-items:center}
      .auth-brand__lockup{flex-direction:row;gap:13px;margin:0;padding:0;text-align:left}
      .auth-brand__crest{height:42px}
      .auth-brand__name{gap:2px}
      .auth-brand__name span{font-size:10.5px}
      .auth-brand__name strong{font-size:15px;letter-spacing:-.018em}
      .auth-brand__foot{display:none}
      .auth-main{align-items:flex-start;padding:34px 20px 32px}
      .auth-column{width:min(440px,100%);margin:0 auto}
      .auth-card{padding:24px 20px}
    }
    @media (max-width:380px){
      .auth-brand__name span{display:none}
      .auth-card{padding:22px 16px}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuthShellComponent {}
