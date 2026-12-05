import { Signal } from '@angular/core';
import { RequestItem } from '../models';

export abstract class SolicitacoesRepository {
  abstract readonly requests: Signal<RequestItem[]>;
  abstract readonly pendingCount: Signal<number>;

  abstract createRequest(input: Pick<RequestItem, 'tipo' | 'pessoaId' | 'unidadeId' | 'detalhe'> & Partial<Pick<RequestItem, 'destinoId'>>): void;
  abstract approveRequest(id: string): void;
  abstract returnRequest(id: string, motivo: string): void;
}
