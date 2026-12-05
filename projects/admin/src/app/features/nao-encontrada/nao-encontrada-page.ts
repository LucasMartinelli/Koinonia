import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

@Component({
  selector: 'app-nao-encontrada-page',
  imports: [RouterLink, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Página não encontrada" description="O endereço não corresponde a nenhuma página do sistema." />
    <section class="panel">
      <div class="panel__body">
        <p>Verifique o endereço digitado ou volte para o início.</p>
        <p><a routerLink="/gestao/inicio">Voltar ao início</a></p>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NaoEncontradaPage {}
