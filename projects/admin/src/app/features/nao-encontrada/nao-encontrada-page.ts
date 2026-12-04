import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-nao-encontrada-page',
  imports: [RouterLink],
  template: `
    <div class="page-header"><div><h1>Página não encontrada</h1><p>O endereço não corresponde a nenhuma página do sistema.</p></div></div>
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
