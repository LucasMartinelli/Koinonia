import { Signal } from '@angular/core';
import { CustodiaDecisoria, RequestItem } from '../models';

export abstract class SolicitacoesRepository {
  abstract readonly requests: Signal<RequestItem[]>;
  abstract readonly pendingCount: Signal<number>;

  /** Custódia decisória atual — separa visibilidade de supervisão da autoridade para agir. */
  abstract custodyOfRequest(item: RequestItem): CustodiaDecisoria;
  abstract canActOnRequest(item: RequestItem): boolean;

  abstract createRequest(input: Pick<RequestItem, 'tipo' | 'pessoaId' | 'unidadeId' | 'detalhe'> & Partial<Pick<RequestItem, 'destinoId'>>): void;
  abstract approveRequest(id: string): void;
  abstract returnRequest(id: string, motivo: string): void;
}
