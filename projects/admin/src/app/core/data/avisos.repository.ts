import { Signal } from '@angular/core';
import { NoticeItem } from '../models';

export abstract class AvisosRepository {
  abstract readonly notices: Signal<NoticeItem[]>;

  abstract createNotice(input: Pick<NoticeItem, 'titulo' | 'audiencia' | 'unidadeId' | 'data'> & Partial<Pick<NoticeItem, 'departamentoId' | 'grupoIds'>>): void;
  abstract markNoticeRead(id: string): void;
}
