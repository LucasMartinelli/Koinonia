import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';

@Component({
  selector: 'app-grupos-page',
  template: `
    <div class="page-header"><div><h1>Grupos</h1><p>Grupos fictícios, líderes e participação aproximada.</p></div></div>
    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Grupo</th><th>Líder</th><th>Unidade</th><th>Dia</th><th class="num">Participantes</th></tr></thead>
        <tbody>
          @for (group of data.groups(); track group.id) {
            <tr><td class="mono">{{ group.id }}</td><td><strong>{{ group.nome }}</strong></td><td>{{ group.lider }}</td><td>{{ data.unitName(group.unidadeId) }}</td><td>{{ group.dia }}</td><td class="num">{{ group.participantes }}</td></tr>
          }
        </tbody>
      </table>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GruposPage { readonly data = inject(GestaoDataRepository); }
