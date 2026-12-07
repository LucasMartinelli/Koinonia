import { Signal } from '@angular/core';
import { DocumentItem, TipoDocumental } from '../models';

export abstract class DocumentosRepository {
  abstract readonly documents: Signal<DocumentItem[]>;
  abstract readonly tiposDocumentais: Signal<TipoDocumental[]>;

  /** Emissão manual de tipo documental que a matriz permite iniciar diretamente. */
  abstract createDocument(input: { tipo: string; pessoaId: string; unidadeId: string }): void;
  abstract emitDocument(id: string): void;
  /** Verdadeiro quando o perfil atual pode emitir este documento nesta unidade, considerando matriz, escopo e solicitação. */
  abstract podeEmitir(doc: DocumentItem): boolean;
  /** Segunda via de documento emitido — nova numeração, vínculo com a via de origem (F8). */
  abstract emitirSegundaVia(id: string): void;
  /** Tipo documental da matriz correspondente ao documento, quando existe. */
  abstract tipoDocumentalDe(doc: DocumentItem): TipoDocumental | undefined;
  /**
   * Verdadeiro quando a emissão do documento está bloqueada por uma solicitação
   * ainda não aprovada — mesma regra que o servidor aplica em emitDocument,
   * exposta para a interface desabilitar a ação em vez de falhar depois.
   */
  abstract emissaoBloqueada(doc: DocumentItem): boolean;
}
