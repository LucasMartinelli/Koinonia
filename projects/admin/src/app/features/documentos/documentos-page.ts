import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { GestaoBaseRepository } from '../../core/data/gestao-base.repository';
import { DocumentosRepository } from '../../core/data/documentos.repository';
import { SolicitacoesRepository } from '../../core/data/solicitacoes.repository';
import { AppContextService } from '../../core/context/app-context.service';
import { KoButtonComponent } from '../../shared/components/ko-button/ko-button.component';
import { KoTagComponent } from '../../shared/components/ko-tag/ko-tag.component';
import { DocumentItem, NIVEL_EMISSOR_LABELS } from '../../core/models';
import { StatusSeverityPipe } from '../../shared/pipes/status-severity.pipe';
import { KoPageHeaderComponent } from '../../shared/components/ko-page-header/ko-page-header.component';

@Component({
  selector: 'app-documentos-page',
  imports: [DatePipe, KoButtonComponent, KoTagComponent, StatusSeverityPipe, KoPageHeaderComponent],
  template: `
    <ko-page-header title="Documentos" description="Modelos e documentos emitidos pela secretaria." />

    <section class="panel matriz">
      <h2>Matriz documental</h2>
      <p class="muted"><small>Quem emite cada tipo, com numeração e segunda via — proposta em validação no discovery operacional. O certificado de batismo é emitido pela secretaria da igreja local; a ata de batismo é o registro interno da cerimônia, lavrado pelo organizador da edição.</small></p>
      <div class="table-scroll">
        <table class="dense-table">
          <thead><tr><th>Tipo</th><th>Emissor</th><th>Numeração</th><th>Validade</th><th>2ª via</th></tr></thead>
          <tbody>
            @for (tipo of documentos.tiposDocumentais(); track tipo.id) {
              <tr>
                <td><strong>{{ tipo.nome }}</strong>@if (tipo.observacao) { <br><small class="muted">{{ tipo.observacao }}</small> }</td>
                <td>{{ emissorLabel(tipo.emissor) }}</td>
                <td class="mono">{{ tipo.numerado ? tipo.prefixo + '-AAAA/0000' : 'sem numeração' }}</td>
                <td>{{ tipo.validadeMeses ? tipo.validadeMeses + ' meses' : '—' }}</td>
                <td>{{ tipo.segundaVia ? 'admite' : 'não admite' }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel table-scroll">
      <table class="dense-table">
        <thead><tr><th>ID</th><th>Tipo / número</th><th>Referência</th><th>Autoridade / unidade</th><th>Status</th><th>Data</th><th class="num">Ações</th></tr></thead>
        <tbody>
          @for (doc of documentos.documents(); track doc.id) {
            <tr>
              <td class="mono">{{ doc.id }}</td><td><strong>{{ doc.tipo }}</strong>@if (doc.via && doc.via > 1) { <ko-tag [value]="doc.via + 'ª via'" severity="info" /> }<br><small class="muted">{{ doc.numero ?? 'sem numeração' }} · {{ doc.modeloVersao ?? 'modelo n/a' }}@if (doc.solicitacaoId) { · {{ doc.solicitacaoId }} }@if (doc.viaDeId) { · origem {{ doc.viaDeId }} }</small></td><td>{{ doc.referencia }}@if (doc.referenciaId) { <br><small class="muted mono">{{ doc.referenciaId }}</small> }</td><td>{{ doc.autoridadeEmissora ?? 'não definida' }}<br><small class="muted">{{ base.unitName(doc.unidadeId) }}@if (doc.emitidoPor) { · por {{ doc.emitidoPor }} }</small></td>
              <td><ko-tag [value]="doc.status" [severity]="doc.status | statusSeverity" />@if (doc.validade) { <br><small class="muted mono">val. {{ doc.validade | date:'dd/MM/yyyy' }}</small> }</td>
              <td class="mono">{{ doc.data | date:'dd/MM/yyyy' }}</td>
              <td class="row-actions">
                <ko-button label="Emitir" size="small" appearance="text" [disabled]="doc.status !== 'pendente' || awaitingRequest(doc) || !context.can('documentos:emitir')" (clicked)="documentos.emitDocument(doc.id)" />
                @if (admiteSegundaVia(doc)) {
                  <ko-button label="2ª via" size="small" appearance="text" [disabled]="!context.can('documentos:emitir')" (clicked)="documentos.emitirSegundaVia(doc.id)" />
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="muted">Nenhum documento encontrado.</td></tr>
          }
        </tbody>
      </table>
    </section>
  `,
  styles: [`
    .matriz{margin-bottom:var(--space-4)}
    .matriz h2{margin:0 0 var(--space-2);font-size:15px}
  `],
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

  admiteSegundaVia(doc: DocumentItem): boolean {
    if (doc.status !== 'emitido') return false;
    const tipo = this.documentos.tipoDocumentalDe(doc);
    return tipo ? tipo.segundaVia : true;
  }

  emissorLabel(emissor: keyof typeof NIVEL_EMISSOR_LABELS): string {
    return NIVEL_EMISSOR_LABELS[emissor];
  }
}
