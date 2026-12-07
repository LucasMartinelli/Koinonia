import { Signal } from '@angular/core';
import { ContaFinanceira, NivelCustodia, PrestacaoContas, TransactionItem } from '../models';

export abstract class TesourariaRepository {
  abstract readonly transactions: Signal<TransactionItem[]>;
  abstract readonly prestacoes: Signal<PrestacaoContas[]>;
  /** Plano de contas fictício por tipo de lançamento — governança da organização, não da tela. */
  abstract readonly categoriasPorTipo: Record<'entrada' | 'saida', string[]>;
  abstract readonly contasFinanceiras: ContaFinanceira[];

  abstract createTransaction(input: Pick<TransactionItem, 'descricao' | 'unidadeId' | 'categoria' | 'tipo' | 'valorCentavos' | 'data'> & Partial<Pick<TransactionItem, 'comprovanteNome' | 'conta'>>): void;
  abstract updateTransaction(id: string, input: Pick<TransactionItem, 'descricao' | 'categoria' | 'valorCentavos'> & Partial<Pick<TransactionItem, 'comprovanteNome' | 'conta'>>): void;
  abstract confirmTransaction(id: string): void;
  abstract reverseTransaction(id: string, motivo: string): void;
  abstract createRepasse(input: { origemId: string; destinoId: string; valorCentavos: number }): void;
  abstract openPrestacao(unidadeId: string, periodo: string): void;
  abstract closePrestacao(id: string): void;
  abstract receivePrestacao(id: string): void;
  abstract returnPrestacao(id: string, motivo: string): void;
  abstract reopenPrestacao(id: string): void;
  abstract homologatePrestacao(id: string): void;
  /**
   * Lançamentos pendentes da unidade na competência — mesma contagem que bloqueia
   * o envio da prestação, exposta para os painéis de fechamento.
   */
  abstract pendenciasNaCompetencia(unidadeId: string, periodo: string): number;
  /** Nível responsável por receber, conferir e homologar a prestação da unidade. */
  abstract nivelRevisorPrestacao(prestacao: PrestacaoContas): NivelCustodia;
  abstract rotuloRevisorPrestacao(prestacao: PrestacaoContas): string;
  abstract canReceivePrestacao(prestacao: PrestacaoContas): boolean;
  abstract canHomologatePrestacao(prestacao: PrestacaoContas): boolean;
}
