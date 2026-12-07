import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppContextService } from '../../core/context/app-context.service';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { CAPABILITY_LABELS, DEMO_PERSONA_NOME } from '../../core/models';
import { mascararCpf } from '../../core/identity/cpf';
import { iniciaisDeNome } from '../../shared/iniciais';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';
import { KoStatusIndicatorComponent } from '../../shared/components/ko-status-indicator/ko-status-indicator.component';
import { MfaSetupDialogComponent } from '../shell/mfa-setup-dialog.component';
import {
  LucideDynamicIcon,
  LucideFingerprint,
  LucideMonitorSmartphone,
  LucideScanFace,
  type LucideIconInput
} from '@lucide/angular';

@Component({
  selector: 'app-minha-conta-page',
  imports: [KoButtonComponent, KoPageHeaderComponent, KoStatusIndicatorComponent, MfaSetupDialogComponent, LucideDynamicIcon],
  template: `
    <ko-page-header title="Minha conta" description="Identidade, segurança e alcance do seu acesso nesta área de trabalho." />

    <div class="account-layout">
      <div class="account-main">
        <section class="panel" aria-labelledby="account-identity-title">
          <header class="panel__header">
            <h2 id="account-identity-title">Identidade</h2>
            @if (conta(); as c) { <span class="meta">{{ c.id }}</span> }
          </header>
          <div class="panel__body account-identity">
            <div class="account-identity__main">
              <span class="user-avatar user-avatar--xl" aria-hidden="true">{{ initials() }}</span>
              <div class="account-identity__copy">
                <div class="account-identity__namerow">
                  <strong>{{ identityName() }}</strong>
                  <span class="role-badge">{{ cargoBadge() }}</span>
                </div>
              </div>
            </div>
            <dl class="account-facts">
              <div><dt>Unidade de vínculo</dt><dd>{{ context.homeUnit().nome }}</dd></div>
              <div><dt>Abrangência</dt><dd>{{ escopoDisplay() }}</dd></div>
              @if (context.profile().departamento) {
                <div><dt>Departamento</dt><dd>{{ context.profile().departamento }}</dd></div>
              }
              @if (conta(); as c) {
                <div><dt>CPF</dt><dd class="meta">{{ mascararCpf(c.cpf) }}</dd></div>
                <div><dt>Conta ativada em</dt><dd class="meta">{{ contaAtivadaDisplay() }}</dd></div>
              }
            </dl>
            @if (!conta()) {
              <p class="account-demo-note">Recorte de demonstração — os dados de conta aparecem quando a entrada é feita com um CPF de exemplo na tela de acesso.</p>
            }
          </div>
        </section>

        <section class="panel" aria-labelledby="account-security-title">
          <header class="panel__header"><h2 id="account-security-title">Segurança e entrada</h2></header>
          <div class="panel__body panel__body--flush account-security">
            <div class="security-row">
              <svg [lucideIcon]="fingerprintIcon" [size]="18" [strokeWidth]="1.7" aria-hidden="true"></svg>
              <div class="security-row__copy">
                <strong>Entrada pelo aparelho</strong>
                <small>O acesso é confirmado no desbloqueio do próprio aparelho — o CPF identifica seu cadastro, não é uma senha.</small>
              </div>
              <ko-status-indicator label="Em uso" tone="success" />
            </div>
            <div class="security-row">
              <svg [lucideIcon]="scanFaceIcon" [size]="18" [strokeWidth]="1.7" aria-hidden="true"></svg>
              <div class="security-row__copy">
                <strong>Verificação adicional</strong>
                <small>{{ verificacaoTexto() }}</small>
              </div>
              @if (verificacaoEstado() === 'configurada') {
                <ko-status-indicator label="Configurada" tone="success" />
              } @else if (verificacaoEstado() === 'pendente') {
                <ko-button label="Configurar" size="small" appearance="outlined" (clicked)="mfaOpen.set(true)" />
              } @else if (verificacaoEstado() === 'nao-exigida') {
                <span class="security-row__state muted">não exigida</span>
              }
            </div>
            <div class="security-row security-row--last">
              <svg [lucideIcon]="sessionIcon" [size]="18" [strokeWidth]="1.7" aria-hidden="true"></svg>
              <div class="security-row__copy">
                <strong>Sessão atual · este aparelho</strong>
                <small>Vale apenas neste navegador e se encerra ao sair ou fechar a janela.</small>
              </div>
              <ko-button class="security-row__text-action" label="Sair" severity="danger" appearance="text" size="small" (clicked)="sair()" />
            </div>
          </div>
        </section>
      </div>

      <section class="panel account-scope-panel" aria-labelledby="account-scope-title">
        <header class="panel__header">
          <h2 id="account-scope-title">Alcance do acesso</h2>
          <span class="meta">{{ context.profile().capabilities.length }} capacidades</span>
        </header>
        <div class="panel__body account-scope">
          <h3>Áreas liberadas</h3>
          <ul class="scope-chips" aria-label="Áreas liberadas">
            @for (area of areasLiberadas(); track area) {
              <li>{{ area }}</li>
            }
          </ul>
          <h3>Autorizações ampliadas</h3>
          @if (ampliadas().length) {
            <ul class="scope-grants" aria-label="Autorizações ampliadas">
              @for (item of ampliadas(); track item) {
                <li>{{ item }}</li>
              }
            </ul>
          } @else {
            <p class="muted scope-empty">Nenhuma — este perfil atua dentro das áreas liberadas, sem atos ampliados.</p>
          }
          <p class="scope-note">Na versão conectada, este alcance vem das concessões registradas pela administração — papel, unidade e abrangência — e muda quando uma concessão é criada, revogada ou vence.</p>
        </div>
      </section>
    </div>

    <app-mfa-setup-dialog [(visible)]="mfaOpen" />
  `,
  styles: [`
    :host{display:block;width:100%;max-width:var(--layout-container-max);margin-inline:auto;container-type:inline-size}
    .account-layout{display:grid;align-items:start;gap:20px}
    .account-main{display:grid;min-width:0;gap:20px}
    .account-main .panel,.account-scope-panel{margin-bottom:0}
    @container (min-width: 840px){
      .account-layout{grid-template-columns:minmax(0,1.1fr) minmax(320px,.9fr)}
    }
    .account-identity{display:grid;gap:16px}
    .account-identity__main{display:flex;align-items:center;min-width:0;gap:16px}
    .account-identity__copy{display:grid;gap:4px;justify-items:start;min-width:0}
    .account-identity__namerow{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .account-identity__copy strong{color:var(--color-text-primary);font-family:var(--font-family-display);font-size:18px;font-weight:700;letter-spacing:-0.024em;line-height:1.2}
    .account-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));margin:0;padding:15px 0 0;gap:12px 22px;border-top:1px solid var(--hairline)}
    .account-facts div{display:grid;gap:2px;min-width:0}
    .account-facts dt{color:var(--color-text-secondary);font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
    .account-facts dd{overflow:hidden;margin:0;color:var(--color-text-primary);font-size:13px;font-weight:600;text-overflow:ellipsis;white-space:nowrap}
    .account-facts dd.meta{font-variant-numeric:tabular-nums slashed-zero;font-weight:700;letter-spacing:.01em}
    .account-demo-note{margin:0;padding:10px 12px;color:var(--color-text-secondary);background:color-mix(in srgb,var(--color-surface-muted) 64%,var(--color-surface-canvas));border-radius:var(--radius-button);font-size:11.5px;line-height:1.45}
    .account-security{display:grid}
    .security-row{display:flex;align-items:flex-start;padding:13px 14px;gap:12px;border-bottom:1px solid var(--hairline)}
    .security-row>svg{width:18px;height:18px;flex:0 0 auto;margin-top:1px;color:var(--color-text-secondary)}
    .security-row__copy{display:grid;flex:1;min-width:0;gap:3px}
    .security-row__copy strong{color:var(--color-text-primary);font-size:13px;font-weight:700;line-height:1.35}
    .security-row__copy small{color:var(--color-text-secondary);font-size:11.5px;line-height:1.45}
    .security-row>ko-status-indicator,.security-row>ko-button,.security-row__state{align-self:flex-start;flex:0 0 auto}
    .security-row__state{font-size:11px;white-space:nowrap}
    .security-row__text-action{margin-top:-8px}
    .security-row .muted{color:var(--color-text-secondary)}
    .security-row--last{border-bottom:0}
    .account-scope{display:grid;align-content:start;gap:8px}
    .account-scope h3{margin:0;color:var(--color-text-secondary);font-family:var(--font-family-body);font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
    .account-scope h3:not(:first-child){margin-top:9px}
    .scope-chips{display:flex;margin:0;padding:0;gap:5px 6px;flex-wrap:wrap;list-style:none}
    .scope-chips li{display:inline-flex;align-items:center;min-height:22px;padding:2px 8px;color:var(--color-text-primary);background:color-mix(in srgb,var(--color-surface-muted) 64%,var(--color-surface-canvas));border-radius:calc(var(--radius-button) - 2px);font-size:11.5px;font-weight:600;line-height:1.15;white-space:nowrap}
    .scope-grants{display:grid;margin:0;padding:0;gap:6px;list-style:none}
    .scope-grants li{color:var(--color-text-primary);font-size:12.5px;font-weight:600;line-height:1.4}
    .scope-empty{margin:0;font-size:12px}
    .scope-note{margin:8px 0 0;padding-top:11px;color:var(--color-text-secondary);border-top:1px solid var(--hairline);font-size:11.5px;line-height:1.5}
    .muted{color:var(--color-text-secondary)}
    @container (max-width: 560px){
      .account-identity{gap:14px}
      .account-identity__main{gap:12px}
      .security-row{padding:12px;gap:10px}
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MinhaContaPage {
  readonly context = inject(AppContextService);
  private readonly pessoas = inject(PessoasRepository);
  private readonly router = inject(Router);

  readonly fingerprintIcon: LucideIconInput = LucideFingerprint;
  readonly scanFaceIcon: LucideIconInput = LucideScanFace;
  readonly sessionIcon: LucideIconInput = LucideMonitorSmartphone;

  readonly mfaOpen = signal(false);
  readonly conta = this.context.conta;
  readonly mascararCpf = mascararCpf;

  readonly titular = computed(() => {
    const conta = this.conta();
    return conta ? this.pessoas.personById(conta.pessoaId) : undefined;
  });

  /** Nome em destaque — o titular da conta na entrada por CPF; a persona de demonstração no atalho de contexto. */
  readonly identityName = computed(() => this.titular()?.nome ?? DEMO_PERSONA_NOME);

  /** Cargo em destaque no badge: o cargo declarado da pessoa quando a entrada é por CPF; o papel do perfil em uso no recorte de demonstração. */
  readonly cargoBadge = computed(() => this.titular()?.papel ?? this.context.profile().papel);

  readonly initials = computed(() => iniciaisDeNome(this.identityName()));

  readonly contaAtivadaDisplay = computed(() => {
    const conta = this.conta();
    const iso = conta?.ativadaEm ?? conta?.criadaEm;
    return iso ? new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR') : '';
  });

  readonly escopoDisplay = computed(() => {
    const profile = this.context.profile();
    return profile.escopo === this.context.homeUnit().nome ? 'Somente esta igreja' : profile.escopo;
  });

  readonly verificacaoEstado = computed<'configurada' | 'pendente' | 'nao-exigida' | 'demonstracao'>(() => {
    const conta = this.conta();
    if (!conta) return 'demonstracao';
    if (!conta.privilegiada) return 'nao-exigida';
    return conta.mfaConfigurado ? 'configurada' : 'pendente';
  });

  readonly verificacaoTexto = computed(() => {
    switch (this.verificacaoEstado()) {
      case 'configurada':
        return 'Ações sensíveis pedem a confirmação da sua identidade a cada operação.';
      case 'pendente':
        return 'Exigida para contas com autoridade ampliada — enquanto não configurada, as capacidades ampliadas ficam bloqueadas.';
      case 'nao-exigida':
        return 'Este perfil não tem autoridade ampliada; a verificação passa a ser exigida se uma concessão sensível for registrada.';
      default:
        return 'Contas com autoridade ampliada exigem este passo — o estado aparece aqui quando a entrada é feita com um CPF de exemplo.';
    }
  });

  readonly areasLiberadas = computed(() =>
    this.context.profile().capabilities
      .filter(capability => !capability.includes(':'))
      .map(capability => CAPABILITY_LABELS[capability])
  );

  readonly ampliadas = computed(() =>
    this.context.profile().capabilities
      .filter(capability => capability.includes(':'))
      .map(capability => CAPABILITY_LABELS[capability])
  );

  sair(): void {
    this.context.sair();
    void this.router.navigate(['/entrar'], { queryParams: { motivo: 'anon' } });
  }
}
