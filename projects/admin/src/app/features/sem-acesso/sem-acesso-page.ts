import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AppContextService } from '../../core/context/app-context.service';

@Component({
  selector: 'app-sem-acesso-page',
  imports: [RouterLink],
  template: `
    <section class="empty-state panel">
      <span class="empty-state__mark">⊘</span>
      <h1>Acesso não autorizado</h1>
      <p>
        O perfil <strong>{{ context.profile().label }}</strong> não tem permissão para acessar esta área
        na unidade {{ context.unit().nome }}.
      </p>
      <p>Se você precisa deste acesso, procure a administração da igreja.</p>
      <p><a routerLink="/gestao/inicio">Voltar ao início</a></p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SemAcessoPage {
  readonly context = inject(AppContextService);
}
