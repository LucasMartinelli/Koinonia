import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { DocumentosRepository } from '../../core/data/documentos.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { DocumentItem } from '../../core/models';
import { StatusSeverityPipe } from '../../shared/pipes/status-severity.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

@Component({
  selector: 'app-documentos-page',
  imports: [DatePipe, KoButtonComponent, KoTagComponent, StatusSeverityPipe, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Documentos" description="Modelos e documentos emitidos pela secretaria." />
    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Tipo / número</th><th>Referência</th><th>Autoridade / unidade</th><th>Status</th><th>Data</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (doc of documentos.documents(); track doc.id) {
            <tr>
              <td class="mono">{{ doc.id }}</td><td><strong>{{ doc.tipo }}</strong><br><small class="muted">{{ doc.numero ?? 'sem numeração' }} · {{ doc.modeloVersao ?? 'modelo n/a' }}@if (doc.solicitacaoId) { · {{ doc.solicitacaoId }} }</small></td><td>{{ doc.referencia }}@if (doc.referenciaId) { <br><small class="muted mono">{{ doc.referenciaId }}</small> }</td><td>{{ doc.autoridadeEmissora ?? 'não definida' }}<br><small class="muted">{{ base.unitName(doc.unidadeId) }}</small></td>
              <td><ko-tag [value]="doc.status" [severity]="doc.status | statusSeverity" /></td>
              <td class="mono">{{ doc.data | date:'dd/MM/yyyy' }}</td>
              <td class="row-actions"><ko-button label="Emitir" size="small" appearance="text" [disabled]="doc.status !== 'pendente' || awaitingRequest(doc) || !context.can('documentos:emitir')" (clicked)="documentos.emitDocument(doc.id)" /></td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted">Nenhum documento encontrado.</td></tr>
          }
        </tbody>
      </table>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DocumentosPage {
  readonly base = inject(GestaoBaseRepository);
  readonly documentos = inject(DocumentosRepository);
  readonly solicitacoes = inject(SolicitacoesRepository);
  readonly context = inject(AppContextService);

  awaitingRequest(doc: DocumentItem): boolean {
    return this.solicitacoes.requests().some(request =>
      (doc.solicitacaoId ? request.id === doc.solicitacaoId : request.pessoaId === doc.referenciaId && request.tipo === doc.tipo) &&
      request.status !== 'aprovada'
    );
  }
}
