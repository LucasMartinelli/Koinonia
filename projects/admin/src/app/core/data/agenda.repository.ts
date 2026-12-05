import { Signal } from '@angular/core';
import { EventItem } from '../models';

export abstract class AgendaRepository {
  abstract readonly events: Signal<EventItem[]>;

  abstract createEvent(input: Pick<EventItem, 'titulo' | 'unidadeId' | 'data' | 'horario' | 'local' | 'publico'> & Partial<Pick<EventItem, 'anfitriaoUnidadeId' | 'dataFim' | 'horarioFim' | 'departamentoId'>>): void;
  abstract cancelEvent(id: string): void;
}
