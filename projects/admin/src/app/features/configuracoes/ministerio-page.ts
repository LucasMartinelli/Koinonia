import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-ministerio-page',
  template: `
    <div class="page-header"><div><h1>Configuração do ministério</h1><p>Visão simulada do pacote ministerial; nada é editável nesta fase.</p></div></div>
    <div class="grid-2">
      <section class="panel"><header class="panel__header"><h2>Identidade</h2></header><div class="panel__body"><p><strong>Instância:</strong> AD Belém — primeira instância</p><p><strong>Tema:</strong> aliases semânticos resolvidos pelo pacote Belém</p><p><strong>Assets:</strong> brasão e variantes autorizadas</p></div></section>
      <section class="panel"><header class="panel__header"><h2>Recursos habilitados</h2></header><div class="panel__body"><p>☑ Secretaria</p><p>☑ Agenda e escalas</p><p>☑ Tesouraria mockada</p><p>☐ Acervo digital</p></div></section>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MinisterioPage {}
