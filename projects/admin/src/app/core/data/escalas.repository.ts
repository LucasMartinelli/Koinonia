import { Signal } from '@angular/core';
import { ScaleItem } from '../models';

export abstract class EscalasRepository {
  /** Escalas da unidade operacional local do perfil. */
  abstract readonly scales: Signal<ScaleItem[]>;
  /** Escalas da abrangência hierárquica, usadas apenas para consolidação. */
  abstract readonly scalesInScope: Signal<ScaleItem[]>;

  /** Montagem da escala pelo líder do coletivo: nasce rascunho (não publicada) e pendente de confirmação. */
  abstract createScale(input: { eventoId: string; funcao: string; pessoaId: string; departamentoId?: string }): void;
  abstract confirmScale(id: string): void;
  abstract substituteScale(id: string, substitutoPessoaId: string, motivo?: string): void;
  abstract publishScale(id: string): void;
  /** Publicação em lote — a escala do culto é do coletivo inteiro, não pessoa a pessoa. */
  abstract publishMany(ids: string[]): void;
}
