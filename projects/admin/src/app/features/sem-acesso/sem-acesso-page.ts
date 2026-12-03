import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AppContextService } from '../../core/context/app-context.service';

@Component({
  selector: 'app-sem-acesso-page',
  imports: [RouterLink],
  template: `
    <section class="empty-state panel">
      <span class="empty-state__mark">⊘</span>
      <h1>Acesso não autorizado neste contexto mockado</h1>
      <p>
        O perfil <strong>{{ context.profile().label }}</strong> não possui a capability necessária para
        <span class="mono">{{ attemptedPath() }}</span> na unidade {{ context.unit().nome }}.
      </p>
      <p>Este estado representa a expectativa de autorização da futura API; ele não é uma proteção de segurança real.</p>
      <p><a routerLink="/gestao/inicio">Voltar ao início permitido</a></p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SemAcessoPage {
  readonly context = inject(AppContextService);
  private readonly route = inject(ActivatedRoute);
  readonly attemptedPath = () => this.route.snapshot.queryParamMap.get('from') ?? 'esta área';
}
