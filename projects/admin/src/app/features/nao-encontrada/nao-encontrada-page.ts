import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-nao-encontrada-page',
  imports: [RouterLink],
  template: `
    <div class="page-header"><div><h1>Página não encontrada</h1><p>O endereço não corresponde a nenhuma superfície do mock.</p></div></div>
    <section class="panel">
      <div class="panel__body">
        <p>Este é o estado de <strong>rota inválida</strong> da simulação — diferente de “acesso não autorizado”, que indica uma rota existente fora do perfil.</p>
        <p><a routerLink="/gestao/inicio">Voltar ao início</a></p>
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NaoEncontradaPage {}
