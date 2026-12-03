import { Signal } from '@angular/core';
import { AccessGrant, AuditEvent, DocumentItem, EventItem, GroupItem, Nomeacao, NoticeItem, Person, PrestacaoContas, RequestItem, RolMovement, ScaleItem, SimulacaoMode, TransactionItem } from '../models';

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
  abstract readonly rolMovements: Signal<RolMovement[]>;
  abstract readonly nomeacoes: Signal<Nomeacao[]>;
  abstract readonly pendingCount: Signal<number>;
  abstract readonly lastMutation: Signal<string>;
  abstract readonly simulacao: Signal<SimulacaoMode>;
  abstract readonly carregando: Signal<boolean>;

  abstract setSimulacao(modo: SimulacaoMode): void;

  abstract unitName(id: string): string;
  abstract departmentName(id?: string): string;
  abstract createPerson(input: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'> & Partial<Pick<Person, 'vinculo' | 'formaAdmissao' | 'dataAdmissao' | 'codigoLegado'>>): void;
  abstract importPeople(rows: Pick<Person, 'nome' | 'telefone' | 'papel' | 'unidadeId'>[]): void;
  abstract createEvent(input: Pick<EventItem, 'titulo' | 'unidadeId' | 'data' | 'horario' | 'local' | 'publico'> & Partial<Pick<EventItem, 'anfitriaoUnidadeId' | 'dataFim' | 'horarioFim' | 'departamentoId'>>): void;
  abstract cancelEvent(id: string): void;
  abstract createRequest(input: Pick<RequestItem, 'tipo' | 'pessoaId' | 'unidadeId' | 'detalhe'> & Partial<Pick<RequestItem, 'destinoId'>>): void;
  abstract approveRequest(id: string): void;
  abstract returnRequest(id: string, motivo: string): void;
  abstract confirmScale(id: string): void;
  abstract substituteScale(id: string, substitutoPessoaId: string): void;
  abstract publishScale(id: string): void;
  abstract emitDocument(id: string): void;
  abstract markNoticeRead(id: string): void;
  abstract createNotice(input: Pick<NoticeItem, 'titulo' | 'audiencia' | 'unidadeId' | 'data'> & Partial<Pick<NoticeItem, 'departamentoId'>>): void;
  abstract createTransaction(input: Pick<TransactionItem, 'descricao' | 'unidadeId' | 'categoria' | 'tipo' | 'valorCentavos'>): void;
  abstract updateTransaction(id: string, input: Pick<TransactionItem, 'descricao' | 'categoria' | 'valorCentavos'>): void;
  abstract confirmTransaction(id: string): void;
  abstract reverseTransaction(id: string): void;
  abstract createRepasse(input: { origemId: string; destinoId: string; valorCentavos: number }): void;
  abstract closePrestacao(id: string): void;
  abstract returnPrestacao(id: string, motivo: string): void;
  abstract reopenPrestacao(id: string): void;
  abstract homologatePrestacao(id: string): void;
  abstract grantAccess(input: Pick<AccessGrant, 'pessoaId' | 'papel' | 'unidadeId' | 'vigenciaInicio' | 'sensibilidade'> & Partial<Pick<AccessGrant, 'departamentoId' | 'vigenciaFim'>>): void;
  abstract revokeAccess(id: string): void;
  abstract reset(): void;
}
