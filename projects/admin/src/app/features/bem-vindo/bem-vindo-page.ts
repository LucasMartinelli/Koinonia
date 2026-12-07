import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PessoasRepository } from '../../core/data/pessoas.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { CAPABILITY_LABELS, Capability } from '../../core/models';

const CAPACIDADES_NAVEGACAO = ['inicio', 'pessoas', 'solicitacoes', 'documentos', 'agenda', 'grupos', 'escalas', 'avisos', 'tesouraria', 'estrutura', 'acessos', 'relatorios'] as const;

interface ProximoPasso {
  titulo: string;
  detalhe: string;
  rota: string;
}

@Component({
  selector: 'app-bem-vindo-page',
  imports: [RouterLink, KoButtonComponent],
  template: `
    <section class="welcome-hero panel">
      <span class="welcome-hero__eyebrow">Conta ativada</span>
      <h1>Bem-vindo à gestão da igreja{{ primeiroNome() }}</h1>
      <p>
        Você entra como <strong>{{ context.profile().label }}</strong> — {{ context.profile().escopo }}.
        Este é o resumo do que seu papel pode fazer por aqui.
      </p>
      <div class="welcome-hero__actions">
        <ko-button label="Ir para o início" (clicked)="irParaInicio()" />
      </div>
      @if (context.mfaPendente()) {
        <div class="welcome-mfa" role="alert">
          <strong>Verificação adicional pendente.</strong> Seu papel tem responsabilidades ampliadas e as ações sensíveis ficam bloqueadas até você concluir a configuração — procure a opção no aviso no topo das páginas.
        </div>
      }
    </section>

    <div class="welcome-grid">
      <section class="panel">
        <header class="panel__header"><h2>Áreas liberadas para você</h2></header>
        <div class="panel__body">
          <ul class="welcome-areas">
            @for (area of areas(); track area) {
              <li>{{ area }}</li>
            }
          </ul>
          <p class="muted welcome-note">O acesso é individual e limitado ao seu escopo. Cargo eclesiástico e permissões do sistema são coisas independentes.</p>
        </div>
      </section>

      <section class="panel">
        <header class="panel__header"><h2>Por onde começar</h2></header>
        <div class="panel__body welcome-steps">
          @for (passo of passos(); track passo.titulo) {
            <a class="welcome-step" [routerLink]="passo.rota">
              <strong>{{ passo.titulo }}</strong>
              <span class="muted">{{ passo.detalhe }}</span>
            </a>
          }
        </div>
      </section>
    </div>

  `,
  styles: [`
    .welcome-hero{padding:var(--space-4);display:grid;gap:8px;margin-bottom:var(--space-4)}
    .welcome-hero__eyebrow{font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--color-status-success)}
    .welcome-hero h1{margin:0;font-family:var(--font-family-display);font-size:24px;letter-spacing:-.03em}
    .welcome-hero p{margin:0;font-size:13px;line-height:1.55;max-width:64ch}
    .welcome-mfa{border-radius:8px;padding:10px 12px;font-size:12px;line-height:1.5;max-width:62ch;background:color-mix(in srgb, var(--color-status-warning) 8%, var(--color-surface-canvas));border:1px solid color-mix(in srgb, var(--color-status-warning) 30%, var(--color-border-subtle))}
    .welcome-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--space-4);margin-bottom:var(--space-4)}
    .welcome-areas{margin:0;padding-left:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px}
    .welcome-areas li{border:1px solid var(--hairline-strong);color:var(--color-text-primary);background:var(--color-surface-field);border-radius:calc(var(--radius-button) - 2px);padding:4px 10px;font-size:12px;font-weight:600}
    .welcome-note{font-size:12px;margin:var(--space-3) 0 0}
    .welcome-steps{display:grid;gap:0}
    .welcome-step{display:grid;gap:2px;border-bottom:1px solid var(--hairline);padding:10px 2px;text-decoration:none;color:var(--color-text-primary);font-size:13px;transition:background-color var(--motion-duration-fast) var(--motion-ease-standard)}
    .welcome-step:first-child{padding-top:2px}
    .welcome-step:last-child{border-bottom:0;padding-bottom:2px}
    .welcome-step:hover,.welcome-step:focus-visible{background:color-mix(in srgb, var(--color-brand-primary) 3%, var(--color-surface-canvas))}
    .welcome-step:hover strong,.welcome-step:focus-visible strong{color:var(--color-brand-primary-strong)}
    .welcome-step strong{font-size:13px}
    .welcome-step span{font-size:12px}
    .welcome-hero__actions{display:flex;margin-top:4px}
    @media (max-width:900px){.welcome-grid{grid-template-columns:1fr}}
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BemVindoPage {
  readonly context = inject(AppContextService);
  readonly pessoas = inject(PessoasRepository);
  private readonly router = inject(Router);

  readonly primeiroNome = computed(() => {
    const conta = this.context.conta();
    if (!conta) return '';
    const nome = this.pessoas.personById(conta.pessoaId)?.nome ?? '';
    return nome ? `, ${nome.split(' ')[0]}` : '';
  });

  readonly areas = computed(() =>
    this.context.profile().capabilities
      .filter(capability => (CAPACIDADES_NAVEGACAO as readonly string[]).includes(capability))
      .map(capability => CAPABILITY_LABELS[capability])
  );

  readonly passos = computed<ProximoPasso[]>(() => {
    const passos: ProximoPasso[] = [];
    const can = (capability: Capability) => this.context.hasCapability(capability);
    if (can('pessoas')) {
      passos.push({ titulo: 'Pré-habilitar o acesso de uma pessoa', detalhe: 'Comece pelo CPF, cadastre sem duplicar e emita o código de ativação presencial.', rota: '/gestao/pessoas/pre-habilitar' });
      passos.push({ titulo: 'Conhecer o cadastro de pessoas', detalhe: 'Membros, congregados e candidatos a batismo da sua igreja.', rota: '/gestao/pessoas' });
    }
    if (can('acessos')) {
      passos.push({ titulo: 'Revisar acessos e concessões', detalhe: 'Contas pendentes, códigos vigentes e papéis concedidos no seu escopo.', rota: '/gestao/estrutura/acessos' });
    }
    if (can('agenda')) {
      passos.push({ titulo: 'Ver a agenda da igreja', detalhe: 'Cultos, ensaios e reuniões programados.', rota: '/gestao/agenda' });
    }
    if (can('tesouraria')) {
      passos.push({ titulo: 'Acompanhar a tesouraria', detalhe: 'Lançamentos, conciliação e prestação de contas.', rota: '/gestao/tesouraria/painel' });
    }
    if (passos.length === 0) {
      passos.push({ titulo: 'Ir para o início', detalhe: 'Resumo da sua área de trabalho e pendências.', rota: '/gestao/inicio' });
    }
    return passos.slice(0, 4);
  });

  irParaInicio(): void {
    void this.router.navigateByUrl('/gestao/inicio');
  }
}
