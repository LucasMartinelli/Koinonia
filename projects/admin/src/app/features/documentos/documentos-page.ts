import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { GestaoDataRepository } from '../../core/data/gestao-data.repository';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';

@Component({
  selector: 'app-documentos-page',
  imports: [DatePipe, KoButtonComponent, KoTagComponent],
  template: `
    <div class="page-header"><div><h1>Documentos</h1><p>Modelos e emissões fictícias para validar fluxo documental.</p></div></div>
    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Tipo</th><th>Referência</th><th>Unidade</th><th>Status</th><th>Data</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (doc of data.documents(); track doc.id) {
            <tr>
              <td class="mono">{{ doc.id }}</td><td><strong>{{ doc.tipo }}</strong></td><td>{{ doc.referencia }}</td><td>{{ data.unitName(doc.unidadeId) }}</td>
              <td><ko-tag [value]="doc.status" [severity]="doc.status === 'emitido' ? 'success' : doc.status === 'modelo' ? 'info' : 'warn'" /></td>
              <td class="mono">{{ doc.data | date:'dd/MM/yyyy' }}</td>
              <td class="row-actions"><ko-button label="Emitir" size="small" appearance="text" [disabled]="doc.status !== 'pendente'" (clicked)="data.emitDocument(doc.id)" /></td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DocumentosPage { readonly data = inject(GestaoDataRepository); }
