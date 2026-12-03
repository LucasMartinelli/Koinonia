import { Signal } from '@angular/core';
import { AccessGrant, AuditEvent, DocumentItem, EventItem, GroupItem, NoticeItem, Person, PrestacaoContas, RequestItem, ScaleItem, SimulacaoMode, TransactionItem } from '../models';

/**
 * Contrato de leitura/mutação consumido pelas telas do mock.
 * A implementação atual é em memória; adapters HTTP poderão substituí-la por fatia sem reescrever templates.
 */
export abstract class GestaoDataRepository {
  abstract readonly people: Signal<Person[]>;
  abstract readonly requests: Signal<RequestItem[]>;
  abstract readonly documents: Signal<DocumentItem[]>;
  abstract readonly events: Signal<EventItem[]>;
  abstract readonly groups: Signal<GroupItem[]>;
  abstract readonly scales: Signal<ScaleItem[]>;
  abstract readonly notices: Signal<NoticeItem[]>;
  abstract readonly transactions: Signal<TransactionItem[]>;
  abstract readonly accesses: Signal<AccessGrant[]>;
  abstract readonly prestacoes: Signal<PrestacaoContas[]>;
  abstract readonly auditTrail: Signal<AuditEvent[]>;
  abstract readonly pendingCount: Signal<number>;
  abstract readonly lastMutation: Signal<string>;
  abstract readonly simulacao: Signal<SimulacaoMode>;
  abstract readonly carregando: Signal<boolean>;

  abstract setSimulacao(modo: SimulacaoMode): void;

  abstract unitName(id: string): string;
  abstract createPerson(input: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>): void;
  abstract importPeople(rows: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>[]): void;
  abstract createEvent(input: Pick<EventItem, 'titulo' | 'unidadeId' | 'data' | 'horario' | 'local' | 'publico'>): void;
  abstract createRequest(input: Pick<RequestItem, 'tipo' | 'pessoa' | 'unidadeId' | 'detalhe' | 'destinoId'>): void;
  abstract approveRequest(id: string): void;
  abstract returnRequest(id: string, motivo: string): void;
  abstract confirmScale(id: string): void;
  abstract substituteScale(id: string, substituto: string): void;
  abstract publishScale(id: string): void;
  abstract emitDocument(id: string): void;
  abstract markNoticeRead(id: string): void;
  abstract createNotice(input: Pick<NoticeItem, 'titulo' | 'audiencia' | 'unidadeId' | 'data'>): void;
  abstract createTransaction(input: Pick<TransactionItem, 'descricao' | 'unidadeId' | 'categoria' | 'tipo' | 'valor'>): void;
  abstract updateTransaction(id: string, input: Pick<TransactionItem, 'descricao' | 'categoria' | 'valor'>): void;
  abstract confirmTransaction(id: string): void;
  abstract reverseTransaction(id: string): void;
  abstract createRepasse(input: { origemId: string; destinoId: string; valor: number }): void;
  abstract closePrestacao(id: string): void;
  abstract homologatePrestacao(id: string): void;
  abstract grantAccess(input: Pick<AccessGrant, 'pessoa' | 'papel' | 'unidadeId' | 'vigencia' | 'sensibilidade'>): void;
  abstract revokeAccess(id: string): void;
  abstract reset(): void;
}
