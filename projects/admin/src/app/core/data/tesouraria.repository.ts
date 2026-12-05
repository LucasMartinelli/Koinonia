import { Signal } from '@angular/core';
import { PrestacaoContas, TransactionItem } from '../models';

export abstract class TesourariaRepository {
  abstract readonly transactions: Signal<TransactionItem[]>;
  abstract readonly prestacoes: Signal<PrestacaoContas[]>;

  abstract createTransaction(input: Pick<TransactionItem, 'descricao' | 'unidadeId' | 'categoria' | 'tipo' | 'valorCentavos' | 'data'> & Partial<Pick<TransactionItem, 'comprovanteNome'>>): void;
  abstract updateTransaction(id: string, input: Pick<TransactionItem, 'descricao' | 'categoria' | 'valorCentavos'>): void;
  abstract confirmTransaction(id: string): void;
  abstract reverseTransaction(id: string, motivo: string): void;
  abstract createRepasse(input: { origemId: string; destinoId: string; valorCentavos: number }): void;
  abstract closePrestacao(id: string): void;
  abstract returnPrestacao(id: string, motivo: string): void;
  abstract reopenPrestacao(id: string): void;
  abstract homologatePrestacao(id: string): void;
  /**
   * Lançamentos pendentes da unidade na competência — mesma contagem que bloqueia
   * o envio da prestação, exposta para os painéis de fechamento.
   */
  abstract pendenciasNaCompetencia(unidadeId: string, periodo: string): number;
}
