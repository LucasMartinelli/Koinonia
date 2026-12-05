import { Signal } from '@angular/core';
import { DocumentItem } from '../models';

export abstract class DocumentosRepository {
  abstract readonly documents: Signal<DocumentItem[]>;

  abstract emitDocument(id: string): void;
  /**
   * Verdadeiro quando a emissão do documento está bloqueada por uma solicitação
   * ainda não aprovada — mesma regra que o servidor aplica em emitDocument,
   * exposta para a interface desabilitar a ação em vez de falhar depois.
   */
  abstract emissaoBloqueada(doc: DocumentItem): boolean;
}
