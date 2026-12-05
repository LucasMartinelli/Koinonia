import { Signal } from '@angular/core';
import { ScaleItem } from '../models';

export abstract class EscalasRepository {
  abstract readonly scales: Signal<ScaleItem[]>;

  abstract confirmScale(id: string): void;
  abstract substituteScale(id: string, substitutoPessoaId: string, motivo?: string): void;
  abstract publishScale(id: string): void;
}
